// Shared original images; pointer gestures stay inside the modal canvas.
(()=>{
 const dialog=document.getElementById('sealImageViewer'),image=document.getElementById('sealViewerImage'),stage=document.getElementById('sealViewerStage'),caption=document.getElementById('sealViewerCaption');
 let trigger=null,previousOverflow='',scale=1,x=0,y=0;
 const pointers=new Map();
 function dimensions(){const fit=Math.min(Math.max(1,stage.clientWidth-24)/image.naturalWidth,Math.max(1,stage.clientHeight-24)/image.naturalHeight,1);return {width:image.naturalWidth*fit,height:image.naturalHeight*fit}}
 function render(){
  if(!dialog.open||!image.naturalWidth)return;
  const d=dimensions(),limitX=Math.max(0,(d.width*scale-stage.clientWidth)/2+12),limitY=Math.max(0,(d.height*scale-stage.clientHeight)/2+12);
  x=Math.max(-limitX,Math.min(limitX,x));y=Math.max(-limitY,Math.min(limitY,y));
  image.style.width=d.width+'px';image.style.transform=`translate(calc(-50% + ${x}px),calc(-50% + ${y}px)) scale(${scale})`;
  document.getElementById('sealViewerPercent').textContent=Math.round(scale*100)+'%';stage.classList.toggle('isZoomed',scale>1);stage.classList.toggle('isDragging',pointers.size>0);
 }
 function local(point){const r=stage.getBoundingClientRect();return {x:point.x-r.left-stage.clientWidth/2,y:point.y-r.top-stage.clientHeight/2}}
 function setZoom(value,anchor={x:0,y:0}){const next=Math.max(1,Math.min(8,value)),ratio=next/scale;x=anchor.x-(anchor.x-x)*ratio;y=anchor.y-(anchor.y-y)*ratio;scale=next;render()}
 function reset(){pointers.clear();scale=1;x=y=0;render()}
 function pair(){const [a,b]=[...pointers.values()];return {center:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},distance:Math.hypot(a.x-b.x,a.y-b.y)}}
 document.getElementById('seals').addEventListener('click',event=>{
  const button=event.target.closest('[data-seal-image]');if(!button)return;
  event.preventDefault();trigger=button;caption.textContent=button.dataset.sealCaption||'Оригинальный рисунок';image.alt=caption.textContent;
  previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';dialog.showModal();image.src=button.dataset.sealImage;reset();
 });
 image.addEventListener('load',reset);window.addEventListener('resize',()=>{pointers.clear();render()});image.addEventListener('dragstart',event=>event.preventDefault());
 stage.addEventListener('pointerdown',event=>{
  if(event.pointerType==='mouse'&&event.button!==0)return;
  event.preventDefault();pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});stage.setPointerCapture(event.pointerId);render();
 });
 stage.addEventListener('pointermove',event=>{
  if(!pointers.has(event.pointerId))return;event.preventDefault();
  const old=pointers.get(event.pointerId),before=pointers.size===2?pair():null;
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(before){const after=pair();if(before.distance>0){setZoom(scale*after.distance/before.distance,local(before.center));x+=after.center.x-before.center.x;y+=after.center.y-before.center.y;}}
  else if(pointers.size===1){x+=event.clientX-old.x;y+=event.clientY-old.y;}
  render();
 });
 const release=event=>{pointers.delete(event.pointerId);render()};
 ['pointerup','pointercancel','lostpointercapture'].forEach(name=>stage.addEventListener(name,release));
 stage.addEventListener('wheel',event=>{if(!event.ctrlKey)return;event.preventDefault();const unit=event.deltaMode===1?16:event.deltaMode===2?stage.clientHeight:1;setZoom(scale*Math.exp(-event.deltaY*unit*.002),local({x:event.clientX,y:event.clientY}));},{passive:false});
 document.getElementById('sealViewerClose').onclick=()=>dialog.close();dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{pointers.clear();document.body.style.overflow=previousOverflow;trigger?.focus();});
 document.getElementById('sealViewerMinus').onclick=()=>setZoom(scale/1.5);document.getElementById('sealViewerPlus').onclick=()=>setZoom(scale*1.5);
 document.getElementById('sealViewerReset').onclick=reset;
 image.addEventListener('dblclick',event=>setZoom(scale===1?2:1,local({x:event.clientX,y:event.clientY})));
})();
