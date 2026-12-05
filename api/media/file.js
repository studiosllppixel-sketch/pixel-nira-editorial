import { get } from '@vercel/blob';
import { requireAdmin, sql } from '../_auth.js';

export default async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'Method not allowed' }); }
  const pathname = typeof req.query?.pathname === 'string' ? req.query.pathname : '';
  if (!pathname || pathname.length > 500 || pathname.includes('..') || pathname.startsWith('/')) return res.status(400).json({ error: 'Invalid media path.' });
  try {
    const db = sql();
    const rows = await db`SELECT m.id,
      EXISTS (
        SELECT 1 FROM public.site_pages p
        WHERE p.status = 'published'
          AND p.published_content::text LIKE '%' || replace(${pathname}, '/', '%2F') || '%'
      ) AS is_published
      FROM public.media_assets m WHERE m.object_key = ${pathname} LIMIT 1`;
    if (!rows.length) return res.status(404).json({ error: 'Media not found.' });
    const admin = await requireAdmin(req).catch(() => null);
    if (!admin && !rows[0].is_published) return res.status(401).json({ error: 'Sign in required.' });
    // Keep a private browser copy, but revalidate every time so unpublished media
    // still passes the authorization check before it can be displayed.
    res.setHeader('Cache-Control', 'private, no-cache');
    const result = await get(pathname, {
      access: 'private',
      ifNoneMatch: req.headers['if-none-match'] || undefined
    });
    if (!result) return res.status(404).json({ error: 'Media not found.' });
    if (result.statusCode === 304) {
      if (result.blob?.etag) res.setHeader('ETag', result.blob.etag);
      return res.status(304).end();
    }
    if (result.statusCode !== 200) return res.status(404).json({ error: 'Media not found.' });
    if (result.blob?.etag) res.setHeader('ETag', result.blob.etag);
    res.setHeader('Content-Type', result.blob.contentType || 'application/octet-stream');
    res.setHeader('Content-Disposition', 'inline');
    const bytes = Buffer.from(await new Response(result.stream).arrayBuffer());
    res.setHeader('Content-Length', String(bytes.length));
    return res.status(200).send(bytes);
  } catch (error) {
    console.error('Media read failed:', error?.message || 'unknown error');
    return res.status(500).json({ error: 'Could not load media.' });
  }
}
