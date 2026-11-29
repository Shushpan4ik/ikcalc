const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),nodes=new Map();
function el(id){if(!nodes.has(id)){const classes=new Set();nodes.set(id,{value:({sealGroup:'2',sealMotion:'static',sealInstallation:'piston'})[id]||'',dataset:{},options:[{},{}],checked:id==='sealLegacy',innerHTML:'',textContent:'',hidden:false,classList:{toggle(c,on){on?classes.add(c):classes.delete(c)}},addEventListener(e,fn){this['on'+e]=fn},focus(){}})}return nodes.get(id)}
const c=vm.createContext({document:{getElementById:el},scrollTo(){}});vm.runInContext(['seals-data','seals-tolerances','seals-fits','seals-backup','seals'].map(n=>fs.readFileSync(path.join(root,'js',n+'.js'),'utf8')).join('\n'),c);
const run=s=>vm.runInContext(s,c),get=s=>JSON.parse(JSON.stringify(run(s))),ring=code=>get(`SEAL_RINGS.find(r=>r.code==='${code}')`);
assert.equal(run('SEAL_RINGS.length'),560);assert.equal(run('new Set(SEAL_RINGS.map(r=>r.code)).size'),560);
assert.deepEqual(get("sealRange(SEAL_RINGS[0],1)"),{d1:[2.5999999999999996,2.8],d2:[1.3299999999999998,1.47]});
assert.deepEqual(get("sealRange(SEAL_RINGS.find(r=>r.code==='010-014-25'),2).d2"),[2.4,2.6]);
assert.deepEqual(ring('038-042-30').radial.dynamic,[37,43,3.7]);assert.deepEqual(ring('038-042-30').radial.static,[37.3,42.7,4]);
assert.deepEqual(ring('090-102-75').radial.dynamic,[89,103,8.2]);assert.deepEqual(ring('090-102-75').radial.static,[90,102,9]);
assert.deepEqual(ring('010-014-25').radial.static,[10.3,13.7,3.6]);assert.equal(ring('010-014-25').d1,9.7);assert.equal(ring('019-023-25').radial.runout,.06);
assert.equal(ring('003-006-19').face.d4,2);assert.equal(ring('004-007-19').face.d4,2);assert.equal(ring('010-014-25').face.depth,1.85);
assert.equal(run("sealGroove(SEAL_RINGS[0],'piston','dynamic')"),null);assert.equal(run("sealGroove(SEAL_RINGS[0],'face','dynamic')"),null);
assert.equal(run("sealFilter({section:'7.5',legacy:false}).length"),0);assert.equal(run("sealFilter({section:'7.5',legacy:true}).length"),19);
assert.equal(run("sealFilter({d:10,D:14}).length"),1);assert.equal(run("sealFilter({q:'010–014–25'}).length"),1);
for(const r of get('SEAL_RINGS')){
 for(const p of [r.ringPage,r.radial.page,r.face?.page,...r.issues.map(i=>i.page)].filter(Boolean))assert.ok(fs.existsSync(path.join(root,'assets/seals',`source-${p}.png`)));
 if(r.d1!=null)assert.ok(r.d1+r.d1Lower>0);if(r.face){if(r.face.D2!=null)assert.ok(r.face.D2>r.face.d4);assert.ok(r.face.depth<r.d2)}else assert.ok(r.faceAbsent||r.issues.some(i=>i.field==='face.code'));
 if(r.d1==null)assert.ok(r.issues.some(i=>i.field==='d1'));
 for(const motion of ['static','dynamic'])if(r.radial[motion]){const[a,b,w]=r.radial[motion];if(a!=null)assert.ok(a<r.D);if(b!=null)assert.ok(b>r.d);if(w!=null)assert.ok(w>0);}
}
for(const [f,m]of Object.entries(get('SEAL_FIGURES'))){for(const n of [`figure-${f}`,`source-${m.page}`])assert.ok(fs.existsSync(path.join(root,'assets/seals',n+'.png')),n)}
run('renderSeals()');assert.equal(el('sealGroup').options[0].disabled,false);assert.match(el('sealCount').textContent,/560/);
el('sealSearch').value='010-014-25';el('sealSearch').oninput();assert.equal((el('sealList').innerHTML.match(/data-seal-code=/g)||[]).length,1);
el('sealList').onclick({target:{closest:()=>({dataset:{sealCode:'010-014-25'}})}});assert.match(el('sealGrooveResult').innerHTML,/10,3 h9/);assert.equal(el('sealGroup').options[0].disabled,true);
el('sealMotion').value='dynamic';el('sealMotion').onchange();el('sealGroup').value='1';el('sealGroup').onchange();assert.match(el('sealGrooveResult').innerHTML,/10 h9/);
el('sealInstallation').value='face';el('sealInstallation').onchange();assert.equal(el('sealGroup').value,'2');assert.equal(el('sealMotion').value,'static');assert.equal(el('sealMotion').options[1].disabled,true);assert.match(el('sealGrooveResult').innerHTML,/1,85…1,95/);
el('sealRingTab').onclick();assert.equal(el('sealSearch').value,'010-014-25');assert.equal(el('sealGroup').options[0].disabled,false);
el('sealReset').onclick();assert.equal(el('sealSearch').value,'');assert.match(el('sealCount').textContent,/560/);
el('sealLegacy').checked=false;el('sealSection').value='7.5';el('sealSection').oninput();assert.match(el('sealCount').textContent,/Включите/);el('sealLegacy').checked=true;el('sealLegacy').oninput();assert.match(el('sealCount').textContent,/19/);
console.log('PASS: 560 source-linked ring sizes, tolerances, special groove rows, all original assets, filters, tabs, installation constraints and preserved selection.');

