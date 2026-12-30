
const $=id=>document.getElementById(id);let selected='headline',brand='nira',device='desktop',objectUrl=null,canvasPages=[],activePage=0,deletedCanvasIds=[],dragState=null,websitePage='home';
const els={headline:$('headline'),subcopy:$('subcopy'),photo:$('photo'),caption:$('caption'),kicker:$('kicker')};
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2400)}
function selectEl(id){selected=id;setTimeout(()=>readElementAnimation(els[id]),0);Object.values(els).forEach(e=>e.classList.remove('selected'));if(els[id])els[id].classList.add('selected');$('selection-note').textContent='Selected: '+(id? id.charAt(0).toUpperCase()+id.slice(1):'Canvas');$('text-content').value=(id==='headline'||id==='subcopy')?els[id].innerText:'';$('text-content').disabled=!(id==='headline'||id==='subcopy');$('font-size').value=parseInt(getComputedStyle(els[id]||els.headline).fontSize)||24;$('text-color').value=rgbHex(getComputedStyle(els[id]||els.headline).color);const activePhoto=id==='photo'&&els.photo;$('image-position-x').disabled=!activePhoto;$('image-position-y').disabled=!activePhoto;if(activePhoto){const pos=getComputedStyle(els.photo).objectPosition;$('image-position-x').value=canvasPositionPercent(pos,0);$('image-position-y').value=canvasPositionPercent(pos,1)}}
function canvasPositionPercent(position,axis){const token=String(position||'50% 50%').trim().split(/\s+/)[axis]||'50%';if(token==='left'||token==='top')return 0;if(token==='right'||token==='bottom')return 100;if(token==='center')return 50;const value=parseFloat(token);return Number.isFinite(value)?Math.max(0,Math.min(100,value)):50}
function rgbHex(rgb){const m=rgb.match(/\d+/g);return m?'#'+m.slice(0,3).map(x=>Number(x).toString(16).padStart(2,'0')).join(''):'#171116'}
Object.entries(els).forEach(([id,e])=>{e.addEventListener('click',ev=>{ev.stopPropagation();selectEl(id)});if(id==='headline'||id==='subcopy')e.addEventListener('input',()=>{if(selected===id)$('text-content').value=e.innerText})});
$('canvas').addEventListener('click',e=>{if(e.target===$('canvas')){Object.values(els).forEach(x=>x.classList.remove('selected'));selected='';$('selection-note').textContent='Selected: Canvas';$('text-content').value=''}});
document.querySelectorAll('[data-brand]').forEach(b=>b.addEventListener('click',async()=>{brand=b.dataset.brand;const targetPath=brand==='nira'?'/nira-editorial/':'/pixel-studios/';if($('preview-page'))$('preview-page').value=targetPath;if($('website-edit-page'))$('website-edit-page').value=targetPath;document.querySelectorAll('[data-brand]').forEach(x=>x.classList.toggle('active',x===b));if(workView==='canvas'){await loadCanvasDraft();}else{websiteEdits=[];galleryThemes=[];galleryAddTargetTheme=null;await loadWebsiteDraft();loadWebsiteSection();}}));
document.querySelectorAll('[data-device]').forEach(b=>b.addEventListener('click',()=>{device=b.dataset.device;document.querySelectorAll('[data-device]').forEach(x=>x.classList.toggle('active',x===b));$('canvas').classList.toggle('mobile',device==='mobile');$('canvas').classList.toggle('tablet',device==='tablet');const frame=$('website-preview-frame');if(frame&&document.body.classList.contains('website-mode')){frame.style.maxWidth=device==='mobile'?'390px':device==='tablet'?'900px':'none';frame.style.width='100%';frame.style.margin='0 auto';}}));
$('text-content').addEventListener('input',()=>{if(selected==='headline'||selected==='subcopy')els[selected].innerText=$('text-content').value});
$('font-size').addEventListener('input',()=>{if(selected&&els[selected])els[selected].style.fontSize=$('font-size').value+'px'});
$('text-color').addEventListener('input',()=>{if(selected&&els[selected])els[selected].style.color=$('text-color').value});
$('font-family').addEventListener('change',()=>{if(selected&&els[selected])els[selected].style.fontFamily=$('font-family').value==='serif'?'Playfair Display, Georgia, serif':$('font-family').value==='sans'?'DM Sans, Arial, sans-serif':'Allura, cursive'});
$('canvas-color').addEventListener('input',()=> $('canvas').style.background=$('canvas-color').value);
function selectedCanvasImage(){const el=els[selected];return el&&el.tagName==='IMG'?el:null}
$('image-width').addEventListener('input',()=>{const img=selectedCanvasImage()||$('photo');if(img){img.style.width=$('image-width').value+'%';if(img!==$('photo')&&!img.style.height)img.style.height='42%';}});
$('image-height').addEventListener('input',()=>{const img=selectedCanvasImage()||$('photo');if(img)img.style.height=$('image-height').value+'%';});
$('image-scale').addEventListener('input',()=>{const img=selectedCanvasImage()||$('photo');if(img){img.style.objectFit='cover';img.style.transform='scale('+(Number($('image-scale').value)/100)+')';img.style.transformOrigin='center';}});
function updateCanvasImagePosition(){const img=selectedCanvasImage()|| (selected==='photo' ? $('photo'):null);if(!img)return;if(img===$('photo'))img.style.objectPosition=$('image-position-x').value+'% '+$('image-position-y').value+'%';else{img.style.left=$('image-position-x').value+'%';img.style.top=$('image-position-y').value+'%';}}
$('image-position-x').addEventListener('input',updateCanvasImagePosition);$('image-position-y').addEventListener('input',updateCanvasImagePosition);

function selectedAnimatableElement(){return selected&&els[selected]&&els[selected]!==$('canvas')?els[selected]:null}
function readElementAnimation(el){if(!el)return;const style=el.style.animation||'';const name=(el.dataset.canvasAnimation||style.match(/pixel-canvas-[\w-]+/)?.[0]||'none');$('element-animation').value=['none','pixel-canvas-fade','pixel-canvas-rise','pixel-canvas-slide-left','pixel-canvas-zoom'].includes(name)?name:'none';$('element-animation-duration').value=el.dataset.canvasAnimationDuration||((style.match(/([\d.]+)s/)||[])[1]||'0.8');$('element-animation-delay').value=el.dataset.canvasAnimationDelay||'0'}
function applyElementAnimation(replay=true){const el=selectedAnimatableElement();if(!el){toast('Select a text or image layer first.');return}const effect=$('element-animation').value;const duration=Math.max(.2,Math.min(5,Number($('element-animation-duration').value)||.8));const delay=Math.max(0,Math.min(10,Number($('element-animation-delay').value)||0));el.dataset.canvasAnimation=effect;el.dataset.canvasAnimationDuration=String(duration);el.dataset.canvasAnimationDelay=String(delay);if(effect==='none'){el.style.animation='';delete el.dataset.canvasAnimation;delete el.dataset.canvasAnimationDuration;delete el.dataset.canvasAnimationDelay;toast('Animation removed. Save draft to keep the change.');return}el.style.animation='none';void el.offsetWidth;el.style.animation=effect+' '+duration+'s ease '+delay+'s both';el.style.animationIterationCount='1';toast('Animation applied. Save draft to keep the change.')}
$('apply-element-animation').addEventListener('click',()=>applyElementAnimation(true));$('clear-element-animation').addEventListener('click',()=>{$('element-animation').value='none';applyElementAnimation(false)});
$('caption-content').addEventListener('input',()=> $('caption').textContent=$('caption-content').value);
async function optimizeImageForWeb(file){
 if(file.type==='image/gif'||!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type))return {file,type:file.type,optimized:false};
 if(typeof createImageBitmap!=='function')return {file,type:file.type,optimized:false};
 let bitmap;
 try{
  bitmap=await createImageBitmap(file);
  const maxEdge=1920,scale=Math.min(1,maxEdge/Math.max(bitmap.width,bitmap.height));
  const width=Math.max(1,Math.round(bitmap.width*scale)),height=Math.max(1,Math.round(bitmap.height*scale));
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return {file,type:file.type,optimized:false};
  ctx.drawImage(bitmap,0,0,width,height);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',0.82));
  if(!blob||blob.size>=file.size)return {file,type:file.type,optimized:false};
  const base=String(file.name||'image').replace(/\.[^.]+$/,'');
  return {file:new File([blob],base+'.webp',{type:'image/webp',lastModified:Date.now()}),type:'image/webp',optimized:true};
 }catch(error){console.warn('Image optimisation skipped',error);return {file,type:file.type,optimized:false};}
 finally{bitmap?.close?.();}
}
async function uploadMediaFile(originalFile,skipOptimization=false){
 if(!originalFile.type.startsWith('image/'))throw new Error(originalFile.name+': not a supported image file.');
 if(originalFile.size>30*1024*1024)throw new Error(originalFile.name+': original file exceeds the 30 MB limit.');
 const optimized=skipOptimization?{file:originalFile,type:originalFile.type,optimized:true}:await optimizeImageForWeb(originalFile),file=optimized.file;
 const media={brand:mediaUploadBrand||(brand==='nira'?'nira-editorial':'pixel-studios'),contentType:optimized.type,size:file.size,filename:file.name};
 const signResponse=await fetch('/api/media/upload-token',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({...media,action:'sign'})});
 const signed=await signResponse.json().catch(()=>({}));if(!signResponse.ok)throw new Error(signed.error||'Could not prepare secure upload');
 const putResponse=await fetch(signed.presignedUrl,{method:'PUT',headers:{'Content-Type':optimized.type},body:file});if(!putResponse.ok)throw new Error('Storage upload failed ('+putResponse.status+')');
 const registerResponse=await fetch('/api/media/upload-token',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({...media,action:'register',pathname:signed.pathname,originalFilename:originalFile.name})});
 const registered=await registerResponse.json().catch(()=>({}));if(!registerResponse.ok)throw new Error(registered.error||'Uploaded but could not register in Media Library');
 return {url:'/api/media/file?pathname='+encodeURIComponent(signed.pathname),name:originalFile.name,optimized:optimized.optimized,originalSize:originalFile.size,storedSize:file.size};
}
$('image-upload').addEventListener('change',async e=>{
 const files=Array.from(e.target.files||[]);if(!files.length)return;
 const invalid=files.find(file=>!file.type.startsWith('image/')||file.size>30*1024*1024);
 if(invalid){toast(invalid.size>30*1024*1024?invalid.name+' exceeds the 30 MB limit.':'Please choose supported image files.');e.target.value='';return;}
 let uploaded=0,savedBytes=0,firstImage=null,errors=[];
 toast('Optimising and uploading '+files.length+' image'+(files.length===1?'':'s')+'…');
 try{
  for(let i=0;i<files.length;i++){
   try{
    const result=await uploadMediaFile(files[i]);uploaded++;savedBytes+=Math.max(0,result.originalSize-result.storedSize);
    if(!firstImage)firstImage=result;
    if(files.length===1||i===0){
     if(selected==='photo'){$('photo').src=result.url;selectEl('photo');}
     else{const img=document.createElement('img');img.src=result.url;img.alt=result.name;img.id='added-image-'+Date.now()+'-'+i;img.style.cssText='position:absolute;left:52%;top:12%;width:28%;height:42%;object-fit:cover;cursor:move;z-index:4';$('canvas').appendChild(img);els[img.id]=img;bindElement(img.id);selectEl(img.id);}
    }
   }catch(err){errors.push(String(err?.message||err));}
  }
  if(document.querySelector('[data-panel=media].active'))renderMediaAssets();
  if(uploaded===files.length){const saved=savedBytes>1024*1024?(savedBytes/1024/1024).toFixed(1)+' MB':Math.round(savedBytes/1024)+' KB';toast('Uploaded '+uploaded+' image'+(uploaded===1?'':'s')+'. '+(savedBytes?'Saved about '+saved+' of storage. ':'')+'Save draft to keep canvas changes.');}
  else toast('Uploaded '+uploaded+' of '+files.length+'. '+errors.slice(0,2).join(' '));
 }finally{e.target.value='';}
});
$('addtext').addEventListener('click',()=>{const el=document.createElement('div');el.contentEditable='true';el.textContent='New editorial text';el.style.cssText='position:absolute;left:8%;top:12%;max-width:84%;font:italic 20px Playfair Display,serif;color:#87366e;cursor:move;touch-action:none;z-index:3';el.id='added-text-'+Date.now();$('canvas').appendChild(el);els[el.id]=el;bindElement(el.id);selectEl(el.id);toast('Text added. Drag it to position it; tap again to edit.')});
$('delete').addEventListener('click',()=>{if(selected&&els[selected]&&selected!=='headline'&&selected!=='subcopy'&&selected!=='kicker'){els[selected].remove();delete els[selected];selected='';$('selection-note').textContent='Selected: none';toast('Selected layer deleted.')}else if(selected==='photo'||selected==='caption'||selected==='kicker'){if(els[selected])els[selected].style.display='none';toast('Selected element hidden.')}else toast('Choose an added element or image to delete it.')});
function snapshot(){saveActivePage();return {brand,device,activePage,canvasPages,canvasBackground:$('canvas').style.background,html:$('canvas').innerHTML,headline:$('headline')?.innerHTML||'',subcopy:$('subcopy')?.innerText||'',caption:$('caption')?.textContent||'',headlineColor:$('headline')?.style.color||'',headlineSize:$('headline')?.style.fontSize||'',imageWidth:$('photo')?.style.width||'',updatedAt:new Date().toISOString()}}
async function saveCanvasDraft(){
 const path=$('preview-page')?.value|| (brand==='nira'?'/nira-editorial/':'/pixel-studios/');
 const pageKey=pageKeyForPath(path);
 const draft=snapshot();
 // Give each Canvas Studio page a stable ID so its exported website section can be updated later.
 canvasPages=canvasPages.map((item,index)=>({...item,id:String(item.id||'canvas-'+pageKey+'-'+(index+1))}));
 draft.canvasPages=canvasPages;draft.activePage=activePage;
 localStorage.setItem('nira-pixel-editor-draft-'+pageKey,JSON.stringify(draft));
 const current=await fetch('/api/admin/pages',{credentials:'same-origin',cache:'no-store'});
 const data=await current.json();if(!current.ok)throw new Error(data.error||'Could not load saved page');
 const page=(data.pages||data).find(p=>p.page_key===pageKey||p.pageKey===pageKey)||{};
 const content=page.draft_content||page.draftContent||page.published_content||page.publishedContent||{};
 // Public brand pages render canvasSections, so keep the linked section HTML in sync with Canvas Studio.
 const currentCanvas=canvasPages[activePage];
 let sections=Array.isArray(content.canvasSections)?content.canvasSections.slice():(content.canvasSection?[content.canvasSection]:[]);
 if(deletedCanvasIds.length||sections.length){const deleted=new Set(deletedCanvasIds),liveCanvasIds=new Set(canvasPages.map(page=>String(page?.id||'')));sections=sections.filter(section=>{if(!section)return true;const sectionId=String(section.id||''),isDeleted=deleted.has(String(section.canvasId||''))||deleted.has(sectionId)||[...deleted].some(id=>sectionId.startsWith('canvas-section-'+id)),orphanedPageSection=sectionId.startsWith('canvas-section-canvas-')&&!liveCanvasIds.has(sectionId.slice('canvas-section-'.length));return !isDeleted&&!orphanedPageSection;});content.canvasSections=sections;if(sections.length)content.canvasSection=sections[sections.length-1];else delete content.canvasSection;}
 let sectionIndex=sections.findIndex(section=>section&&(section.canvasId===currentCanvas?.id||section.title===currentCanvas?.title));
 if(sectionIndex<0&&sections.length===1)sectionIndex=0;
 if(sectionIndex>=0&&currentCanvas){
  const previous=sections[sectionIndex],exported=exportCanvasSection();
  sections[sectionIndex]={...previous,...exported,id:previous.id||'canvas-section-'+currentCanvas.id,canvasId:currentCanvas.id,position:previous.position||exported.position,insertAfter:previous.insertAfter||exported.insertAfter};
  content.canvasSections=sections;content.canvasSection=sections[sectionIndex];
 }
 Object.assign(content,{brand,pageTitle:$('page-title').textContent,canvasHtml:$('canvas').innerHTML,canvasBackground:$('canvas').style.background||getComputedStyle($('canvas')).backgroundColor,heroHeadline:$('headline')?.innerHTML||'',heroCopy:$('subcopy')?.innerText||'',heroImage:$('photo')?.src||'',heroKicker:$('kicker')?.textContent||'',caption:$('caption')?.textContent||'',canvasPages,activePage,updatedAt:new Date().toISOString()});
 const response=await fetch('/api/admin/pages',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({pageKey,title:content.pageTitle||page.title||pageKey,content,action:'draft'})});
 const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||'Server draft save failed');
 toast('Canvas draft saved for '+(pageKey==='home'?'Main homepage':pageKey==='pixel-studios'?'Pixel Studios':'Nira Editorial')+'. Included in that page draft; publish when ready.');
 deletedCanvasIds=[];
}
let canvasLoadRequest=0;
async function loadCanvasDraft(){
 const loadId=++canvasLoadRequest;
 deletedCanvasIds=[];
 const path=$('preview-page')?.value|| (brand==='nira'?'/nira-editorial/':'/pixel-studios/');
 const pageKey=pageKeyForPath(path);
 const busyTargets=workView==='canvas'?[$('canvas-wrap'),$('canvas-actions'),$('side-panel'),document.querySelector('.rightbar')].filter(Boolean):[];
 busyTargets.forEach(el=>{el.style.pointerEvents='none';el.setAttribute('aria-busy','true')});
 try{
  const response=await fetch('/api/admin/pages',{credentials:'same-origin',cache:'no-store'});
  const data=await response.json();if(!response.ok)throw new Error(data.error||'Could not load canvas draft');
  if(loadId!==canvasLoadRequest||pageKey!==pageKeyForPath($('preview-page')?.value||path))return;
  const page=(data.pages||data).find(p=>p.page_key===pageKey||p.pageKey===pageKey);
  const content=page?.draft_content||page?.draftContent||page?.published_content||page?.publishedContent||{};
  if(Array.isArray(content.canvasPages)&&content.canvasPages.length){
   canvasPages=content.canvasPages.map((item,index)=>({id:String(item?.id||'canvas-'+pageKey+'-'+(index+1)),html:String(item?.html??starterCanvasHtml),bg:String(item?.bg||content.canvasBackground||'#fbf6f8'),title:String(item?.title||'Canvas '+(index+1))}));
  }else if(typeof content.canvasHtml==='string'&&content.canvasHtml){
   canvasPages=[{html:content.canvasHtml,bg:content.canvasBackground||'#fbf6f8',title:content.pageTitle||'Cover canvas'}];
  }else{
   canvasPages=[{html:starterCanvasHtml,bg:brand==='pixel'?'#171116':'#fbf6f8',title:'Cover canvas'}];
  }
  activePage=Math.max(0,Math.min(Number(content.activePage)||0,canvasPages.length-1));
  const saved=canvasPages[activePage];
  $('canvas').innerHTML=saved.html;$('canvas').style.background=saved.bg;$('canvas').style.height='';$('canvas').style.aspectRatio='';delete $('canvas').dataset.previewCropped;
  $('page-title').textContent=saved.title;rebindCanvas();
  const canvasBadge=$('canvas-count-badge');if(canvasBadge)canvasBadge.textContent=String(canvasPages.length);
  if(document.querySelector('[data-panel="canvases"]')?.classList.contains('active'))renderCanvasList();
  toast('Saved canvas loaded for '+(pageKey==='home'?'Main homepage':pageKey==='pixel-studios'?'Pixel Studios':'Nira Editorial')+'.');
 }catch(error){if(loadId===canvasLoadRequest){console.warn('Canvas draft load failed',error);toast('Could not load saved canvas. Please check your sign-in and try again.');}}
 finally{
  if(loadId===canvasLoadRequest)busyTargets.forEach(el=>{el.style.pointerEvents='';el.removeAttribute('aria-busy')});
 }
}
$('save').addEventListener('click',async()=>{const button=$('save');button.disabled=true;button.textContent='Saving…';try{await saveCanvasDraft();}catch(e){console.error(e);toast('Save failed: '+(e.message||'Please sign in again.'));}finally{button.disabled=false;button.textContent='Save draft';}});
$('reset').addEventListener('click',()=>{if(!confirm('Reset this canvas to its starter layout?'))return;location.reload()});
$('preview').addEventListener('click',()=>{
 const previewing=!document.body.classList.contains('canvas-preview-mode');
 document.body.classList.toggle('canvas-preview-mode',previewing);
 $('preview').textContent=previewing?'Exit preview':'Preview';
 $('preview').setAttribute('aria-pressed',String(previewing));
 if(previewing)document.querySelectorAll('.selected').forEach(x=>x.classList.remove('selected'));
 else if(selected)selectEl(selected);
 toast(previewing?'Canvas preview mode.':'Back to canvas editing.');
});
selectEl('headline');

