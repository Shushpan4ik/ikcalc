const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),c=vm.createContext({});
vm.runInContext(['seals-data','seals-tolerances'].map(n=>fs.readFileSync(path.join(root,'js',n+'.js'),'utf8')).join('\n'),c);
const get=s=>JSON.parse(JSON.stringify(vm.runInContext(s,c)));
// Independently transcribed limits (millimetres) from ГОСТ 25347-2013, tables 6 and 22.
const expected=[[3,.025,.060,.14],[6,.030,.075,.18],[10,.036,.090,.22],[18,.043,.110,.27],[30,.052,.130,.33],[50,.062,.160,.39],[80,.074,.190,.46],[120,.087,.220,.54],[180,.100,.250,.63],[250,.115,.290,.72],[315,.130,.320,.81],[400,.140,.360,.89],[500,.155,.400,.97],[630,.175,.440,1.1]];
for(let i=0;i<expected.length;i++)for(const[grade,col]of[[9,1],[11,2],[13,3]])for(const letter of ['H','h']){
 const [upper]=expected[i],f=letter+grade,t=get(`sealTolerance(${upper},'${f}')`);
 assert.equal(t.lower,letter==='h'?-expected[i][col]:0);assert.equal(t.upper,letter==='H'?expected[i][col]:0);
 if(i<expected.length-1){const next=get(`sealTolerance(${upper+.0001},'${f}')`);assert.equal(letter==='H'?next.upper:-next.lower,expected[i+1][col]);}
}
for(const n of ['null','undefined','NaN','Infinity','0','-1','630.001',"'10'"])assert.equal(vm.runInContext(`sealTolerance(${n},'h9')`,c),null);
assert.equal(vm.runInContext("sealTolerance(10,'f10')",c),null);
assert.deepEqual(get("sealTolerance(10.3,'h9')"),{nominal:10.3,field:'h9',lower:-.043,upper:0,min:10.257,max:10.3,table:22});
assert.equal(get("sealTolerance(3.6,'H13')").max,3.78);assert.equal(get("sealTolerance(8,'h13')").min,7.78);
assert.equal(get("sealTolerance(501.4,'h9')").min,501.225);assert.equal(get("sealTolerance(510,'H11')").max,510.44);
for(const r of get('SEAL_RINGS')){
 for(const g of [r.radial.static,r.radial.dynamic].filter(Boolean))for(const [i,f]of [[0,'h9'],[1,'H9'],[2,'H13']]){
  const t=get(`sealTolerance(${g[i]},'${f}')`);if(g[i]==null)assert.equal(t,null);else{assert.ok(t&&t.min<=g[i]&&t.max>=g[i],r.code);assert.ok(t.min>0)}
 }
 if(r.face)for(const[k,f]of [['d4','h13'],['D2','H11']]){const t=get(`sealTolerance(${r.face[k]},'${f}')`);if(r.face[k]==null)assert.equal(t,null);else assert.ok(t&&t.min<=r.face[k]&&t.max>=r.face[k],r.code)}
}
const ui=fs.readFileSync(path.join(root,'js/seals.js'),'utf8');assert.ok(ui.includes('56937.pdf#page=20')&&ui.includes('56937.pdf#page=39'));
console.log('PASS: H/h signs, unit conversion, all inclusive interval boundaries and every groove dimension in all 560 ring records.');