assert.deepEqual(get('SEAL_SECTIONS.map(s=>SEAL_RINGS.filter(r=>r.d2===s).length)'),[5,56,93,66,107,77,90,19,47]);
assert.equal(ring('015-018-19').d1,null);assert.equal(ring('063-073-58').d1,null);assert.equal(ring('500-510-58').face.D2,null);assert.equal(ring('022-025-19').radial.dynamic[1],null);
assert.equal(ring('003,5-006,5-19').radial.dynamic,null);assert.equal(ring('003,5-006,5-19').face,null);assert.equal(ring('420-430-58').radial.dynamic,null);
assert.equal(ring('030-033-19').face,null);assert.equal(ring('390-405-85').face,null);
assert.deepEqual(ring('500-515-85').radial.static,[501.4,513.6,10.3]);assert.equal(ring('500-515-85').d1,493.5);
assert.equal(ring('010-015-30').notRecommended,true);assert.equal(ring('180-195-85').notRecommended,true);assert.equal(ring('185-200-85').notRecommended,false);
assert.equal(run("sealFilter({q:'003.5–006.5–19',legacy:true}).length"),1);
el('sealReset').onclick();assert.equal((el('sealList').innerHTML.match(/data-seal-code=/g)||[]).length,40);el('sealMore').onclick();assert.equal((el('sealList').innerHTML.match(/data-seal-code=/g)||[]).length,80);
el('sealStatus').value='disputed';el('sealStatus').oninput();assert.ok(!el('sealList').innerHTML.includes('NaN'));assert.match(el('sealCount').textContent,/32/);
for(const r of get('SEAL_RINGS')){
 el('sealList').onclick({target:{closest:()=>({dataset:{sealCode:r.code}})}});
 for(const type of ['piston','rod','face']){
  el('sealInstallation').value=type;
  for(const motion of ['static','dynamic']){
   el('sealMotion').value=motion;el('sealInstallation').onchange();
   assert.ok(!/NaN|undefined|null/.test(el('sealGrooveResult').innerHTML),r.code+' '+type+' '+motion);
  }
 }
}
console.log('PASS: full table coverage, null disputed fields, historical sizes, pagination, status filtering and every ring/installation rendering.');

// Pressure selector updates the same selected ring; face mode has no cylindrical fit.
el('sealList').onclick({target:{closest:()=>({dataset:{sealCode:'010-014-25'}})}});
el('sealInstallation').value='rod';el('sealMotion').value='dynamic';el('sealInstallation').onchange();
assert.match(el('sealFitResult').innerHTML,/10 H9/);assert.match(el('sealFitResult').innerHTML,/10 f9/);
el('sealPressure').value='11';el('sealPressure').onchange();assert.match(el('sealFitResult').innerHTML,/Посадка H9\/f9/);
el('sealInstallation').value='face';el('sealInstallation').onchange();assert.equal(el('sealFitResult').innerHTML,'');assert.equal(el('sealPressureControl').hidden,true);
el('sealInstallation').value='piston';el('sealInstallation').onchange();assert.equal(el('sealPressureControl').hidden,false);assert.match(el('sealFitResult').innerHTML,/14 H10/);assert.match(el('sealFitResult').innerHTML,/14 h9/);
console.log('PASS: pressure selector, same-nominal rod/piston limits and face-mode visibility.');
el('sealBackup').value='1';el('sealBackup').onchange();assert.match(el('sealGrooveResult').innerHTML,/Укажите максимальную толщину/);assert.ok(!el('sealGrooveResult').innerHTML.includes('NaN'));
el('sealBackupT1').value='1';el('sealBackupT1').oninput();assert.match(el('sealGrooveResult').innerHTML,/Ширина с защитными кольцами/);assert.match(el('sealGrooveResult').innerHTML,/backup-installation.png/);
el('sealBackup').value='2';el('sealBackup').onchange();assert.equal(el('sealBackupSecond').hidden,false);assert.match(el('sealGrooveResult').innerHTML,/Укажите максимальную толщину/);
el('sealBackupT2').value='1,2';el('sealBackupT2').oninput();assert.match(el('sealGrooveResult').innerHTML,/t₁ max \+ t₂ max/);
el('sealInstallation').value='face';el('sealInstallation').onchange();assert.match(el('sealGrooveResult').innerHTML,/не задаёт однозначного пересчёта/);
el('sealBackup').value='0';el('sealBackup').onchange();assert.match(el('sealGrooveResult').innerHTML,/Глубина по чертежу/);assert.equal(el('sealBackupInputs').hidden,true);
console.log('PASS: backup controls, comma decimal input, one/two-ring validation, face limitation and restoring original groove.');