let mediaUploadBrand=null;
let mediaAssetsCache=[];
let activeMediaAsset=null;
let selectedMediaAssetKeys=new Set();
let mediaPickerExpanded=false;
function currentMediaBrand(){
 const value=$('media-brand-filter')?.value||'current';
 if(value==='all')return '';
 if(value==='current')return brand==='nira'?'nira-editorial':'pixel-studios';
 return value;
}
async function renderMediaAssets(){
 const list=$('media-library-items');if(!list)return;
 list.innerHTML='<p style="grid-column:1/-1">Loading images…</p>';
 $('media-library-count').textContent='Loading images…';
 try{
  const key=currentMediaBrand();
  const response=await fetch('/api/media/list'+(key?'?brand='+encodeURIComponent(key):''),{credentials:'same-origin',cache:'no-store'});
  const result=await response.json();if(!response.ok)throw new Error(result.error||'Could not load images');
  mediaAssetsCache=result.assets||[];
  filterMediaAssets();
 }catch(error){
  list.innerHTML='<p style="grid-column:1/-1">Could not load images. Please refresh or sign in again.</p>';
  $('media-library-count').textContent=error.message||'Media library unavailable';
  console.error('Media library error',error);
 }
}
function filterMediaAssets(){
 const list=$('media-library-items');if(!list)return;
 const q=($('media-search')?.value||'').trim().toLowerCase();
 const items=mediaAssetsCache.filter(a=>String(a.original_filename||a.object_key||'').toLowerCase().includes(q));
 list.innerHTML='';
 $('media-library-count').textContent=items.length+' image'+(items.length===1?'':'s')+' · up to 300 shown';
 if(!items.length){list.innerHTML='<p style="grid-column:1/-1">No matching images yet. Upload an image to start your library.</p>';return;}
 items.forEach(asset=>{
  const url='/api/media/file?pathname='+encodeURIComponent(asset.object_key);
  const card=document.createElement('div');card.style.cssText='position:relative;display:grid;grid-template-columns:92px minmax(0,1fr);gap:0;min-width:0;border:1px solid '+(selectedMediaAssetKeys.has(asset.object_key)?'#a34782':'#e3d9e0')+';border-radius:9px;overflow:hidden;background:'+(selectedMediaAssetKeys.has(asset.object_key)?'#fbf2f8':'#fff')+';align-items:stretch';
  const img=document.createElement('img');img.src=url;img.alt=asset.alt_text||asset.original_filename||'Uploaded image';img.loading='lazy';img.style.cssText='display:block;width:92px;height:116px;object-fit:contain;background:#f1edf0;align-self:start';
  img.onerror=()=>{img.alt='Image unavailable';img.style.opacity='.35';};
  img.onclick=()=>{if(mediaPickerExpanded){toggleMediaAssetSelection(asset);filterMediaAssets()}else openMediaViewer(asset,url)};
  const pick=document.createElement('input');pick.type='checkbox';pick.checked=selectedMediaAssetKeys.has(asset.object_key);pick.setAttribute('aria-label','Select '+(asset.original_filename||'image'));pick.style.cssText='position:absolute;left:8px;top:8px;width:22px;height:22px;z-index:2;accent-color:#70204f';pick.onchange=()=>{toggleMediaAssetSelection(asset);filterMediaAssets()};
  const meta=document.createElement('div');meta.style.cssText='padding:7px;font-size:10px;line-height:1.4;overflow-wrap:anywhere';
  const name=document.createElement('div');name.style.cssText='font-weight:700;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden';name.textContent=asset.original_filename||asset.object_key;
  const detail=document.createElement('div');detail.style.cssText='color:var(--muted);margin-top:3px';detail.textContent=(asset.brand||'')+' · '+Math.max(1,Math.round((asset.size_bytes||0)/1024))+' KB';
  const use=document.createElement('button');use.type='button';use.className='btn';use.style.cssText='width:100%;border-radius:0;border-left:0;border-right:0;border-bottom:0;font-size:10px;padding:8px 3px';use.textContent='Replace selected image';
  use.onclick=()=>useMediaAsset(asset);
  const insert=document.createElement('button');insert.type='button';insert.className='btn';insert.style.cssText='width:100%;border-radius:0;border-left:0;border-right:0;border-bottom:0;font-size:10px;padding:8px 3px;background:#f3eaf2';insert.textContent='＋ Add to current canvas';
  insert.onclick=()=>insertMediaAssetIntoCanvas(asset);
  meta.append(name,detail,use,insert);
  const move=document.createElement('select');move.className='btn';move.style.cssText='width:100%;font-size:10px;padding:7px 2px;border-radius:0;border-left:0;border-right:0';move.setAttribute('aria-label','Move image to another brand');
  [['pixel-studios','Move to Pixel Studios'],['nira-editorial','Move to Nira Editorial'],['shared','Move to Shared']].forEach(([value,label])=>{const option=document.createElement('option');option.value=value;option.textContent=label;move.appendChild(option)});
  move.value=asset.brand||'shared';move.onchange=async()=>{const next=move.value;if(next===(asset.brand||'shared'))return;const previous=asset.brand;move.disabled=true;try{const response=await fetch('/api/media/manage',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'move',pathname:asset.object_key,brand:next})});const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||'Could not move image');asset.brand=next;toast('Image moved to '+(next==='pixel-studios'?'Pixel Studios':next==='nira-editorial'?'Nira Editorial':'Shared')+'.');await renderMediaAssets();}catch(error){move.value=previous||'shared';toast(error.message||'Could not move image');}finally{move.disabled=false}};
  const remove=document.createElement('button');remove.type='button';remove.className='btn';remove.style.cssText='width:100%;font-size:10px;padding:8px 3px;border-radius:0;border-left:0;border-right:0;border-bottom:0;color:#9b243f';remove.textContent='Delete image';remove.onclick=async()=>{if(!confirm('Permanently delete “'+(asset.original_filename||asset.object_key)+'” from storage? This cannot be undone. Images used by saved or published pages are protected.'))return;remove.disabled=true;remove.textContent='Deleting…';try{const response=await fetch('/api/media/manage',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'delete',pathname:asset.object_key})});const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||'Could not delete image');mediaAssetsCache=mediaAssetsCache.filter(item=>item.object_key!==asset.object_key);if(activeMediaAsset?.object_key===asset.object_key){activeMediaAsset=null;$('media-image-viewer').style.display='none'}filterMediaAssets();toast('Image deleted from the library.');}catch(error){toast(error.message||'Could not delete image');}finally{remove.disabled=false;remove.textContent='Delete image'}};
  meta.style.cssText='min-width:0;padding:8px 8px 4px;display:flex;flex-direction:column;justify-content:center;gap:5px';use.style.cssText='width:100%;border-radius:6px;font-size:11px;padding:7px 6px';move.style.cssText='width:100%;font-size:10px;padding:6px;border-radius:6px';remove.style.cssText='width:100%;font-size:10px;padding:6px;border-radius:6px;color:#9b243f';card.append(img,meta,pick);const actions=document.createElement('div');actions.style.cssText='grid-column:2;display:grid;grid-template-columns:1fr 1fr;gap:5px;padding:0 8px 8px';actions.append(use,move,remove);remove.style.gridColumn='auto';card.appendChild(actions);img.style.gridColumn='1';img.style.gridRow='1 / span 2';list.appendChild(card);
 });
 const count=$('media-selected-count'),useSelected=$('media-use-selected'),deleteSelected=$('media-delete-selected'),optimizeSelected=$('media-optimize-selected');if(count)count.textContent=selectedMediaAssetKeys.size+' selected';if(useSelected)useSelected.disabled=!selectedMediaAssetKeys.size;if(deleteSelected)deleteSelected.disabled=!selectedMediaAssetKeys.size;if(optimizeSelected)optimizeSelected.disabled=!selectedMediaAssetKeys.size;
}

