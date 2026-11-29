const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),nodes=new Map();
function el(id){if(!nodes.has(id)){const classes=new Set();nodes.set(id,{value:({sealGroup:'2',sealMotion:'static',sealInstallation:'piston'})[id]||'',dataset:{},options:[{},{}],checked:false,innerHTML:'',textContent:'',hidden:false,classList:{toggle(c,on){on?classes.add(c):classes.delete(c)}},addEventListener(e,fn){this['on'+e]=fn},focus(){}})}return nodes.get(id)}
const c=vm.createContext({document:{getElementById:el},scrollTo(){}});vm.runInContext(['seals-data','seals'].map(n=>fs.readFileSync(path.join(root,'js',n+'.js'),'utf8')).join('\n'),c);
const run=s=>vm.runInContext(s,c),get=s=>JSON.parse(JSON.stringify(run(s))),ring=code=>get(`SEAL_RINGS.find(r=>r.code==='${code}')`);
assert.equal(run('SEAL_RINGS.length'),150);assert.equal(run('new Set(SEAL_RINGS.map(r=>r.code)).size'),150);
assert.deepEqual(get("sealRange(SEAL_RINGS[0],1)"),{d1:[2.5999999999999996,2.8],d2:[1.3299999999999998,1.47]});
assert.deepEqual(get("sealRange(SEAL_RINGS.find(r=>r.code==='010-014-25'),2).d2"),[2.4,2.6]);
assert.deepEqual(ring('038-042-30').radial.dynamic,[37,43,3.7]);assert.deepEqual(ring('038-042-30').radial.static,[37.3,42.7,4]);
assert.deepEqual(ring('090-102-75').radial.dynamic,[89,103,8.2]);assert.deepEqual(ring('090-102-75').radial.static,[90,102,9]);
assert.deepEqual(ring('010-014-25').radial.static,[10.3,13.7,3.6]);assert.equal(ring('010-014-25').d1,9.7);assert.equal(ring('019-023-25').radial.runout,.06);
assert.equal(ring('003-006-19').face.d4,2);assert.equal(ring('004-007-19').face.d4,2);assert.equal(ring('010-014-25').face.depth,1.85);
assert.equal(run("sealGroove(SEAL_RINGS[0],'piston','dynamic')"),null);assert.equal(run("sealGroove(SEAL_RINGS[0],'face','dynamic')"),null);
assert.equal(run("sealFilter({section:'7.5',legacy:false}).length"),0);assert.equal(run("sealFilter({section:'7.5',legacy:true}).length"),17);
assert.equal(run("sealFilter({d:10,D:14}).length"),1);assert.equal(run("sealFilter({q:'010–014–25'}).length"),1);
for(const r of get('SEAL_RINGS')){
 for(const p of [r.ringPage,r.radial.page,r.face.page])assert.ok(fs.existsSync(path.join(root,'assets/seals',`source-${p}.png`)));
 assert.ok(r.d1+r.d1Lower>0);assert.ok(r.face.D2>r.face.d4);assert.ok(r.face.depth<r.d2);
 for(const motion of ['static','dynamic'])if(r.radial[motion]){const[a,b,w]=r.radial[motion];assert.ok(a<r.D&&b>r.d&&w>0);}
}
for(const [f,m]of Object.entries(get('SEAL_FIGURES'))){for(const n of [`figure-${f}`,`source-${m.page}`])assert.ok(fs.existsSync(path.join(root,'assets/seals',n+'.png')),n)}
run('renderSeals()');assert.equal(el('sealGroup').options[0].disabled,false);assert.match(el('sealCount').textContent,/133/);
el('sealSearch').value='010-014-25';el('sealSearch').oninput();assert.equal((el('sealList').innerHTML.match(/data-seal-code=/g)||[]).length,1);
el('sealList').onclick({target:{closest:()=>({dataset:{sealCode:'010-014-25'}})}});assert.match(el('sealGrooveResult').innerHTML,/10,3 h9/);assert.equal(el('sealGroup').options[0].disabled,true);
el('sealMotion').value='dynamic';el('sealMotion').onchange();el('sealGroup').value='1';el('sealGroup').onchange();assert.match(el('sealGrooveResult').innerHTML,/10 h9/);
el('sealInstallation').value='face';el('sealInstallation').onchange();assert.equal(el('sealGroup').value,'2');assert.equal(el('sealMotion').value,'static');assert.equal(el('sealMotion').options[1].disabled,true);assert.match(el('sealGrooveResult').innerHTML,/1,85…1,95/);
el('sealRingTab').onclick();assert.equal(el('sealSearch').value,'010-014-25');assert.equal(el('sealGroup').options[0].disabled,false);
el('sealReset').onclick();assert.equal(el('sealSearch').value,'');assert.match(el('sealCount').textContent,/133/);
el('sealSection').value='7.5';el('sealSection').oninput();assert.match(el('sealCount').textContent,/Включите/);el('sealLegacy').checked=true;el('sealLegacy').oninput();assert.match(el('sealCount').textContent,/17/);
console.log('PASS: 150 source-linked ring sizes, tolerances, special groove rows, all original assets, filters, tabs, installation constraints and preserved selection.');
