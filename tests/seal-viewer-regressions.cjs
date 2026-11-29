const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const nodes=new Map();function el(id){if(!nodes.has(id))nodes.set(id,{style:{},dataset:{},handlers:{},clientWidth:400,clientHeight:400,naturalWidth:800,naturalHeight:400,open:false,textContent:'',classList:{toggle(){}},addEventListener(name,fn){this.handlers[name]=fn},getBoundingClientRect(){return {left:0,top:0}},setPointerCapture(){},showModal(){this.open=true},close(){this.open=false;this.handlers.close?.()},focus(){this.focused=true}});return nodes.get(id)}
const body={style:{overflow:'auto'}};vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../js/seal-image-viewer.js'),'utf8'),{document:{getElementById:el,body},window:{addEventListener(){}}});
const stage=el('sealViewerStage'),image=el('sealViewerImage'),dialog=el('sealImageViewer');const trigger={dataset:{sealImage:'figure.png',sealCaption:'Original'},focus(){this.focused=true}};
const evt=(id,x,y,extra={})=>({pointerId:id,clientX:x,clientY:y,pointerType:'touch',button:0,preventDefault(){this.prevented=true},...extra});
const fire=(name,e)=>stage.handlers[name](e);const scale=()=>parseFloat(el('sealViewerPercent').textContent);
el('seals').handlers.click({target:{closest:()=>trigger},preventDefault(){}});assert.equal(dialog.open,true);assert.equal(scale(),100);
let wheel=evt(0,200,200,{ctrlKey:false,deltaY:-350,deltaMode:0});fire('wheel',wheel);assert.equal(scale(),100);assert.equal(wheel.prevented,undefined);
wheel=evt(0,200,200,{ctrlKey:true,deltaY:-350,deltaMode:0});fire('wheel',wheel);assert.ok(scale()>200);assert.equal(wheel.prevented,true);
fire('pointerdown',evt(1,200,200,{pointerType:'mouse'}));fire('pointermove',evt(1,240,200,{pointerType:'mouse'}));assert.match(image.style.transform,/40px/);fire('pointerup',evt(1,240,200));
el('sealViewerReset').onclick();assert.equal(scale(),100);
fire('pointerdown',evt(1,100,200));fire('pointerdown',evt(2,300,200));fire('pointermove',evt(1,0,200));assert.equal(scale(),150);fire('pointermove',evt(2,400,200));assert.equal(scale(),200);
fire('pointerup',evt(2,400,200));let before=image.style.transform;fire('pointermove',evt(1,30,200));assert.notEqual(image.style.transform,before);fire('pointercancel',evt(1,30,200));before=image.style.transform;fire('pointermove',evt(1,90,200));assert.equal(image.style.transform,before);
fire('wheel',evt(0,200,200,{ctrlKey:true,deltaY:-1e6,deltaMode:0}));assert.equal(scale(),800);fire('wheel',evt(0,200,200,{ctrlKey:true,deltaY:1e6,deltaMode:0}));assert.equal(scale(),100);
el('sealViewerClose').onclick();assert.equal(dialog.open,false);assert.equal(body.style.overflow,'auto');assert.equal(trigger.focused,true);
console.log('PASS: Ctrl-wheel only, zoom limits, mouse drag, pinch zoom, pinch-to-pan transition, cancellation, reset and focus/scroll restoration.');