function toggleMediaAssetSelection(asset){if(selectedMediaAssetKeys.has(asset.object_key))selectedMediaAssetKeys.delete(asset.object_key);else selectedMediaAssetKeys.add(asset.object_key);}
function useSelectedMediaAssets(){
 const assets=mediaAssetsCache.filter(asset=>selectedMediaAssetKeys.has(asset.object_key));if(!assets.length){toast('Select one or more images first.');return;}
 if(workView==='website'){if(assets.length>1){toast('Website elements accept one image at a time. Select one image for this element.');return;}useMediaAsset(assets[0]);return;}
 const canvas=$('canvas'),bg=brand==='nira'?'#fbf6f8':'#171116';saveActivePage();
 const cols=assets.length===1?1:assets.length===2?2:3,rows=Math.ceil(assets.length/cols);const parts=assets.map((asset,i)=>{const x=i%cols,y=Math.floor(i/cols),url='/api/media/file?pathname='+encodeURIComponent(asset.object_key);return '<img id="added-media-'+Date.now()+'-'+i+'" alt="'+String(asset.original_filename||'Selected image').replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'" src="'+url+'" style="position:absolute;left:'+(x/cols*100)+'%;top:'+(y/rows*100)+'%;width:'+(100/cols)+'%;height:'+(100/rows)+'%;object-fit:contain;object-position:center;z-index:'+(i+1)+'">';}).join('');
 const title=assets.length===1?(assets[0].original_filename||'Image canvas').replace(/\\.[^.]+$/,''):assets.length+' selected images';const html=parts;canvasPages.push({html,bg,title});activePage=canvasPages.length-1;canvas.innerHTML=html;canvas.style.background=bg;$('page-title').textContent=title;rebindCanvas();renderCanvasList();selectedMediaAssetKeys.clear();filterMediaAssets();toast(assets.length+' image'+(assets.length===1?'':'s')+' added to a new canvas.');
}
async function deleteSelectedMediaAssets(){const assets=mediaAssetsCache.filter(asset=>selectedMediaAssetKeys.has(asset.object_key));if(!assets.length)return;if(!confirm('Permanently delete '+assets.length+' selected image'+(assets.length===1?'':'s')+'? Images used by saved or published pages are protected.'))return;let deleted=0;for(const asset of assets){try{const response=await fetch('/api/media/manage',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'delete',pathname:asset.object_key})});const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||'Delete failed');mediaAssetsCache=mediaAssetsCache.filter(item=>item.object_key!==asset.object_key);selectedMediaAssetKeys.delete(asset.object_key);deleted++;}catch(error){toast((asset.original_filename||'Image')+': '+error.message);}}filterMediaAssets();toast(deleted+' image'+(deleted===1?'':'s')+' deleted.');}
async function optimizeSelectedMediaAssets(){
 const previousUploadBrand=mediaUploadBrand;
 const assets=mediaAssetsCache.filter(asset=>selectedMediaAssetKeys.has(asset.object_key));
 if(!assets.length){toast('Select one or more unused images first.');return;}
 if(!confirm('Optimize '+assets.length+' selected image'+(assets.length===1?'':'s')+'? Only unused images can be replaced. Images used by a saved or published page will be skipped.'))return;
 const button=$('media-optimize-selected'),originalLabel=button?.textContent||'Optimize unused selected';
 if(button){button.disabled=true;button.textContent='Optimizing…';}
 let optimizedCount=0,reclaimedBytes=0,skipped=0,errors=[];
 try{
  for(const asset of assets){
   let replacementPath='';
   try{
    if(!['image/jpeg','image/png','image/webp','image/avif'].includes(asset.content_type)){skipped++;continue;}
    const sourceUrl='/api/media/file?pathname='+encodeURIComponent(asset.object_key);
    const response=await fetch(sourceUrl,{credentials:'same-origin',cache:'no-store'});
    if(!response.ok)throw new Error('Could not read the original image.');
    const sourceBlob=await response.blob();
    const sourceFile=new File([sourceBlob],asset.original_filename||'image',{type:asset.content_type||sourceBlob.type,lastModified:Date.now()});
    const optimized=await optimizeImageForWeb(sourceFile);
    if(!optimized.optimized||optimized.file.size>=sourceFile.size){skipped++;continue;}
    mediaUploadBrand=asset.brand||null;
    const uploaded=await uploadMediaFile(optimized.file,true);
    replacementPath=new URL(uploaded.url,location.origin).searchParams.get('pathname')||'';
    if(!replacementPath)throw new Error('The optimized copy was uploaded, but its media path was missing.');
    const removed=await fetch('/api/media/manage',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'delete',pathname:asset.object_key})});
    const removal=await removed.json().catch(()=>({}));
    if(!removed.ok){
     await fetch('/api/media/manage',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'delete',pathname:replacementPath})});
     replacementPath='';
     if(removed.status===409){skipped++;continue;}
     throw new Error(removal.error||'Could not replace the original image.');
    }
    optimizedCount++;
    reclaimedBytes+=Math.max(0,Number(asset.size_bytes||sourceFile.size)-uploaded.storedSize);
    selectedMediaAssetKeys.delete(asset.object_key);
   }catch(error){
    if(replacementPath)await fetch('/api/media/manage',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'delete',pathname:replacementPath})}).catch(()=>{});
    errors.push((asset.original_filename||'Image')+': '+(error.message||'optimization failed'));
   }
  }
  await renderMediaAssets();
  const saved=reclaimedBytes>1024*1024?(reclaimedBytes/1024/1024).toFixed(1)+' MB':Math.round(reclaimedBytes/1024)+' KB';
  toast('Optimized '+optimizedCount+' unused image'+(optimizedCount===1?'':'s')+'; reclaimed about '+saved+'.'+(skipped?' '+skipped+' skipped (in use or already optimized).':'')+(errors.length?' '+errors[0]:''));
 }finally{mediaUploadBrand=previousUploadBrand;if(button){button.textContent=originalLabel;button.disabled=!selectedMediaAssetKeys.size;}}
}
function openMediaViewer(asset,url){
 activeMediaAsset=asset;$('media-viewer-name').textContent=(asset.original_filename||asset.object_key)+' · '+(asset.brand||'')+' · '+Math.round((asset.size_bytes||0)/1024)+' KB';
 $('media-viewer-image').src=url;$('media-image-viewer').style.display='flex';
}
function useMediaAssetInNewCanvas(asset){
 const url='/api/media/file?pathname='+encodeURIComponent(asset.object_key);
 saveActivePage();
 const title=(asset.original_filename||'Image canvas').replace(/\\.[^.]+$/,'');
 const bg=brand==='nira'?'#fbf6f8':'#171116';
 const html='<img id="photo" alt="Canvas image" src="'+url+'" style="position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;object-position:50% 50%;z-index:1">';
 canvasPages.push({html,bg,title:title||'Image canvas'});
 activePage=canvasPages.length-1;
 $('canvas').innerHTML=html;$('canvas').style.background=bg;$('page-title').textContent=title||'Image canvas';
 rebindCanvas();renderCanvasList();
 const image=$('photo');
 if(image){image.onload=()=>{if(image.naturalWidth>0){$('canvas-action-status').textContent='Image loaded in the new canvas. Save draft to keep it.';} };image.onerror=()=>{const message='The canvas was created, but the image could not load. Refresh the Media Library and try again.';$('canvas-action-status').textContent=message;toast(message);};if(image.complete&&image.naturalWidth===0){image.src=url+'&retry='+Date.now();}}
 $('canvas-action-status').textContent='New canvas created. Checking image…';
 toast('New canvas created. Loading selected image…');
}
function insertMediaAssetIntoCanvas(asset){
 if(workView!=='canvas'){toast('Switch to Canvas design first, then add the image to the current canvas.');return;}
 const url='/api/media/file?pathname='+encodeURIComponent(asset.object_key);
 const img=document.createElement('img');
 img.id='added-image-'+Date.now()+'-'+Math.random().toString(36).slice(2,6);
 img.src=url;img.alt=asset.alt_text||asset.original_filename||'Canvas image';
 img.style.cssText='position:absolute;left:36%;top:24%;width:32%;height:42%;object-fit:contain;object-position:center;cursor:move;touch-action:none;z-index:4';
 $('canvas').appendChild(img);els[img.id]=img;bindElement(img.id);selectEl(img.id);
 img.onerror=()=>toast('Image could not be loaded. Refresh the Media Library and try again.');
 img.onload=()=>{if(img.naturalWidth>0)toast('Image added to the current canvas. Drag, resize and layer it, then save draft.');};
 saveActivePage();
}
function useMediaAsset(asset){
 const url='/api/media/file?pathname='+encodeURIComponent(asset.object_key);
 // Keep website-element image selection separate from the canvas-design editor.
 if(workView==='website'){
  const selector=$('website-edit-selector')?.value.trim();
  if(!selectedWebsiteElement||!selector){
   websiteStatus('Select an element in the website preview first, then choose an image.');
   toast('Select a website element before choosing an image.');
   return;
  }
  // Resolve a selected card/section to its actual image before applying the replacement.
  const imageTarget=selectedWebsiteElement.matches('img')?selectedWebsiteElement:selectedWebsiteElement.querySelector('img');
  if(imageTarget){
   selectedWebsiteElement=imageTarget;
   $('website-edit-selector').value=websiteSelector(imageTarget);
  }
  $('website-edit-image').value=url;
  const picker=$('website-media-picker');if(picker)picker.style.display='none';
  previewWebsiteFormLive();
  websiteStatus('Image applied to the selected photo in the preview. Save draft to keep this change; publish only when ready.');
  return;
 }
 const target=selected&&els[selected]&&els[selected].tagName?.toLowerCase()==='img'?els[selected]:$('photo');
 target.src=url;target.style.display='';if(target.id==='photo')selectEl('photo');else selectEl(target.id);
 toast('Image selected for the canvas. Save draft to keep the change.');
}
function openPanel(name){
 document.querySelectorAll('[data-panel]').forEach(x=>x.classList.toggle('active',x.dataset.panel===name));
 const box=$('side-panel');
 if(name==='canvas'){box.innerHTML='';box.style.display='none';toast('Canvas editor selected.');return;}
 box.style.display='block';
 if(name==='websitecontent'){renderWebsiteEditor();return;}
 if(name==='layers'){
  box.innerHTML='<div class="panel-head">Layers & elements</div>';
  [['headline','Headline text'],['subcopy','Body copy'],['photo','Main image'],['caption','Image caption'],['kicker','Section label']].forEach(([id,label])=>{const b=document.createElement('button');b.textContent='◉  '+label;b.onclick=()=>{selectEl(id);toast(label+' selected on canvas.')};box.appendChild(b)});
  const added=Object.keys(els).filter(k=>k.startsWith('added-'));added.forEach(id=>{const b=document.createElement('button');b.textContent='T  '+els[id].innerText.slice(0,22);b.onclick=()=>selectEl(id);box.appendChild(b)});
 }else if(name==='media'){
  box.innerHTML='<div class="panel-head">Media library</div><p>Upload, browse, assign images to Pixel Studios, Nira Editorial or Shared, and delete unused files. Images used by saved or published pages are protected from deletion.</p><div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0"><button id="side-upload" class="btn dark" type="button">＋ Upload image</button><button id="media-refresh" class="btn" type="button">↻ Refresh</button><button id="media-picker-expand" class="btn" type="button">⛶ Full-screen picker</button></div><div id="media-multi-actions" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:8px 0;padding:8px;background:#f8f1f6;border-radius:8px"><span id="media-selected-count" style="font-size:11px;flex:1">0 selected</span><button id="media-use-selected" class="btn dark" type="button" disabled>Use selected</button><button id="media-delete-selected" class="btn" type="button" disabled>Delete selected</button><button id="media-optimize-selected" class="btn" type="button" disabled>Optimize unused selected</button></div><label style="display:block;font-size:11px;margin:8px 0 4px">Show images for</label><select id="media-brand-filter" class="btn" style="width:100%"><option value="current">Selected brand</option><option value="nira-editorial">Nira Editorial</option><option value="pixel-studios">Pixel Studios</option><option value="shared">Shared</option><option value="all">All brands</option></select><input id="media-search" class="btn" type="search" placeholder="Search image names…" style="width:100%;margin-top:8px;text-align:left"><div id="media-library-count" style="font-size:11px;color:var(--muted);margin:10px 0">Loading images…</div><div id="media-library-items" style="display:grid;grid-template-columns:minmax(0,1fr);gap:8px;max-height:calc(100vh - 330px);overflow-y:auto;overscroll-behavior:contain;padding-right:3px"><p>Loading your images…</p></div><div id="media-image-viewer" style="display:none;position:fixed;inset:0;z-index:9999;background:#171116eF;align-items:center;justify-content:center;padding:20px"><div style="background:white;border-radius:12px;padding:12px;max-width:min(92vw,850px);max-height:90vh;overflow:auto"><button id="media-viewer-close" class="btn" type="button" style="float:right">Close ✕</button><div id="media-viewer-name" style="font-size:13px;font-weight:700;padding:12px 0;overflow-wrap:anywhere"></div><img id="media-viewer-image" alt="Selected uploaded image" style="display:block;max-width:100%;max-height:65vh;object-fit:contain;margin:auto"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button id="media-use-canvas" class="btn dark" type="button">Use on canvas</button><button id="media-use-new-canvas" class="btn" type="button">Use image in new canvas</button><button id="media-open-full" class="btn" type="button">Open full image</button></div></div></div>';
  $('side-upload').onclick=()=>{mediaUploadBrand=($('media-brand-filter').value==='current'?(brand==='nira'?'nira-editorial':'pixel-studios'):$('media-brand-filter').value);if(mediaUploadBrand==='all')mediaUploadBrand=brand==='nira'?'nira-editorial':'pixel-studios';$('image-upload').click();};
  $('media-refresh').onclick=()=>renderMediaAssets();
  $('media-picker-expand').onclick=()=>{mediaPickerExpanded=!mediaPickerExpanded;const list=$('media-library-items');list.classList.toggle('media-picker-expanded',mediaPickerExpanded);$('media-picker-expand').textContent=mediaPickerExpanded?'↙ Exit full-screen':'⛶ Full-screen picker';let close=$('media-picker-close-fullscreen');if(mediaPickerExpanded){if(!close){close=document.createElement('button');close.id='media-picker-close-fullscreen';close.type='button';close.className='btn dark';close.textContent='✕ Close full-screen';close.style.cssText='position:fixed;right:18px;top:14px;z-index:10000;box-shadow:0 4px 16px #17111633';close.onclick=()=>{$('media-picker-expand').click();};document.body.appendChild(close);}close.style.display='block';}else if(close){close.style.display='none';}};
  $('media-use-selected').onclick=()=>useSelectedMediaAssets();
  $('media-delete-selected').onclick=()=>deleteSelectedMediaAssets();
  $('media-optimize-selected').onclick=()=>optimizeSelectedMediaAssets();
  $('media-brand-filter').onchange=()=>renderMediaAssets();
  $('media-search').oninput=()=>filterMediaAssets();
  $('media-viewer-close').onclick=()=>{$('media-image-viewer').style.display='none';};
  $('media-image-viewer').onclick=e=>{if(e.target.id==='media-image-viewer')$('media-image-viewer').style.display='none';};
  $('media-use-canvas').onclick=()=>{if(!activeMediaAsset)return;useMediaAsset(activeMediaAsset);$('media-image-viewer').style.display='none';};
  $('media-use-new-canvas').onclick=()=>{if(!activeMediaAsset){toast('Choose an image first.');return;}useMediaAssetInNewCanvas(activeMediaAsset);$('media-image-viewer').style.display='none';};
  $('media-open-full').onclick=()=>{if(activeMediaAsset)window.open('/api/media/file?pathname='+encodeURIComponent(activeMediaAsset.object_key),'_blank','noopener');};
  renderMediaAssets();
 }else if(name==='type'){
  box.innerHTML='<div class="panel-head">Typography</div><p>Choose an element on the canvas, then adjust its type on the right.</p><button id="type-headline">Edit headline typography</button><button id="type-body">Edit body typography</button>';
  $('type-headline').onclick=()=>{selectEl('headline');$('font-family').focus();$('font-family').scrollIntoView({behavior:'smooth',block:'center'})};
  $('type-body').onclick=()=>{selectEl('subcopy');$('font-family').focus();$('font-family').scrollIntoView({behavior:'smooth',block:'center'})};
 }else if(name==='colors'){
  box.innerHTML='<div class="panel-head">Brand colours</div><p>Adjust the canvas and selected text colours in Element settings.</p><button id="color-bg">Canvas background</button><button id="color-text">Selected text colour</button><p>NIRA uses ivory and mauve. PIXEL uses black, plum and orchid.</p>';
  $('color-bg').onclick=()=>{$('canvas-color').focus();$('canvas-color').scrollIntoView({behavior:'smooth',block:'center'})};
  $('color-text').onclick=()=>{$('text-color').focus();$('text-color').scrollIntoView({behavior:'smooth',block:'center'})};
 }
}
document.querySelectorAll('[data-panel]').forEach(b=>b.addEventListener('click',()=>openPanel(b.dataset.panel)));


