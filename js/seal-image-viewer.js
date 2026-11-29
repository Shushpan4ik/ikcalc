// Shared, in-page viewer for original seal figures. No duplicate image assets.
(()=>{
 const dialog=document.getElementById('sealImageViewer'),image=document.getElementById('sealViewerImage'),stage=document.getElementById('sealViewerStage'),zoom=document.getElementById('sealViewerZoom'),caption=document.getElementById('sealViewerCaption');
 let trigger=null,previousOverflow='',scale=1;
 function render(){
  if(!dialog.open||!image.naturalWidth)return;
  const fit=Math.min((stage.clientWidth-24)/image.naturalWidth,(stage.clientHeight-24)/image.naturalHeight,1);
  image.style.width=Math.max(1,image.naturalWidth*fit*scale)+'px';
  zoom.value=String(Math.round(scale*100));document.getElementById('sealViewerPercent').textContent=zoom.value+'%';
 }
 function setZoom(value){scale=Math.max(1,Math.min(4,value));render()}
 document.getElementById('seals').addEventListener('click',event=>{
  const button=event.target.closest('[data-seal-image]');if(!button)return;
  event.preventDefault();trigger=button;scale=1;caption.textContent=button.dataset.sealCaption||'Оригинальный рисунок';image.alt=caption.textContent;
  previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
  dialog.showModal();image.src=button.dataset.sealImage;render();stage.scrollTo(0,0);
 });
 image.addEventListener('load',render);window.addEventListener('resize',render);
 document.getElementById('sealViewerClose').onclick=()=>dialog.close();
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;trigger?.focus();});
 zoom.addEventListener('input',()=>setZoom(Number(zoom.value)/100));
 document.getElementById('sealViewerMinus').onclick=()=>setZoom(scale-.5);
 document.getElementById('sealViewerPlus').onclick=()=>setZoom(scale+.5);
 document.getElementById('sealViewerReset').onclick=()=>{setZoom(1);stage.scrollTo(0,0)};
 image.addEventListener('dblclick',()=>setZoom(scale===1?2:1));
})();