/* Multi-canvas, layer and page-structure controls */
function bindElement(id){
 const e=els[id];if(!e)return;
 e.style.touchAction='none';
 e.addEventListener('click',ev=>{ev.stopPropagation();selectEl(id)});
 e.addEventListener('pointerdown',ev=>{
  if(ev.button!==0)return;
  selectEl(id);
  if($('lock-element').checked)return;
  const canvasRect=$('canvas').getBoundingClientRect(),r=e.getBoundingClientRect();
  dragState={id,startX:ev.clientX,startY:ev.clientY,left:r.left-canvasRect.left,top:r.top-canvasRect.top,canvasRect,elementWidth:r.width,elementHeight:r.height,positionX:canvasPositionPercent(getComputedStyle(e).objectPosition,0),positionY:canvasPositionPercent(getComputedStyle(e).objectPosition,1)};
  if(id==='photo')e.classList.add('dragging');
  e.setPointerCapture?.(ev.pointerId);
 });
 e.addEventListener('pointermove',ev=>{
  if(!dragState||dragState.id!==id||($('lock-element').checked&&selected===id))return;
  const dx=ev.clientX-dragState.startX,dy=ev.clientY-dragState.startY;
  // The built-in hero photo has crop-position controls; uploaded images move as layers.
  if(id==='photo'){
   const x=Math.max(0,Math.min(100,dragState.positionX-dx/Math.max(1,dragState.elementWidth)*100));
   const y=Math.max(0,Math.min(100,dragState.positionY-dy/Math.max(1,dragState.elementHeight)*100));
   e.style.objectPosition=x+'% '+y+'%';$('image-position-x').value=x;$('image-position-y').value=y;return;
  }
  const x=Math.max(0,Math.min(100-dragState.elementWidth/dragState.canvasRect.width*100,(dragState.left+dx)/dragState.canvasRect.width*100));
  const y=Math.max(0,Math.min(100-dragState.elementHeight/dragState.canvasRect.height*100,(dragState.top+dy)/dragState.canvasRect.height*100));
  e.style.left=x+'%';
  e.style.top=y+'%';
 });
 e.addEventListener('pointerup',()=>{if(dragState?.id===id){e.classList.remove('dragging');dragState=null}});
}
function rebindCanvas(){
 Object.keys(els).forEach(k=>delete els[k]);
 ['headline','subcopy','photo','caption','kicker'].forEach(id=>{const el=$(id);if(el)els[id]=el});
 [...$('canvas').querySelectorAll('[id^="added-"]')].forEach(el=>els[el.id]=el);
 Object.keys(els).forEach(bindElement);
 selectEl(els.headline?'headline':Object.keys(els)[0]);
}
function saveActivePage(){const clean=$('canvas').cloneNode(true);clean.querySelector('#selection-overlay')?.remove();canvasPages[activePage]={html:clean.innerHTML,bg:$('canvas').style.background||getComputedStyle($('canvas')).backgroundColor,title:$('page-title').textContent};}
function activatePage(i){
 saveActivePage();activePage=i;const p=canvasPages[i];$('canvas').innerHTML=p.html;$('canvas').style.background=p.bg;$('page-title').textContent=p.title;
 document.querySelectorAll('[data-canvas-page]').forEach((b,j)=>b.classList.toggle('active',j===i));
 rebindCanvas();toast('Canvas '+(i+1)+' opened.');
}
function deleteCurrentCanvasPage(){
 if(canvasPages.length<=1){const status=$('canvas-action-status');if(status)status.textContent='Keep at least one canvas on this page.';toast('At least one canvas must remain.');return;}
 const current=canvasPages[activePage];
 const owner=$('canvas-owner-label')?.textContent||'this page';
 if(!confirm('Delete "'+(current?.title||'this canvas')+'" from '+owner+'? This only changes the draft until you save it.'))return;
 saveActivePage();
 if(current?.id)deletedCanvasIds.push(String(current.id));
 canvasPages.splice(activePage,1);
 activePage=Math.min(activePage,canvasPages.length-1);
 const page=canvasPages[activePage];
 $('canvas').innerHTML=page.html;$('canvas').style.background=page.bg||'#fbf6f8';$('page-title').textContent=page.title||'Canvas design';
 rebindCanvas();
 if(document.querySelector('[data-panel="canvases"]')?.classList.contains('active'))renderCanvasList();
 const status=$('canvas-action-status');if(status)status.textContent='Canvas removed from this page draft. Click Save draft to keep the change.';
 toast('Canvas removed from draft. Save draft to keep the change.');
}
function renderCanvasList(){
 const badge=$('canvas-count-badge');if(badge)badge.textContent=String(canvasPages.length);
 const box=$('side-panel');box.innerHTML='<div class="panel-head">Canvas pages · '+canvasPages.length+' total</div><p style="font-size:11px;line-height:1.5">Page: <strong id="canvas-owner-label"></strong>. Canvases here belong to this page only.</p><div id="canvas-list"></div><button id="new-canvas-panel">＋ New canvas</button><button id="duplicate-canvas-panel">Duplicate current</button><button id="delete-canvas-panel" style="color:#b4234d;border-color:#e4a4b4">Delete current canvas</button><p id="canvas-action-status" style="font-size:11px;line-height:1.5;color:var(--muted)"></p>';
 const list=$('canvas-list');
 canvasPages.forEach((p,i)=>{const row=document.createElement('div');row.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:4px;align-items:center';
 const b=document.createElement('button');b.dataset.canvasPage='';b.textContent=(i===activePage?'● ACTIVE · ':'▧ ')+(i+1)+' / '+canvasPages.length+' · '+p.title;b.style.margin='3px 0';b.onclick=()=>activatePage(i);if(i===activePage)b.classList.add('active');row.appendChild(b);
 const up=document.createElement('button');up.type='button';up.textContent='↑';up.title='Move canvas up';up.style.cssText='width:30px;padding:7px;text-align:center';up.disabled=i===0;up.onclick=()=>reorderCanvasPage(i,-1);row.appendChild(up);
 const down=document.createElement('button');down.type='button';down.textContent='↓';down.title='Move canvas down';down.style.cssText='width:30px;padding:7px;text-align:center';down.disabled=i===canvasPages.length-1;down.onclick=()=>reorderCanvasPage(i,1);row.appendChild(down);list.appendChild(row)});
 $('canvas-owner-label').textContent=({home:'Main homepage', 'pixel-studios':'Pixel Studios', 'nira-editorial':'Nira Editorial'})[pageKeyForPath($('preview-page')?.value||'/')]||'Main homepage';
 $('new-canvas-panel').onclick=()=>{addCanvas();renderCanvasList();};
 $('duplicate-canvas-panel').onclick=()=>{duplicateCanvas();renderCanvasList();};
 $('delete-canvas-panel').onclick=deleteCurrentCanvasPage;
}
async function reorderCanvasPage(index,delta){
 saveActivePage();const next=index+delta;if(next<0||next>=canvasPages.length)return;
 const item=canvasPages.splice(index,1)[0];canvasPages.splice(next,0,item);activePage=next;
 const p=canvasPages[activePage];$('canvas').innerHTML=p.html;$('canvas').style.background=p.bg||'#fbf6f8';$('page-title').textContent=p.title||'Canvas design';rebindCanvas();renderCanvasList();
 $('canvas-action-status').textContent='Canvas order changed. Click Save draft to keep it.';toast('Canvas order changed. Save draft to keep it.');
}
function addCanvas(){
 saveActivePage();
 // A new canvas must start empty; use Duplicate canvas when a copy is wanted.
 const title='Blank canvas '+(canvasPages.length+1);
 const bg=brand==='nira'?'#fbf6f8':'#171116';
 canvasPages.push({html:'',bg,title});activePage=canvasPages.length-1;
 $('canvas').innerHTML='';$('canvas').style.background=bg;$('page-title').textContent=title;
 selected=null;els={};rebindCanvas();renderCanvasList();
 $('canvas-action-status').textContent='Blank canvas created. Use Add text or Add image to begin, then Save draft.';
 toast('Blank canvas created. Add text or images to begin.');
}
function duplicateCanvas(){saveActivePage();const p=canvasPages[activePage];canvasPages.push({html:p.html,bg:p.bg,title:p.title+' copy'});activePage=canvasPages.length-1;$('canvas').innerHTML=canvasPages[activePage].html;$('canvas').style.background=canvasPages[activePage].bg;$('page-title').textContent=canvasPages[activePage].title;rebindCanvas();renderCanvasList();toast('Canvas duplicated.')}
$('addcanvas').addEventListener('click',addCanvas);$('duplicatecanvas').addEventListener('click',duplicateCanvas);$('delete-current-canvas-toolbar').addEventListener('click',deleteCurrentCanvasPage);
$('layer-up').addEventListener('click',()=>{if(!selected||!els[selected])return;els[selected].style.zIndex=String((parseInt(els[selected].style.zIndex)||3)+1);toast('Layer brought forward.')});
$('layer-down').addEventListener('click',()=>{if(!selected||!els[selected])return;els[selected].style.zIndex=String(Math.max(1,(parseInt(els[selected].style.zIndex)||3)-1));toast('Layer sent backward.')});
function pageTextControl(label,id,value,apply){const row=document.createElement('div');row.className='field';const l=document.createElement('label');l.htmlFor=id;l.textContent=label;const input=document.createElement('input');input.id=id;input.value=value;input.addEventListener('input',()=>apply(input.value));row.append(l,input);return row}
const baseHeader=document.createElement('div');baseHeader.className='site-header-control';baseHeader.textContent='PIXEL STUDIOS × NIRA EDITORIAL';baseHeader.style.cssText='position:absolute;left:4%;top:3%;font:700 10px DM Sans,sans-serif;letter-spacing:.12em;z-index:8;cursor:move';baseHeader.id='added-header-'+Date.now();
const baseFooter=document.createElement('div');baseFooter.className='site-footer-control';baseFooter.textContent='ISSUE NO. 01 · THE NEW PERSPECTIVE';baseFooter.style.cssText='position:absolute;left:4%;bottom:3%;font:10px DM Sans,sans-serif;letter-spacing:.12em;z-index:8;cursor:move';baseFooter.id='added-footer-'+Date.now();
function openStructurePanel(name){
 const box=$('side-panel');box.style.display='block';box.innerHTML='';
 if(name==='canvases'){renderCanvasList();return}
 if(name==='hero'){
  box.innerHTML='<div class="panel-head">Hero section controls</div><p>Edit the canvas hero kicker, headline and supporting copy. These controls affect the current canvas.</p>';
  box.appendChild(pageTextControl('Hero kicker','hero-kicker',$('kicker')?.textContent||'',v=>{$('kicker').textContent=v}));
  box.appendChild(pageTextControl('Hero headline','hero-headline',$('headline')?.innerText||'',v=>{$('headline').innerText=v}));
  box.appendChild(pageTextControl('Supporting text','hero-copy',$('subcopy')?.innerText||'',v=>{$('subcopy').innerText=v}));
  const b=document.createElement('button');b.className='btn';b.textContent='Select hero image';b.onclick=()=>selectEl('photo');box.appendChild(b);
 }else{
  const stored=JSON.parse(localStorage.getItem('nira-pixel-website-chrome')||'{}');
  const page=stored[websitePage]||{};
  box.innerHTML='<div class="panel-head">Website header & footer</div><p>These settings target the actual website page, not the design canvas.</p><div class="website-control"><label>Website page<select id="website-page"><option value="home">Main homepage</option><option value="pixel">Pixel Studios page</option><option value="nira">Nira Editorial page</option></select></label><div class="fieldrow"><label>Header height (px)<input id="website-header-height" type="number" min="48" max="260" value="100"></label><label>Logo width (px)<input id="website-logo-width" type="number" min="60" max="500" value="220"></label></div><label>Header background<input id="website-header-bg" type="color" value="#fbf6f8"></label><label>Header text / link colour<input id="website-header-color" type="color" value="#20151f"></label><label>Back link text<input id="website-back-text" type="text" value="← Back to the magazine"></label><div class="fieldrow"><label>Footer background<input id="website-footer-bg" type="color" value="#20151f"></label><label>Footer text colour<input id="website-footer-color" type="color" value="#f8f4f6"></label></div><label>Footer message<input id="website-footer-text" type="text" value="© 2026 Pixel Studios × Nira Editorial"></label><button class="btn dark" id="apply-website-chrome">Apply to website preview</button><hr style="border:0;border-top:1px solid var(--line);margin:18px 0"><div class="panel-head">Header & navigation links</div><p>Set destinations for every menu item and the brand logos on the selected page.</p><div id="header-link-controls"></div><button class="btn dark" id="save-header-links" type="button">Save link settings</button><button class="btn" id="open-website-page">Open selected website page</button><p class="website-note">Link settings are saved for preview in this browser. Production remains unchanged until a server-side publishing workflow is added.</p></div>';
  const pageSelect=$('website-page');
  function fillPage(){
   const key=pageSelect.value;const cfg=stored[key]||{};
   $('website-header-height').value=cfg.headerHeight|| (key==='home'?120:90);
   $('website-logo-width').value=cfg.logoWidth||(key==='home'?250:240);
   $('website-header-bg').value=cfg.headerBg|| (key==='pixel'?'#171116':key==='nira'?'#fbf6f8':'#fbf6f8');
   $('website-header-color').value=cfg.headerColor||(key==='pixel'?'#f8f4f6':'#20151f');
   $('website-back-text').value=cfg.backText||'← Back to the magazine';
   $('website-footer-bg').value=cfg.footerBg||(key==='pixel'?'#171116':key==='nira'?'#f2e8ef':'#20151f');
   $('website-footer-color').value=cfg.footerColor||(key==='nira'?'#20151f':'#f8f4f6');
   $('website-footer-text').value=cfg.footerText||'© 2026 Pixel Studios × Nira Editorial';
  }
  pageSelect.onchange=fillPage;pageSelect.value=websitePage;fillPage();
  $('apply-website-chrome').onclick=()=>{
   const key=pageSelect.value;
   stored[key]={headerHeight:Number($('website-header-height').value)||100,logoWidth:Number($('website-logo-width').value)||220,headerBg:$('website-header-bg').value,headerColor:$('website-header-color').value,backText:$('website-back-text').value,footerBg:$('website-footer-bg').value,footerColor:$('website-footer-color').value,footerText:$('website-footer-text').value};
   localStorage.setItem('nira-pixel-website-chrome',JSON.stringify(stored));websitePage=key;
   toast('Website header/footer settings saved for this browser preview.');
  };
  const linkDefs=key=>key==='home'?[{id:'logo-pixel',label:'Pixel Studios logo',href:'/pixel-studios/'},{id:'logo-nira',label:'Nira Editorial logo',href:'/'},{id:'nav-0',label:'The Edit',href:'#stories'},{id:'nav-1',label:'Fashion',href:'#fashion'},{id:'nav-2',label:'Culture',href:'#culture'},{id:'nav-3',label:'Pixel Studios',href:'/pixel-studios/'},{id:'nav-4',label:'Nira Editorial',href:'/nira-editorial/'},{id:'nav-5',label:'Upcomings',href:'#upcomings'},{id:'nav-6',label:'The Letter',href:'#newsletter'}]:[{id:'brand-logo',label:'Brand logo',href:key==='pixel'?'/pixel-studios/':'/nira-editorial/'},{id:'back-link',label:'Back to magazine',href:'/'}];
  function renderHeaderLinkControls(){
   const key=pageSelect.value, defs=linkDefs(key), all=JSON.parse(localStorage.getItem('nira-pixel-header-links')||'{}'), saved=all[key]||{};
   const host=$('header-link-controls');if(!host)return;host.innerHTML='';
   defs.forEach(def=>{
    const cfg=saved[def.id]||{enabled:true,url:def.href,newTab:false};
    const row=document.createElement('div');row.style.cssText='border:1px solid var(--line);border-radius:8px;padding:10px;margin:8px 0;background:#fff';
    const title=document.createElement('strong');title.textContent=def.label;title.style.cssText='display:block;font-size:12px;margin-bottom:8px';row.appendChild(title);
    const enabled=document.createElement('label');enabled.style.cssText='display:flex;align-items:center;gap:7px;font-size:11px;margin:6px 0';const check=document.createElement('input');check.type='checkbox';check.dataset.linkEnabled=def.id;check.checked=cfg.enabled!==false;enabled.append(check,document.createTextNode('Link enabled'));row.appendChild(enabled);
    const urlLabel=document.createElement('label');urlLabel.textContent='Destination';urlLabel.style.cssText='display:block;font-size:11px;margin:8px 0';const url=document.createElement('input');url.type='text';url.value=cfg.url||def.href;url.placeholder='/page/ or https://…';url.dataset.linkUrl=def.id;url.style.cssText='width:100%;padding:9px;border:1px solid var(--line);border-radius:6px;margin-top:5px';urlLabel.appendChild(url);row.appendChild(urlLabel);
    const tabLabel=document.createElement('label');tabLabel.style.cssText='display:flex;align-items:center;gap:7px;font-size:11px;margin-top:8px';const tab=document.createElement('input');tab.type='checkbox';tab.checked=!!cfg.newTab;tab.dataset.linkTab=def.id;tabLabel.append(tab,document.createTextNode('Open in a new tab'));row.appendChild(tabLabel);host.appendChild(row);
   });
  }
  pageSelect.addEventListener('change',renderHeaderLinkControls);renderHeaderLinkControls();
  $('save-header-links').onclick=()=>{
   const key=pageSelect.value,defs=linkDefs(key),all=JSON.parse(localStorage.getItem('nira-pixel-header-links')||'{}'),next={};
   for(const def of defs){const url=$('header-link-controls').querySelector('[data-link-url="'+def.id+'"]').value.trim();if(url && !/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(url)){toast('Use a page path, #section, mailto:, tel:, or https:// URL.');return;}next[def.id]={enabled:$('header-link-controls').querySelector('[data-link-enabled="'+def.id+'"]').checked,url:url||def.href,newTab:$('header-link-controls').querySelector('[data-link-tab="'+def.id+'"]').checked};}
   all[key]=next;localStorage.setItem('nira-pixel-header-links',JSON.stringify(all));toast('Header links saved for preview.'); 
  };
  $('open-website-page').onclick=()=>{const key=pageSelect.value;const url=key==='home'?'/':key==='pixel'?'/pixel-studios/':'/nira-editorial/';window.open(url,'_blank')};
 }
}
document.querySelectorAll('[data-panel="canvases"],[data-panel="hero"],[data-panel="headerfooter"]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-panel]').forEach(x=>x.classList.toggle('active',x===b));openStructurePanel(b.dataset.panel)}));
const starterCanvasHtml=$('canvas').innerHTML;
canvasPages=[{html:starterCanvasHtml,bg:getComputedStyle($('canvas')).backgroundColor,title:'Cover canvas'}];
rebindCanvas();

let workView='canvas';
async function showWebsitePreview(){
 // Keep the page explicitly selected by the user and expand the real-page preview.
 document.body.classList.remove('canvas-preview-mode');$('preview').textContent='Preview';$('preview').setAttribute('aria-pressed','false');
 const pageSelect=$('website-edit-page');
 if(pageSelect)pageSelect.value=$('preview-page').value;
 workView='website';
 document.body.classList.add('website-mode');
 document.querySelectorAll('[data-workview]').forEach(b=>b.classList.toggle('active',b.dataset.workview===workView));
 $('canvas-wrap').style.display='none';$('canvas-actions').style.display='none';$('website-preview-wrap').style.display='block';$('website-preview-controls').style.display='flex';$('devicebar').style.display='flex';
 openPanel('websitecontent');
 document.querySelector('.status').textContent='WEBSITE EDITOR · SAVE A DRAFT OR PUBLISH WHEN READY';$('page-title').textContent='Website Pages';$('workspace-help').textContent='Edit the selected website page. Canvas designs stay separate until you add one as a section.';
 if(!websiteDraftLoaded||websiteDraftKey!==pageKeyForPath($('preview-page').value))await loadWebsiteDraft();
 loadWebsiteSection();
}
function showCanvasEditor(){
 document.body.classList.remove('website-mode');
 workView='canvas';
 document.querySelectorAll('[data-workview]').forEach(b=>b.classList.toggle('active',b.dataset.workview===workView));
 $('canvas-wrap').style.display='flex';$('canvas-actions').style.display='flex';$('website-preview-wrap').style.display='none';$('website-preview-controls').style.display='none';$('devicebar').style.display='flex';
 document.querySelector('.status').textContent='CANVAS DESIGN · SAVE A DRAFT TO KEEP CHANGES';$('page-title').textContent='Canvas Studio · '+(canvasPages[activePage]?.title||'Canvas');$('workspace-help').textContent='Edit this independent canvas. Saving a canvas draft does not publish the website.';
}
let websiteEdits=[];
let galleryThemes=[],galleryAddTargetTheme=null;
let websiteDraftLoaded=false,websiteDraftKey='',websiteDraftRequest=0;
function isGalleryPageKey(key){return key==='pixel-studios'||key==='nira-editorial';}
let selectedWebsiteElement=null,websiteInitialColor='#171116',websiteInitialBg='#fbf6f8';
function pageKeyForPath(path){return path==='/pixel-studios/'?'pixel-studios':path==='/nira-editorial/'?'nira-editorial':'home';}
function websiteSelector(el){
 if(!el||!el.tagName)return '';
 if(el.id)return '#'+CSS.escape(el.id);
 const parts=[];let node=el;
 while(node&&node.nodeType===1&&node.tagName.toLowerCase()!=='html'){
  let part=node.tagName.toLowerCase();
  if(node.classList&&node.classList.length)part+='.'+Array.from(node.classList).filter(c=>/^[a-zA-Z_-][\w-]*$/.test(c)).slice(0,2).join('.');
  const parent=node.parentElement;
  if(parent){const siblings=Array.from(parent.children).filter(x=>x.tagName===node.tagName);if(siblings.length>1)part+=':nth-of-type('+(siblings.indexOf(node)+1)+')';}
  parts.unshift(part);node=parent;
  if(parts.length>=4)break;
 }
 return parts.join(' > ');
}
function renderWebsiteEditor(){
 const box=$('side-panel');
 box.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><div class="panel-head" style="font-size:15px">Edit selected element</div><button type="button" id="website-close-controls" aria-label="Close element controls" class="btn" style="padding:5px 9px;font-size:18px;line-height:1">×</button></div><p style="margin:6px 0 14px">Make your change, then save draft.</p><select id="website-edit-page" class="btn" style="display:none"><option value="/">Main homepage</option><option value="/pixel-studios/">Pixel Studios</option><option value="/nira-editorial/">Nira Editorial</option></select><div id="website-selection-summary" style="margin:12px 0;padding:10px;background:#f4e6f0;border-radius:8px;font-size:12px;color:#70204f">Nothing selected yet — click an item in the preview.</div><input id="website-edit-selector" aria-label="Selected element selector" style="display:none"><label style="display:block;margin:12px 0 5px;font-size:12px;font-weight:700">Change text</label><textarea id="website-edit-text" class="btn" style="width:100%;min-height:95px;text-align:left;font-weight:400" placeholder="Click a heading or text in the preview"></textarea><div id="website-typography-controls" style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:10px;padding:12px;border:1px solid var(--line);border-radius:9px"><label style="font-size:11px">Font size (px)<input id="website-font-size" type="number" min="8" max="160" value="24" class="btn" style="width:100%;margin-top:5px"></label><label style="font-size:11px">Font weight<select id="website-font-weight" class="btn" style="width:100%;margin-top:5px"><option value="">Theme default</option><option value="300">Light</option><option value="400">Regular</option><option value="500">Medium</option><option value="600">Semibold</option><option value="700">Bold</option></select></label><label style="font-size:11px">Typeface<select id="website-font-family" class="btn" style="width:100%;margin-top:5px"><option value="">Theme default</option><option value="Georgia,serif">Editorial serif</option><option value="Arial,sans-serif">Modern sans</option></select></label><label style="font-size:11px">Text alignment<select id="website-text-align" class="btn" style="width:100%;margin-top:5px"><option value="">Theme default</option><option value="left">Left</option><option value="center">Centre</option><option value="right">Right</option></select></label></div><div id="website-responsive-controls" style="margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:9px"><div style="font-size:12px;font-weight:700;margin-bottom:8px">Responsive layout</div><div id="website-device-tabs" style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px"><button type="button" class="btn" data-editor-device="desktop">Desktop</button><button type="button" class="btn" data-editor-device="tablet">Tablet</button><button type="button" class="btn" data-editor-device="mobile">Mobile</button></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px"><label style="font-size:11px">Element width (%)<input id="website-layout-width" type="number" min="1" max="100" class="btn" style="width:100%;margin-top:4px"></label><label style="font-size:11px">Text size (px)<input id="website-layout-font-size" type="number" min="8" max="160" class="btn" style="width:100%;margin-top:4px"></label><label style="font-size:11px">Space above (px)<input id="website-layout-margin-top" type="number" min="-300" max="500" class="btn" style="width:100%;margin-top:4px"></label><label style="font-size:11px">Space below (px)<input id="website-layout-margin-bottom" type="number" min="-300" max="500" class="btn" style="width:100%;margin-top:4px"></label></div><p style="font-size:10px;line-height:1.4;color:var(--muted);margin:8px 0 0">These values are saved separately for each screen size.</p></div><div style="margin-top:14px;padding:12px;border:1px solid var(--line);border-radius:8px"><div style="font-size:12px;font-weight:700;margin-bottom:8px">Change photo</div><input id="website-edit-image" class="btn" style="width:100%;text-align:left" placeholder="No photo selected" readonly><button class="btn" type="button" id="website-choose-media" style="width:100%;margin-top:7px">Choose a photo</button><div id="website-media-picker" style="display:none;margin-top:9px;border:1px solid var(--line);border-radius:8px;padding:8px;background:#fcf9fb"><div style="display:flex;gap:6px;margin-bottom:8px"><select id="website-media-brand" class="btn" style="min-width:0;flex:1"><option value="current">Selected brand</option><option value="nira-editorial">Nira Editorial</option><option value="pixel-studios">Pixel Studios</option><option value="shared">Shared</option><option value="all">All brands</option></select><button id="website-media-refresh" class="btn" type="button">Refresh</button></div><input id="website-media-search" class="btn" type="search" placeholder="Search photos…" style="width:100%;text-align:left;margin-bottom:8px"><div id="website-media-count" style="font-size:10px;color:var(--muted);margin-bottom:7px">Choose a photo to browse the library.</div><div id="website-media-items" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;max-height:220px;overflow:auto"></div></div></div><details id="website-gallery-manager" style="display:none;margin-top:14px;border:1px solid #d9c3d3;border-radius:9px;padding:11px;background:#fff"><summary style="cursor:pointer;font-size:13px;font-weight:700;color:#70204f">Manage theme galleries</summary><p style="font-size:11px;line-height:1.5;color:#776976">Create a theme, then add several photos from this page’s Media Library.</p><div style="display:flex;gap:6px"><input id="website-gallery-theme-title" class="btn" type="text" maxlength="80" placeholder="Theme name" style="min-width:0;flex:1;text-align:left"><button class="btn dark" id="website-gallery-add-theme" type="button">Add theme</button></div><div id="website-gallery-themes" style="display:grid;gap:9px;margin-top:10px"></div></details><details style="margin-top:12px;border:1px solid var(--line);border-radius:8px;padding:10px"><summary style="cursor:pointer;font-size:12px;font-weight:700">More options (image size and colours)</summary><div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:10px"><label style="font-size:11px">Width (%)<input id="website-image-width" type="number" min="1" max="100" value="100" class="btn" style="width:100%;margin-top:4px"></label><label style="font-size:11px">Height (px)<input id="website-image-height" type="number" min="0" max="3000" value="0" class="btn" style="width:100%;margin-top:4px"></label></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:8px"><label style="font-size:11px">Image fit<select id="website-image-fit" class="btn" style="width:100%;margin-top:4px"><option value="cover">Crop to fill</option><option value="contain">Show whole photo</option><option value="fill">Stretch</option></select></label><label style="font-size:11px">Quick align<select id="website-image-position" class="btn" style="width:100%;margin-top:4px"><option value="center center">Center</option><option value="center top">Top</option><option value="center bottom">Bottom</option><option value="left center">Left</option><option value="right center">Right</option><option value="custom">Custom</option></select></label></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:10px"><label style="font-size:11px">Horizontal<input id="website-image-x" type="range" min="0" max="100" value="50" style="width:100%;margin-top:6px"></label><label style="font-size:11px">Vertical<input id="website-image-y" type="range" min="0" max="100" value="50" style="width:100%;margin-top:6px"></label></div><p style="margin:6px 0 0;font-size:10px;color:var(--muted)">Select the photo, then drag it in the preview to align it.</p></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px"><label style="font-size:11px">Text colour<input id="website-edit-color" type="color" value="#171116" style="display:block;width:100%;height:38px;border:0;background:transparent"></label><label style="font-size:11px">Background colour<input id="website-edit-bg" type="color" value="#fbf6f8" style="display:block;width:100%;height:38px;border:0;background:transparent"></label></div><p style="font-size:10px;line-height:1.4;color:var(--muted)">Set image height to 0 for automatic height.</p></details><button class="btn" id="website-delete-element" type="button" style="width:100%;margin-top:14px;padding:12px;border:1px solid #b4234d;color:#b4234d;background:#fff">Delete selected element</button><p id="website-editor-status" style="font-size:11px;line-height:1.5;color:var(--muted)">Your edits are saved as a draft. They will not appear on the public website until published.</p>';
 $('website-gallery-manager').style.width='100%';$('website-gallery-manager').style.flex='1 0 100%';$('website-preview-controls').insertBefore($('website-gallery-manager'),$('website-workflow-guide'));const galleryPicker=$('website-media-picker');galleryPicker.style.width='100%';galleryPicker.style.flex='1 0 100%';$('website-preview-controls').insertBefore(galleryPicker,$('website-workflow-guide'));
 $('website-close-controls').onclick=()=>{document.body.classList.remove('element-selected');if(selectedWebsiteElement){restoreWebsiteHighlight(selectedWebsiteElement);selectedWebsiteElement=null;}};
 $('website-edit-page').value=$('preview-page').value;
 $('website-edit-page').onchange=async()=>{$('preview-page').value=$('website-edit-page').value;websiteEdits=[];galleryThemes=[];galleryAddTargetTheme=null;await loadWebsiteDraft();loadWebsiteSection();};
 $('website-gallery-add-theme').onclick=()=>{const input=$('website-gallery-theme-title'),title=input.value.trim();if(!title){websiteStatus('Enter a name for this gallery theme.');input.focus();return;}galleryThemes.push({id:'theme-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),title:title.slice(0,80),description:'',images:[]});input.value='';renderGalleryManager();applyGalleryThemesToFrame($('website-preview-frame').contentDocument,galleryThemes);websiteStatus('Theme added. Add photos, then save draft or publish this page.');};
 $('website-choose-media').onclick=()=>{galleryAddTargetTheme=null;const picker=$('website-media-picker');picker.style.display=picker.style.display==='none'?'block':'none';if(picker.style.display==='block')loadWebsiteMediaLibrary();};
 $('website-media-refresh').onclick=loadWebsiteMediaLibrary;
 $('website-media-brand').onchange=loadWebsiteMediaLibrary;
 $('website-media-search').oninput=filterWebsiteMediaLibrary;
 $('website-delete-element').onclick=()=>{const selector=$('website-edit-selector').value.trim();if(!selector||!selectedWebsiteElement){websiteStatus('Select an element in the website preview first.');return;}if(!confirm('Remove this element from the page? The removal will be saved as a draft and will not go live until you publish.'))return;const idx=websiteEdits.findIndex(e=>e.selector===selector);const deletion={selector,deleted:true};if(idx>=0)websiteEdits[idx]=deletion;else websiteEdits.push(deletion);selectedWebsiteElement.remove();selectedWebsiteElement=null;document.body.classList.remove('element-selected');$('website-selection-summary').textContent='Selected element removed from preview.';saveWebsiteDraft().then(()=>websiteStatus('Element removed and draft saved. Publish changes only when you are ready.')).catch(()=>websiteStatus('Element removed from preview, but saving failed. Please try again.'));};
 let activeWebsiteDevice='desktop';
 const deviceWidths={desktop:1200,tablet:768,mobile:390};
 const frame=$('website-preview-frame');
 const syncDevicePreview=()=>{const doc=frame?.contentDocument;if(doc)doc.documentElement.dataset.editorDevice=activeWebsiteDevice;if(frame){frame.style.width=deviceWidths[activeWebsiteDevice]+'px';frame.style.maxWidth='100%';frame.style.marginLeft='auto';frame.style.marginRight='auto';}document.querySelectorAll('[data-editor-device]').forEach(b=>{b.style.background=b.dataset.editorDevice===activeWebsiteDevice?'#b89cff':'#211e29';b.style.color=b.dataset.editorDevice===activeWebsiteDevice?'#17131f':'#f2eff7';});if(selectedWebsiteElement)previewWebsiteFormLive();};
 document.querySelectorAll('[data-editor-device]').forEach(b=>b.addEventListener('click',()=>{activeWebsiteDevice=b.dataset.editorDevice;syncDevicePreview();}));
 ['website-layout-width','website-layout-font-size','website-layout-margin-top','website-layout-margin-bottom'].forEach(id=>$(id).addEventListener('input',()=>previewWebsiteFormLive()));
 window.__websiteEditorDeviceState={get:()=>activeWebsiteDevice,set:device=>{activeWebsiteDevice=device;syncDevicePreview();}};
 ['website-image-width','website-image-height','website-image-fit','website-image-position','website-image-x','website-image-y'].forEach(id=>$(id).addEventListener('input',()=>{if(id==='website-image-x'||id==='website-image-y')$('website-image-position').value='custom';previewWebsiteFormLive();}));
 $('website-image-position').addEventListener('change',()=>{const pos=$('website-image-position').value.split(' ');$('website-image-x').value=websitePositionPercent(pos.join(' '),0);$('website-image-y').value=websitePositionPercent(pos.join(' '),1);previewWebsiteFormLive();});
 ['website-edit-text','website-edit-color','website-edit-bg','website-font-size','website-font-weight','website-font-family','website-text-align'].forEach(id=>$(id).addEventListener('input',()=>previewWebsiteFormLive()));
 if(workView!=='website')showWebsitePreview();
 else loadWebsiteDraft().then(ok=>{if(ok)loadWebsiteSection();});
}
function websiteStatus(message){const el=$('website-editor-status');if(el)el.textContent=message;const flow=$('website-workflow-status');if(flow)flow.textContent=message;}
let websiteMediaAssets=[];
async function loadWebsiteMediaLibrary(){
 const list=$('website-media-items'),count=$('website-media-count');if(!list||!count)return;
 list.innerHTML='<p style="grid-column:1/-1;font-size:11px">Loading your Media Library…</p>';count.textContent='Loading images…';
 try{
  const filter=$('website-media-brand')?.value||'current';
  const key=filter==='current'?(brand==='nira'?'nira-editorial':'pixel-studios'):filter;
  const response=await fetch('/api/media/list'+(key&&key!=='all'?'?brand='+encodeURIComponent(key):''),{credentials:'same-origin',cache:'no-store'});
  const result=await response.json();if(!response.ok)throw new Error(result.error||'Could not load Media Library');
  websiteMediaAssets=result.assets||[];filterWebsiteMediaLibrary();
 }catch(error){list.innerHTML='<p style="grid-column:1/-1;font-size:11px">Could not load images. Please sign in again or refresh.</p>';count.textContent=error.message||'Media Library unavailable';}
}

function renderGalleryManager(){
 const manager=$('website-gallery-manager'),list=$('website-gallery-themes');if(!manager||!list)return;
 const key=pageKeyForPath($('website-edit-page')?.value||$('preview-page').value);
 manager.style.display=isGalleryPageKey(key)?'block':'none';list.replaceChildren();
 if(!isGalleryPageKey(key))return;
 if(!galleryThemes.length){const empty=document.createElement('p');empty.textContent='No themes yet. Add one above to start a gallery.';list.appendChild(empty);return;}
 galleryThemes.forEach(theme=>{
  const card=document.createElement('section'),head=document.createElement('div'),title=document.createElement('strong'),removeTheme=document.createElement('button'),add=document.createElement('button'),photos=document.createElement('div');
  card.style.cssText='border:1px solid var(--line);border-radius:8px;padding:9px';
  head.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px';
  title.textContent=theme.title;removeTheme.type='button';removeTheme.className='btn';removeTheme.textContent='Remove theme';removeTheme.dataset.galleryRemoveTheme=theme.id;head.append(title,removeTheme);
  add.type='button';add.className='btn';add.textContent='Add photos';add.dataset.galleryAddImages=theme.id;add.style.width='100%';
  photos.style.cssText='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-top:8px';
  theme.images.forEach((photo,index)=>{const item=document.createElement('div'),img=document.createElement('img'),remove=document.createElement('button');item.style.position='relative';img.src=photo.url;img.alt=photo.alt||theme.title;img.loading='lazy';img.style.cssText='width:100%;aspect-ratio:1;object-fit:cover;border-radius:5px';remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Remove photo');remove.dataset.galleryRemovePhoto=theme.id+'|'+index;remove.style.cssText='position:absolute;right:3px;top:3px;width:23px;height:23px;border:0;border-radius:50%;background:#20151fee;color:#fff;font-size:17px;cursor:pointer';item.append(img,remove);photos.appendChild(item);});
  if(!theme.images.length){const p=document.createElement('p');p.textContent='No photos added';photos.appendChild(p);}
  card.append(head,add,photos);list.appendChild(card);
 });
 list.querySelectorAll('[data-gallery-remove-theme]').forEach(b=>b.onclick=()=>{galleryThemes=galleryThemes.filter(t=>t.id!==b.dataset.galleryRemoveTheme);renderGalleryManager();applyGalleryThemesToFrame($('website-preview-frame').contentDocument,galleryThemes);});
 list.querySelectorAll('[data-gallery-add-images]').forEach(b=>b.onclick=()=>{galleryAddTargetTheme=b.dataset.galleryAddImages;const key=pageKeyForPath($('website-edit-page')?.value||$('preview-page').value);$('website-media-brand').value=key;$('website-media-picker').style.display='block';loadWebsiteMediaLibrary();});
 list.querySelectorAll('[data-gallery-remove-photo]').forEach(b=>b.onclick=()=>{const [id,index]=b.dataset.galleryRemovePhoto.split('|'),t=galleryThemes.find(x=>x.id===id);if(t){t.images.splice(Number(index),1);renderGalleryManager();applyGalleryThemesToFrame($('website-preview-frame').contentDocument,galleryThemes);}});
}
function renderGalleryThemesInDocument(doc,themes){
 const root=doc&&doc.querySelector('[data-theme-gallery-list]');if(!root)return;root.replaceChildren();
 const valid=(Array.isArray(themes)?themes:[]).filter(t=>t&&typeof t.title==='string'&&Array.isArray(t.images)&&t.images.some(p=>p&&typeof p.url==='string'&&p.url.trim()));
 const empty=root.parentElement.querySelector('[data-theme-gallery-empty]');if(empty)empty.hidden=valid.length>0;
 valid.forEach(theme=>{const section=doc.createElement('article'),heading=doc.createElement('h3'),grid=doc.createElement('div');section.className='theme-gallery-theme';heading.textContent=theme.title;grid.className='theme-gallery-grid';if(typeof theme.description==='string'&&theme.description.trim()){const p=doc.createElement('p');p.className='theme-gallery-description';p.textContent=theme.description;section.append(heading,p);}else section.appendChild(heading);
 theme.images.filter(p=>p&&typeof p.url==='string'&&p.url.trim()).forEach(photo=>{const figure=doc.createElement('figure'),img=doc.createElement('img');img.src=photo.url;img.alt=typeof photo.alt==='string'?photo.alt:theme.title;img.loading='lazy';img.decoding='async';figure.appendChild(img);if(typeof photo.caption==='string'&&photo.caption.trim()){const caption=doc.createElement('figcaption');caption.textContent=photo.caption;figure.appendChild(caption);}grid.appendChild(figure);});section.appendChild(grid);root.appendChild(section);});
}
function applyGalleryThemesToFrame(doc,themes){const key=pageKeyForPath($('website-edit-page')?.value||$('preview-page').value);if(isGalleryPageKey(key))renderGalleryThemesInDocument(doc,themes);}
function normalizeGalleryThemes(value){return Array.isArray(value)?value.filter(t=>t&&typeof t==='object').map((t,i)=>({id:String(t.id||'gallery-theme-'+i+'-'+Date.now()),title:String(t.title||'Untitled theme').trim().slice(0,80),description:typeof t.description==='string'?t.description.slice(0,240):'',images:Array.isArray(t.images)?t.images.filter(p=>p&&typeof p.url==='string'&&p.url.trim()).map(p=>({url:p.url,alt:String(p.alt||t.title||'Gallery image').slice(0,180),caption:String(p.caption||'').slice(0,120)})):[]})):[];}

function filterWebsiteMediaLibrary(){
 const list=$('website-media-items'),count=$('website-media-count');if(!list||!count)return;
 const q=($('website-media-search')?.value||'').trim().toLowerCase();
 const items=websiteMediaAssets.filter(a=>String(a.original_filename||a.object_key||'').toLowerCase().includes(q));
 list.innerHTML='';count.textContent=items.length+' image'+(items.length===1?'':'s')+' available';
 if(!items.length){list.innerHTML='<p style="grid-column:1/-1;font-size:11px">No images found for this filter.</p>';return;}
 items.forEach(asset=>{
  const url='/api/media/file?pathname='+encodeURIComponent(asset.object_key);
  const card=document.createElement('button');card.type='button';card.className='btn';card.style.cssText='min-width:0;padding:4px;border-radius:7px;text-align:left;overflow:hidden';
  const img=document.createElement('img');img.src=url;img.alt=asset.original_filename||'Uploaded image';img.loading='lazy';img.style.cssText='display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:4px;background:#eee';
  const name=document.createElement('span');name.textContent=asset.original_filename||asset.object_key;name.style.cssText='display:block;font-size:9px;line-height:1.3;margin-top:5px;overflow-wrap:anywhere';
  const brandLabel=document.createElement('span');brandLabel.textContent=asset.brand||'Shared';brandLabel.style.cssText='display:block;font-size:9px;color:var(--muted);margin-top:3px';
  card.append(img,name,brandLabel);card.onclick=()=>{if(galleryAddTargetTheme){const theme=galleryThemes.find(item=>item.id===galleryAddTargetTheme);if(!theme){galleryAddTargetTheme=null;websiteStatus('Choose a theme first.');return;}theme.images.push({url,alt:asset.original_filename||theme.title});renderGalleryManager();applyGalleryThemesToFrame($('website-preview-frame').contentDocument,galleryThemes);websiteStatus('Photo added to '+theme.title+'. Select more photos or save your draft.');return;} $('website-edit-image').value=url; $('website-media-picker').style.display='none'; previewWebsiteFormLive(); websiteStatus('Image preview updated. Use Save draft for this page to keep this change.'); };
  list.appendChild(card);
 });
}

async function loadWebsiteDraft(){
 const requestId=++websiteDraftRequest;
 const key=pageKeyForPath($('website-edit-page')?.value||$('preview-page').value);
 websiteDraftLoaded=false;
 try{
  const r=await fetch('/api/admin/pages',{credentials:'same-origin',cache:'no-store'});
  const data=await r.json();if(!r.ok)throw new Error(data.error||'Could not load website draft');
  if(requestId!==websiteDraftRequest)return false;
  const page=(data.pages||data).find?.(p=>p.page_key===key||p.pageKey===key)||null;
  const content=page?.draft_content||page?.draftContent||page?.published_content||page?.publishedContent||{};
  websiteEdits=Array.isArray(content.websiteEdits)?content.websiteEdits.slice():[];
  galleryThemes=isGalleryPageKey(key)?normalizeGalleryThemes(content.galleryThemes):[];
  websiteDraftKey=key;websiteDraftLoaded=true;
  renderGalleryManager();
  websiteStatus('Loaded '+websiteEdits.length+' saved website edit(s) and '+galleryThemes.length+' gallery theme(s).');
  return true;
 }catch(e){
  if(requestId!==websiteDraftRequest)return false;
  console.warn(e);
  websiteStatus('Could not load saved edits. Saving and publishing are paused until this page loads successfully.');
  return false;
 }
}
function restoreWebsiteHighlight(el){if(!el)return;[['outline','editorOldOutline'],['outline-offset','editorOldOutlineOffset'],['box-shadow','editorOldBoxShadow']].forEach(([prop,key])=>{const value=el.dataset[key]||'',priority=el.dataset[key+'Priority']||'';if(value)el.style.setProperty(prop,value,priority);else el.style.removeProperty(prop);});}
function highlightWebsiteElement(el){[['outline','editorOldOutline'],['outline-offset','editorOldOutlineOffset'],['box-shadow','editorOldBoxShadow']].forEach(([prop,key])=>{el.dataset[key]=el.style.getPropertyValue(prop);el.dataset[key+'Priority']=el.style.getPropertyPriority(prop);});el.style.setProperty('outline','3px solid #c21874','important');el.style.setProperty('outline-offset','4px','important');el.style.setProperty('box-shadow','0 0 0 5px rgba(194,24,116,.24)','important');}
function websitePositionPercent(position,axis){
 const parts=String(position||'center center').trim().split(/\s+/);
 const token=parts[axis]||'50%';
 const map={left:0,top:0,center:50,right:100,bottom:100};
 if(Object.prototype.hasOwnProperty.call(map,token))return map[token];
 const value=parseFloat(token);
 return Number.isFinite(value)?Math.max(0,Math.min(100,value)):50;
}
function attachWebsiteImageDrag(doc){
 if(!doc||doc.documentElement.dataset.editorImageDrag==='1')return;
 doc.documentElement.dataset.editorImageDrag='1';
 doc.addEventListener('pointerdown',ev=>{
  const img=ev.target.closest('img');
  if(!img||!selectedWebsiteElement||(selectedWebsiteElement!==img&&!selectedWebsiteElement.contains(img)))return;
  ev.preventDefault();ev.stopPropagation();
  const view=doc.defaultView,startX=ev.clientX,startY=ev.clientY,rect=img.getBoundingClientRect();
  const rawX=Number($('website-image-x').value),rawY=Number($('website-image-y').value);
  const originX=Number.isFinite(rawX)?rawX:50,originY=Number.isFinite(rawY)?rawY:50,pointerId=ev.pointerId;
  let moved=false;
  const onMove=move=>{
   if(move.pointerId!==pointerId)return;
   const dx=move.clientX-startX,dy=move.clientY-startY;
   if(Math.abs(dx)+Math.abs(dy)>2)moved=true;
   if(!moved)return;
   const x=Math.max(0,Math.min(100,Math.round(originX-dx/Math.max(1,rect.width)*100)));
   const y=Math.max(0,Math.min(100,Math.round(originY-dy/Math.max(1,rect.height)*100)));
   img.style.objectPosition=x+'% '+y+'%';$('website-image-x').value=x;$('website-image-y').value=y;$('website-image-position').value='custom';
  };
  const onEnd=end=>{
   if(end.pointerId!==pointerId)return;
   view.removeEventListener('pointermove',onMove,true);view.removeEventListener('pointerup',onEnd,true);view.removeEventListener('pointercancel',onEnd,true);
   img.style.cursor='';
   if(moved){previewWebsiteFormLive();websiteStatus('Image aligned. Save draft to keep this position.');}
  };
  img.style.cursor='grabbing';view.addEventListener('pointermove',onMove,true);view.addEventListener('pointerup',onEnd,true);view.addEventListener('pointercancel',onEnd,true);
 },true);
}
function applyEditToDocument(doc,edit){
 if(!doc||!edit?.selector)return;
 let el;try{el=doc.querySelector(edit.selector)}catch(e){return}
 if(!el)return;
 if(edit.deleted){el.remove();return;}
 if(edit.html!==undefined&&edit.html!==null&&el.matches('h1,h2,h3')){el.innerHTML=edit.html;}else if(edit.text!==undefined&&edit.text!==null&&!el.matches('img,video,source,script,style,input,textarea,select')&&!el.querySelector('img,video,source')){el.textContent=edit.text;}
 if(edit.color)el.style.color=edit.color;
 if(edit.background)el.style.backgroundColor=edit.background;
 if(edit.fontSize)el.style.fontSize=Math.max(8,Math.min(160,Number(edit.fontSize)))+'px';
 if(edit.fontFamily)el.style.fontFamily=edit.fontFamily;
 if(edit.fontWeight)el.style.fontWeight=edit.fontWeight;
 if(edit.textAlign)el.style.textAlign=edit.textAlign;
 if(edit.image){
  let img=null;
  if(el.matches('img')){img=el;img.src=edit.image;}
  else{
   // Broad container edits must not replace a more specific child-image edit.
   if(el.querySelector('img'))return;
   el.style.backgroundImage='url("'+edit.image.replace(/["\\]/g,'')+'")';
   el.style.backgroundSize=edit.imageFit||'cover';
   el.style.backgroundPosition=edit.imagePosition||'center center';
  }
  if(img){
   img.style.maxWidth='100%';
   if(edit.imageWidth)img.style.width=Math.max(1,Math.min(100,Number(edit.imageWidth)))+'%';
   if(edit.imageHeight!==undefined&&edit.imageHeight!==null&&edit.imageHeight!=='')img.style.height=Number(edit.imageHeight)>0?Math.min(3000,Number(edit.imageHeight))+'px':'auto';
   if(edit.imageFit)img.style.objectFit=edit.imageFit;
   if(edit.imagePosition)img.style.objectPosition=edit.imagePosition;
  }
 }
 const device=doc.documentElement.dataset.editorDevice||'desktop';
 const layout=edit.responsive&&edit.responsive[device];
 if(layout){
  if(layout.width!==undefined&&layout.width!=='')el.style.width=Math.max(1,Math.min(100,Number(layout.width)))+'%';
  if(layout.fontSize!==undefined&&layout.fontSize!=='')el.style.fontSize=Math.max(8,Math.min(160,Number(layout.fontSize)))+'px';
  if(layout.marginTop!==undefined&&layout.marginTop!=='')el.style.marginTop=Math.max(-300,Math.min(500,Number(layout.marginTop)))+'px';
  if(layout.marginBottom!==undefined&&layout.marginBottom!=='')el.style.marginBottom=Math.max(-300,Math.min(500,Number(layout.marginBottom)))+'px';
 }
}
function applyWebsiteEditsToFrame(){
 const frame=$('website-preview-frame');try{const doc=frame.contentDocument;if(!doc)return;websiteEdits.forEach(e=>applyEditToDocument(doc,e));attachWebsiteSelection();}catch(e){console.warn(e)}
}
function attachWebsiteSelection(){
 const doc=$('website-preview-frame').contentDocument;if(!doc||doc.documentElement.dataset.editorBound==='1')return;
 doc.documentElement.dataset.editorBound='1';
 attachWebsiteImageDrag(doc);
 const findSelectable=ev=>{
  const path=typeof ev.composedPath==='function'?ev.composedPath():[];
  const raw=path.find(node=>node&&node.nodeType===1)||((ev.target&&ev.target.nodeType===1)?ev.target:ev.target?.parentElement);
  const start=raw&&raw.closest?raw:raw?.parentElement;
  return start?.closest('h1,h2,h3,h4,h5,h6,p,span,a,button,img,section,header,footer,article,figure,div,li,ul,ol,nav,main,aside,picture,video')||null;
 };
 const selectFromPreview=ev=>{
  const el=findSelectable(ev);
  if(!el||el===doc.body||el===doc.documentElement||el.matches('script,style,svg,source'))return;
  ev.preventDefault();ev.stopPropagation();
  if(selectedWebsiteElement)restoreWebsiteHighlight(selectedWebsiteElement);
  selectedWebsiteElement=el;document.body.classList.add('element-selected');highlightWebsiteElement(el);
  // When an image is inside a clickable figure/card, target the actual image node
  // so replacing it edits the image rather than the surrounding container.
  const imageTarget=el.matches('img')?el:null;
  const selector=websiteSelector(imageTarget||el);$('website-edit-selector').value=selector;
  $('website-edit-text').value=(!el.matches('img,video,source,script,style,input,textarea,select')&&!el.querySelector('img,video,source'))?(el.innerText||el.textContent||'').trim():'';
  const textTarget=!el.matches('img,video,source,script,style,input,textarea,select')&&!el.querySelector('img,video,source');
  $('website-typography-controls').style.display=textTarget?'grid':'none';
  const activeDevice=window.__websiteEditorDeviceState?.get?.()||'desktop';
  const savedLayout=(websiteEdits.find(e=>e.selector===selector)?.responsive||{})[activeDevice]||{};
  $('website-layout-width').value=savedLayout.width??'';
  $('website-layout-font-size').value=savedLayout.fontSize??(parseInt(getComputedStyle(el).fontSize)||24);
  $('website-layout-margin-top').value=savedLayout.marginTop??(parseInt(getComputedStyle(el).marginTop)||0);
  $('website-layout-margin-bottom').value=savedLayout.marginBottom??(parseInt(getComputedStyle(el).marginBottom)||0);
  $('website-font-size').value=parseInt(getComputedStyle(el).fontSize)||24;
  $('website-font-weight').value=['300','400','500','600','700'].includes(getComputedStyle(el).fontWeight)?getComputedStyle(el).fontWeight:'';
  const family=getComputedStyle(el).fontFamily||'';$('website-font-family').value=family.includes('Georgia')?'Georgia,serif':family.includes('Arial')?'Arial,sans-serif':'';
  $('website-text-align').value=['left','center','right'].includes(getComputedStyle(el).textAlign)?getComputedStyle(el).textAlign:'';
  const selectedImg=el.matches('img')?el:el.querySelector('img');
  $('website-edit-image').value=selectedImg?.src||'';
  $('website-image-width').value=selectedImg&&selectedImg.style.width?parseFloat(selectedImg.style.width):100;
  $('website-image-height').value=selectedImg&&selectedImg.style.height&&selectedImg.style.height!=='auto'?parseFloat(selectedImg.style.height):0;
  $('website-image-fit').value=selectedImg?.style.objectFit||'cover';
  const imagePosition=selectedImg?(selectedImg.style.objectPosition||getComputedStyle(selectedImg).objectPosition||'center center'):'center center';
  $('website-image-x').value=websitePositionPercent(imagePosition,0);$('website-image-y').value=websitePositionPercent(imagePosition,1);
  $('website-image-position').value=imagePosition;$('website-image-position').value=$('website-image-position').value||'custom';
  const c=getComputedStyle(el).color.match(/\d+/g),bg=getComputedStyle(el).backgroundColor.match(/\d+/g);
  if(c&&c.length>=3)$('website-edit-color').value='#'+c.slice(0,3).map(v=>Number(v).toString(16).padStart(2,'0')).join('');
  if(bg&&bg.length>=3&&Number(bg[3]||1)>0)$('website-edit-bg').value='#'+bg.slice(0,3).map(v=>Number(v).toString(16).padStart(2,'0')).join('');
  websiteInitialColor=$('website-edit-color').value;websiteInitialBg=$('website-edit-bg').value;
  const summary=$('website-selection-summary');if(summary)summary.textContent='Selected: '+(el.matches('img')?'Photo':el.matches('h1,h2,h3,h4,h5,h6')?'Heading':el.matches('button,a')?'Button':'Text or section')+'. Edit below.';websiteStatus('Selected item. Changes appear in the preview immediately.');
 };
 // Pointer selection is more reliable in embedded/mobile browsers; click remains a fallback.
 doc.addEventListener('pointerup',selectFromPreview,true);
 doc.addEventListener('click',selectFromPreview,true);
}
function buildWebsiteFormEdit(selector){
 const edit={selector,text:$('website-edit-text').value,image:$('website-edit-image').value.trim(),imageWidth:$('website-image-width').value,imageHeight:$('website-image-height').value,imageFit:$('website-image-fit').value,imagePosition:$('website-image-x').value+'% '+$('website-image-y').value+'%'};
 const target=selectedWebsiteElement;
 const layout={width:$('website-layout-width')?.value??'',fontSize:$('website-layout-font-size')?.value??'',marginTop:$('website-layout-margin-top')?.value??'',marginBottom:$('website-layout-margin-bottom')?.value??''};
 const device=window.__websiteEditorDeviceState?.get?.()||'desktop';
 const previous=websiteEdits.find(e=>e.selector===selector||e.selector===edit.selector);
 edit.responsive={...(previous?.responsive||{}),[device]:layout};
 if(target&&!target.matches('img,video,source,script,style,input,textarea,select')&&!target.querySelector('img,video,source'))edit.text=$('website-edit-text').value;
 // Keep image replacement scoped to the selected image, never the whole card/section.
 if(target&&!target.matches('img')&&target.querySelector('img')&&edit.image){
  const img=target.querySelector('img');
  edit.selector=websiteSelector(img);
 }
 const isTextTarget=!!target&&!target.matches('img,video,source,script,style,input,textarea,select')&&!target.querySelector('img,video,source');
 if(isTextTarget){
  const fontSize=$('website-font-size')?.value;
  if(fontSize&&Number(fontSize)>0)edit.fontSize=Math.max(8,Math.min(160,Number(fontSize)));
  const fontWeight=$('website-font-weight')?.value;if(fontWeight)edit.fontWeight=fontWeight;
  const fontFamily=$('website-font-family')?.value;if(fontFamily)edit.fontFamily=fontFamily;
  const textAlign=$('website-text-align')?.value;if(textAlign)edit.textAlign=textAlign;
 }
 if($('website-edit-color').value!==websiteInitialColor)edit.color=$('website-edit-color').value;
 if($('website-edit-bg').value!==websiteInitialBg)edit.background=$('website-edit-bg').value;
 return edit;
}
function previewWebsiteFormLive(){
 const selector=$('website-edit-selector')?.value.trim();if(!selector)return;
 const edit=buildWebsiteFormEdit(selector);
 const idx=websiteEdits.findIndex(e=>e.selector===edit.selector);if(idx>=0)websiteEdits[idx]={...websiteEdits[idx],...edit};else websiteEdits.push(edit);
 applyEditToDocument($('website-preview-frame').contentDocument,edit);
 websiteStatus('Preview updated. Click Save draft to keep your changes.');
}
function applyWebsiteForm(){
 const selector=$('website-edit-selector').value.trim();if(!selector){websiteStatus('Tap an element in the website preview first.');return}
 const edit=buildWebsiteFormEdit(selector);
 const idx=websiteEdits.findIndex(e=>e.selector===selector);if(idx>=0)websiteEdits[idx]=edit;else websiteEdits.push(edit);
 applyEditToDocument($('website-preview-frame').contentDocument,edit);
 websiteStatus('Preview updated. Use Save draft for this page to keep the change.');
}
async function publishWebsiteChanges(){
 const key=pageKeyForPath($('website-edit-page')?.value||$('preview-page').value);
 if(!websiteDraftLoaded||websiteDraftKey!==key){websiteStatus('Load this page successfully before publishing.');return;}
 const button=$('website-publish-toolbar');
 if(!confirm('Publish the saved edits for this page to the public website?'))return;
 const editsToSave=JSON.parse(JSON.stringify(websiteEdits));
 const themesToSave=JSON.parse(JSON.stringify(galleryThemes));
 button.disabled=true;button.textContent='Publishing…';
 try{
  const get=await fetch('/api/admin/pages',{credentials:'same-origin',cache:'no-store'});
  const list=await get.json();if(!get.ok)throw new Error(list.error||'Could not load page data');
  const pages=list.pages||list;const page=pages.find?.(p=>p.page_key===key||p.pageKey===key)||{};
  const content=page.draft_content||page.draftContent||page.published_content||page.publishedContent||{};
  content.websiteEdits=editsToSave;
  if(isGalleryPageKey(key))content.galleryThemes=themesToSave;
  const r=await fetch('/api/admin/pages',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({pageKey:key,title:page.title||key,content,action:'publish'})});
  const result=await r.json().catch(()=>({}));if(!r.ok)throw new Error(result.error||'Publish failed');
  websiteStatus('Published successfully. Open the public page in a new tab and refresh to check your changes.');
  toast('Website changes published.');
  loadWebsiteSection();
 }catch(e){console.error(e);websiteStatus('Publish failed: '+e.message);}
 finally{button.disabled=false;button.textContent='Publish changes';}
}
async function saveWebsiteDraft(){
 const key=pageKeyForPath($('website-edit-page')?.value||$('preview-page').value);
 if(!websiteDraftLoaded||websiteDraftKey!==key){websiteStatus('Load this page successfully before saving.');return;}
 const button=$('website-save-draft-toolbar');
 const editsToSave=JSON.parse(JSON.stringify(websiteEdits));
 const themesToSave=JSON.parse(JSON.stringify(galleryThemes));
 button.disabled=true;
 try{
  const get=await fetch('/api/admin/pages',{credentials:'same-origin',cache:'no-store'});
  const list=await get.json();if(!get.ok)throw new Error(list.error||'Could not load page data');
  const pages=list.pages||list;const page=pages.find?.(p=>p.page_key===key||p.pageKey===key)||{};
  const content=page.draft_content||page.draftContent||page.published_content||page.publishedContent||{};
  content.websiteEdits=editsToSave;
  if(isGalleryPageKey(key))content.galleryThemes=themesToSave;
  const r=await fetch('/api/admin/pages',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({pageKey:key,title:page.title||key,content,action:'draft'})});
  const result=await r.json().catch(()=>({}));if(!r.ok)throw new Error(result.error||'Server draft save failed');
  websiteStatus('Draft saved successfully. Your public website has not been published.');toast('Draft saved successfully.');
 }catch(e){console.error(e);websiteStatus('Save failed: '+e.message);}
 finally{button.disabled=false;}
}
function showCanvasEditor(){
 document.body.classList.remove('canvas-preview-mode');$('preview').textContent='Preview';$('preview').setAttribute('aria-pressed','false');
 workView='canvas';
 document.querySelectorAll('[data-workview]').forEach(b=>b.classList.toggle('active',b.dataset.workview===workView));
 $('canvas-wrap').style.display='flex';$('canvas-actions').style.display='flex';$('website-preview-wrap').style.display='none';$('website-preview-controls').style.display='none';$('devicebar').style.display='flex';
 document.querySelector('.status').textContent='CANVAS DESIGN · SAVE A DRAFT TO KEEP CHANGES';$('page-title').textContent=canvasPages[activePage]?.title||'Canvas editor';$('workspace-help').textContent='Design the canvas here. Use More editing tools for layers, type, colour, and layout.';
}
function loadWebsiteSection(){
 const frame=$('website-preview-frame'),page=$('preview-page').value,section=$('preview-section').value;
 // Bind the load handler before changing src. Always fetch and render the saved
 // destination draft only after the new page document is ready.
 frame.onload=async()=>{
  try{
   const doc=frame.contentDocument;
   if(!doc)return;
   doc.querySelectorAll('[data-editor-old-outline]').forEach(restoreWebsiteHighlight);
   websiteEdits.forEach(edit=>applyEditToDocument(doc,edit));
   attachWebsiteSelection();
   const key=pageKeyForPath(page);
   const response=await fetch('/api/admin/pages',{credentials:'same-origin',cache:'no-store'});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||'Could not load destination page draft');
   const record=(data.pages||data).find?.(p=>p.page_key===key||p.pageKey===key);
   const content=record?.draft_content||record?.draftContent||record?.published_content||record?.publishedContent||{};
   // Always clear stale editor-injected canvas nodes, including when the draft
   // contains no canvas sections, so an old blank placeholder cannot survive.
   placeAllCanvasSectionsInPreview(content,key);
   websiteEdits.forEach(edit=>applyEditToDocument(doc,edit));
   if(isGalleryPageKey(key))renderGalleryThemesInDocument(doc,galleryThemes);
   const targets={header:doc.querySelector('header'),hero:doc.querySelector('.hero, .hero-section, main section:first-of-type'),stories:doc.querySelector('#stories, .stories, main section:nth-of-type(2), main'),footer:doc.querySelector('footer')};
   if(section!=='whole'){const target=targets[section];if(target){target.scrollIntoView({block:'start'});target.style.outline='2px solid #a34782';target.style.outlineOffset='-2px';}}
   else frame.contentWindow.scrollTo(0,0);
   doc.documentElement.classList.remove('published-content-loading');
  }catch(e){console.warn('Could not apply website draft to preview',e);websiteStatus('Preview could not render saved canvas: '+e.message);}
 };
 frame.src=page+(page.includes('?')?'&':'?')+'editorPreview=1&section='+encodeURIComponent(section)+'&t='+Date.now();
}
// Workspace switching is registered once, near the end of this file.
$('show-section').addEventListener('click',loadWebsiteSection);
$('website-save-draft-toolbar').addEventListener('click',saveWebsiteDraft);
$('website-publish-toolbar').addEventListener('click',publishWebsiteChanges);
$('preview-page').addEventListener('change',async()=>{const path=$('preview-page').value;if($('website-edit-page'))$('website-edit-page').value=path;websiteEdits=[];galleryThemes=[];galleryAddTargetTheme=null;await loadWebsiteDraft();loadWebsiteSection();});
$('preview-section').addEventListener('change',loadWebsiteSection);



// Export the canvas as an independent, responsive website section. This does not edit the hero.
function exportCanvasSection(){
 const canvas=$('canvas'),rect=canvas.getBoundingClientRect();
 const clone=canvas.cloneNode(true);
 clone.querySelector('#selection-overlay')?.remove();
 clone.classList.remove('mobile','tablet');
 clone.querySelectorAll('.selected').forEach(el=>el.classList.remove('selected'));
 clone.querySelectorAll('[contenteditable="true"]').forEach(el=>el.removeAttribute('contenteditable'));
 clone.removeAttribute('id');
 const originalEls=[...canvas.children],cloneEls=[...clone.children];
 const bounds=originalEls.map(el=>el.getBoundingClientRect()).filter(r=>r.width>1&&r.height>1);
 // Crop only the empty top/bottom of the exported viewport. Element geometry remains
 // in the same pixel coordinate system; only the canvas origin and viewport height change.
 const topContent=bounds.length?Math.min(...bounds.map(r=>r.top-rect.top)):0;
 const bottomContent=bounds.length?Math.max(...bounds.map(r=>r.bottom-rect.top)):rect.height;
 const margin=Math.min(rect.height*.02,Math.max(8,rect.height*.015));
 const cropTop=Math.max(0,topContent-margin);
 const cropBottom=Math.min(rect.height,bottomContent+margin);
 const cropHeight=Math.max(1,cropBottom-cropTop);
 originalEls.forEach((el,i)=>{
  const out=cloneEls[i];if(!out)return;
  const r=el.getBoundingClientRect();
  out.style.position='absolute';
  out.style.left=((r.left-rect.left)/Math.max(1,rect.width)*100)+'%';
  out.style.top=((r.top-rect.top-cropTop)/cropHeight*100)+'%';
  out.style.width=(r.width/Math.max(1,rect.width)*100)+'%';
  out.style.height=(r.height/cropHeight*100)+'%';
  out.style.margin='0';out.style.maxWidth='none';out.style.boxSizing='border-box';
  const cs=getComputedStyle(el);
  ['fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing','textAlign','textTransform','color','backgroundColor','objectFit','objectPosition','padding','borderRadius','zIndex','opacity','filter'].forEach(k=>{if(cs[k]&&cs[k]!=='auto')out.style[k]=cs[k]});
  if(el.matches('img')){out.style.objectFit=cs.objectFit;out.style.objectPosition=cs.objectPosition}
 });
 const bg=canvas.style.background||getComputedStyle(canvas).backgroundColor||'#fbf6f8';
 const ratio=(rect.width/Math.max(1,cropHeight)).toFixed(4);
 const wrapper=document.createElement('div');wrapper.className='published-canvas-section';wrapper.style.cssText='position:relative;width:100%;aspect-ratio:'+ratio+';overflow:hidden;background:'+bg+';isolation:isolate;';
 wrapper.innerHTML=clone.innerHTML;
 return {title:canvasPages[activePage]?.title||'Canvas design',html:wrapper.outerHTML,background:bg,position:$('canvas-section-position').value||'after-hero',insertAfter:$('canvas-insert-after')?.value||'hero',aspectRatio:ratio};
}
function namespaceCanvasSectionIds(root,pageKey,sectionKey){
 const page=String(pageKey||'home').replace(/[^a-z0-9_-]/gi,'-');
 const section=String(sectionKey||'canvas').replace(/[^a-z0-9_-]/gi,'-');
 const pagePrefix='published-canvas-'+page+'-';
 const prefix=pagePrefix+section+'-';
 root.querySelectorAll('[id]').forEach(el=>{
  if(el.id.startsWith(prefix))return;
  const sourceId=el.id.startsWith(pagePrefix)?el.id.slice(pagePrefix.length):el.id;
  el.id=prefix+sourceId;
 });
}
function refreshCanvasInsertTargets(){
 const select=$('canvas-insert-after');if(!select)return;const keep=select.value;select.innerHTML='<option value="hero">Hero section</option>';
 const doc=$('website-preview-frame')?.contentDocument;if(!doc)return;
 doc.querySelectorAll('[data-editor-canvas-section], [data-published-canvas-section], .published-canvas-section').forEach((node,i)=>{
  const title=node.dataset.canvasTitle||node.querySelector('[data-canvas-title]')?.textContent||('Canvas '+(i+1));
  const option=document.createElement('option');option.value=node.dataset.canvasKey||('canvas-'+(i+1));option.textContent=title;select.appendChild(option);
 });
 if([...select.options].some(o=>o.value===keep))select.value=keep;
}
function placeCanvasSectionInPreview(section,pageKey,afterNode=null){
 const doc=$('website-preview-frame').contentDocument;if(!doc||!section)return null;
 const key=section.id||section.canvasId||section.title||'canvas';
 const existing=[...doc.querySelectorAll('[data-editor-canvas-section]')].find(el=>el.dataset.canvasKey===key);
 if(existing)existing.remove();
 const node=doc.createElement('div');node.dataset.editorCanvasSection='1';node.dataset.canvasKey=key;node.dataset.canvasTitle=section.title||'Canvas';node.innerHTML=section.html;namespaceCanvasSectionIds(node,pageKey,key);
 const placement=section.position||'after-hero',anchorKey=section.insertAfter||'hero';
 const insertAfter=(anchor)=>{
  if(afterNode?.parentNode===anchor.parentNode)anchor.parentNode.insertBefore(node,afterNode.nextSibling);
  else anchor.parentNode.insertBefore(node,anchor.nextSibling);
 };
 if(placement==='end'){
  const parent=doc.querySelector('main')||doc.body;
  if(afterNode?.parentNode===parent)parent.insertBefore(node,afterNode.nextSibling);else parent.appendChild(node);
 }else if(placement==='before-hero'){
  const hero=doc.querySelector('.hero, .hero-section, main section:first-of-type');
  if(hero?.parentNode){if(afterNode?.parentNode===hero.parentNode)hero.parentNode.insertBefore(node,afterNode.nextSibling);else hero.parentNode.insertBefore(node,hero);}
  else (doc.querySelector('main')||doc.body).appendChild(node);
 }else if(anchorKey!=='hero'){
  const anchor=[...doc.querySelectorAll('[data-editor-canvas-section], [data-published-canvas-section], .published-canvas-section')].find(el=>el.dataset.canvasKey===anchorKey);
  if(afterNode?.parentNode)afterNode.parentNode.insertBefore(node,afterNode.nextSibling);
  else if(anchor?.parentNode)insertAfter(anchor);
  else (doc.querySelector('main')||doc.body).appendChild(node);
 }else{
  const hero=doc.querySelector('.hero, .hero-section, main section:first-of-type');
  if(afterNode?.parentNode)afterNode.parentNode.insertBefore(node,afterNode.nextSibling);
  else if(hero?.parentNode)hero.parentNode.insertBefore(node,hero.nextSibling);
  else (doc.querySelector('main')||doc.body).appendChild(node);
 }
 refreshCanvasInsertTargets();
 return node;
}
function placeAllCanvasSectionsInPreview(content,pageKey){
 const doc=$('website-preview-frame').contentDocument;if(!doc)return;
 // Replace both published and editor-injected canvas sections so the same canvas
 // cannot appear twice when the website already rendered its published version.
 doc.querySelectorAll('[data-editor-canvas-section], [data-published-canvas-section], .published-canvas-section').forEach(el=>el.remove());
 const sections=Array.isArray(content?.canvasSections)?content.canvasSections:(content?.canvasSection?[content.canvasSection]:[]);
 const hasCanvasContent=section=>{
  if(!section||typeof section.html!=='string'||!section.html.trim())return false;
  const parsed=new DOMParser().parseFromString(section.html,'text/html');
  const root=parsed.body;
  root.querySelectorAll('script,style,template,[hidden],[aria-hidden="true"],[aria-hidden="true"] *').forEach(el=>el.remove());
  const text=(root.textContent||'').replace(/\\s/g,'').trim();
  const media=[...root.querySelectorAll('img,video,iframe,canvas,svg,source')].some(el=>{
   if(el.matches('img,video,source'))return !!(el.getAttribute('src')||el.getAttribute('srcset')||el.querySelector('source[src]'));
   if(el.matches('iframe'))return !!el.getAttribute('src');
   if(el.matches('svg'))return !!el.querySelector('path,rect,circle,polygon,line,text,image');
   return el.matches('canvas')&&Number(el.getAttribute('width')||0)>0&&Number(el.getAttribute('height')||0)>0;
  });
  const background=[...root.querySelectorAll('[style*="background-image"]')].some(el=>{const value=el.style.backgroundImage||'';return value&&value!=='none'&&value.includes('url(');});
  return !!(text||media||background);
 };
 const seen=new Set(),tails=new Map();
 sections.filter(hasCanvasContent).forEach((section,i)=>{
  const html=section.html.trim();
  if(seen.has(html))return;
  seen.add(html);
  const placement=section.position||'after-hero';
  const group=placement==='end'?'end':placement==='before-hero'?'before-hero':'after:'+(section.insertAfter||'hero');
  const node=placeCanvasSectionInPreview({...section,id:section.id||section.canvasId||section.title||('canvas-'+(i+1))},pageKey,tails.get(group)||null);
  if(node)tails.set(group,node);
 });
 refreshCanvasInsertTargets();
}
document.querySelectorAll('[data-add-canvas-target]').forEach(button=>button.addEventListener('click',async()=>{
 const key=button.dataset.addCanvasTarget;
 const pageLabel=key==='home'?'Main homepage':key==='pixel-studios'?'Pixel Studios':'Nira Editorial';
 const originalText=button.textContent;
 document.querySelectorAll('[data-add-canvas-target]').forEach(b=>{b.disabled=true});
 button.textContent='Adding…';
 try{
  const response=await fetch('/api/admin/pages',{credentials:'same-origin',cache:'no-store'});
  const data=await response.json();if(!response.ok)throw new Error(data.error||'Could not load saved pages');
  const pages=data.pages||data;const page=pages.find(p=>p.page_key===key||p.pageKey===key);
  if(!page)throw new Error('Could not find the destination page '+pageLabel);
  const content=page.draft_content||page.draftContent||page.published_content||page.publishedContent||{};
  saveActivePage();
  canvasPages=canvasPages.map((item,index)=>({...item,id:String(item.id||'canvas-'+key+'-'+(index+1))}));
  const currentCanvas={id:canvasPages[activePage]?.id||'canvas-'+key+'-'+(activePage+1),html:$('canvas').innerHTML,bg:$('canvas').style.background||getComputedStyle($('canvas')).backgroundColor,title:$('page-title').textContent||'Canvas'};
  const destinationCanvases=(Array.isArray(content.canvasPages)?content.canvasPages.slice():[]).map((item,index)=>({...item,id:String(item.id||'canvas-'+key+'-'+(index+1))}));
  let destinationIndex=destinationCanvases.findIndex(item=>item&&item.title===currentCanvas.title&&item.html===currentCanvas.html);
  if(destinationIndex<0){destinationCanvases.push(currentCanvas);destinationIndex=destinationCanvases.length-1;}
  const section=exportCanvasSection();
  section.id='canvas-'+Date.now();
  section.canvasId=currentCanvas.id;
  section.position=$('canvas-section-position').value||'after-hero';
  section.insertAfter=$('canvas-insert-after')?.value||'hero';
  content.canvasPages=destinationCanvases;content.activePage=destinationIndex;
  content.canvasHtml=currentCanvas.html;content.canvasBackground=currentCanvas.bg;
  const sections=Array.isArray(content.canvasSections)?content.canvasSections.slice():(content.canvasSection?[content.canvasSection]:[]);
  sections.push(section);content.canvasSections=sections;content.canvasSection=section;
  const saved=await fetch('/api/admin/pages',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({pageKey:key,title:page.title||pageLabel,content,action:'draft'})});
  const result=await saved.json().catch(()=>({}));if(!saved.ok)throw new Error(result.error||'Could not save canvas section');
  // Switch to the exact destination and wait for its iframe to load before inserting the saved section.
  const destinationPath=key==='home'?'/':key==='pixel-studios'?'/pixel-studios/':'/nira-editorial/';
  $('preview-page').value=destinationPath;if($('website-edit-page'))$('website-edit-page').value=destinationPath;
  websiteEdits=[];galleryThemes=[];galleryAddTargetTheme=null;
  await loadWebsiteDraft();
  const frame=$('website-preview-frame');
  const frameLoaded=new Promise(resolve=>frame.addEventListener('load',resolve,{once:true}));
  showWebsitePreview();
  await frameLoaded;
  // Re-read persisted content, so the preview uses the saved destination page's draft rather than stale in-memory data.
  const verify=await fetch('/api/admin/pages',{credentials:'same-origin',cache:'no-store'});
  const verifyData=await verify.json();if(!verify.ok)throw new Error(verifyData.error||'Canvas saved, but the destination preview could not refresh');
  const verifiedPage=(verifyData.pages||verifyData).find(p=>p.page_key===key||p.pageKey===key);
  const verifiedContent=verifiedPage?.draft_content||verifiedPage?.draftContent||verifiedPage?.published_content||verifiedPage?.publishedContent||{};
  if(!(verifiedContent.canvasSections?.length||verifiedContent.canvasSection))throw new Error('The canvas was saved, but no canvas section was returned for '+pageLabel+'.');
  placeAllCanvasSectionsInPreview(verifiedContent,key);
  websiteStatus('Canvas saved to '+pageLabel+' draft and displayed in its preview. Publish separately when ready.');
  toast('Canvas added to '+pageLabel+' and shown in preview.');
 }catch(error){console.error(error);websiteStatus('Could not add canvas to '+pageLabel+': '+error.message);toast('Canvas/preview issue: '+error.message);}
 finally{document.querySelectorAll('[data-add-canvas-target]').forEach(b=>b.disabled=false);button.textContent=originalText;}
}));
async function moveCanvasSection(direction){
 try{
  const selectedPath=$('preview-page')?.value||'/',key=pageKeyForPath(selectedPath);
  const response=await fetch('/api/admin/pages',{credentials:'same-origin',cache:'no-store'}),data=await response.json();if(!response.ok)throw new Error(data.error||'Could not load page');
  const page=(data.pages||data).find(p=>p.page_key===key||p.pageKey===key)||{},content=page.draft_content||page.draftContent||page.published_content||page.publishedContent||{};
  const sections=Array.isArray(content.canvasSections)?content.canvasSections.slice():(content.canvasSection?[content.canvasSection]:[]);
  if(!sections.length){websiteStatus('Add the canvas as a section first.');return}
  const chosen=$('canvas-insert-after')?.value||'';
  let index=sections.findIndex((item,i)=>(item.id||item.canvasId||item.title||('canvas-'+(i+1)))===chosen);
  if(index<0)index=sections.length-1;
  // Update the selected section in the canonical array, not only the legacy singular alias.
  sections[index]={...sections[index],position:direction};
  content.canvasSections=sections;
  content.canvasSection=sections[index];
  const saved=await fetch('/api/admin/pages',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({pageKey:key,title:page.title||key,content,action:'draft'})});
  const result=await saved.json().catch(()=>({}));if(!saved.ok)throw new Error(result.error||'Could not reorder canvas');
  $('canvas-section-position').value=direction;placeAllCanvasSectionsInPreview(content,key);
  websiteStatus('Selected canvas section moved '+(direction==='before'?'before':'after')+' the hero on '+(key==='home'?'Main home':key==='pixel-studios'?'Pixel Studios':'Nira Editorial')+'. Draft saved.');
 }catch(error){websiteStatus('Could not move section: '+error.message)}
}
$('canvas-section-up').addEventListener('click',()=>moveCanvasSection('before'));
$('canvas-section-down').addEventListener('click',()=>moveCanvasSection('after'));
$('canvas-section-remove').addEventListener('click',async()=>{
 const path=$('preview-page')?.value||'/',key=pageKeyForPath(path),label=key==='home'?'Main homepage':key==='pixel-studios'?'Pixel Studios':'Nira Editorial';
 const select=$('canvas-insert-after');const chosen=select?.value||'';
 if(!confirm('Remove the selected canvas section from '+label+'? This will not delete its original canvas in Canvas Studio.'))return;
 try{
  const r=await fetch('/api/admin/pages',{credentials:'same-origin',cache:'no-store'}),data=await r.json();if(!r.ok)throw new Error(data.error||'Could not load page');
  const page=(data.pages||data).find(p=>p.page_key===key||p.pageKey===key);if(!page)throw new Error('Page not found');
  const content=page.draft_content||page.draftContent||page.published_content||page.publishedContent||{};
  let sections=Array.isArray(content.canvasSections)?content.canvasSections.slice():(content.canvasSection?[content.canvasSection]:[]);
  if(!sections.length)throw new Error('This page has no canvas sections to remove.');
  const currentCanvas=canvasPages[activePage];
  let index=currentCanvas?.id?sections.findIndex(item=>item&&String(item.canvasId||'')===String(currentCanvas.id)):-1;
  if(index<0&&chosen&&chosen!=='hero')index=sections.findIndex((item,i)=>(item.id||item.canvasId||item.title||('canvas-'+(i+1)))===chosen);
  if(index<0&&sections.length===1)index=0;
  if(index<0)throw new Error('Choose the canvas section to remove using Place after, or open its canvas in Canvas Studio first.');
  sections.splice(index,1);content.canvasSections=sections;
  if(sections.length)content.canvasSection=sections[sections.length-1];else delete content.canvasSection;
  const saved=await fetch('/api/admin/pages',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({pageKey:key,title:page.title||label,content,action:'draft'})});
  const result=await saved.json().catch(()=>({}));if(!saved.ok)throw new Error(result.error||'Could not remove canvas section');
  const doc=$('website-preview-frame').contentDocument;if(doc)placeAllCanvasSectionsInPreview(content,key);
  websiteStatus('Selected canvas section removed from '+label+' draft. Original canvas is kept.');toast('Canvas section removed from page draft.');
 }catch(e){websiteStatus('Could not remove canvas section: '+e.message);toast('Remove failed: '+e.message);}
});
// Simplified editor workflow: website first, advanced controls on demand.
$('more-tools').addEventListener('click',()=>{const tools=$('advanced-tools');const open=tools.style.display==='none';tools.style.display=open?'block':'none';$('more-tools').textContent=open?'Hide editing tools −':'More editing tools +';});
// One explicit workspace switch handler prevents duplicate actions and stale views.
document.querySelectorAll('[data-workview]').forEach(b=>b.addEventListener('click',async()=>{
 const isWebsite=b.dataset.workview==='website';
 document.body.classList.toggle('website-mode',isWebsite);
 if(isWebsite){
  showWebsitePreview();
 }else{
  showCanvasEditor();
  await loadCanvasDraft();
 }
}));
openPanel('websitecontent');
// Start in the Website Editor because the sidebar and page selector are the site-management entry point.
// Canvas data is loaded only when Canvas Studio is explicitly opened.
showWebsitePreview();
$('preview-page').addEventListener('change',()=>{if(workView==='canvas')loadCanvasDraft();});
