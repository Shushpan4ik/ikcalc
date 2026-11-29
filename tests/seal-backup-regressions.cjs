const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const c=vm.createContext({});vm.runInContext(['seals-data','seals-tolerances','seals-backup'].map(n=>fs.readFileSync(path.join(__dirname,'../js',n+'.js'),'utf8')).join('\n'),c);
const get=s=>JSON.parse(JSON.stringify(vm.runInContext(s,c)));
const ring=get("SEAL_RINGS.find(r=>r.code==='010-014-25')");
const calc=(r,t,m,n,a)=>get(`sealBackupGroove(${JSON.stringify(r)},'${t}','${m}',${n},${JSON.stringify(a)})`);
// Independent example: base dynamic b=3.3, maximum thicknesses 1 and 1.2 mm.
let f=calc(ring,'piston','dynamic',2,[1,1.2]);assert.equal(f.baseWidth,3.3);assert.equal(f.width,5.5);assert.equal(f.tolerance.min,5.5);assert.equal(f.tolerance.max,5.68);
f=calc(ring,'rod','dynamic',1,[1]);assert.equal(f.width,4.3);assert.equal(f.tolerance.max,4.48);
for(const r of get('SEAL_RINGS'))for(const m of ['static','dynamic'])if(r.radial[m])for(const type of ['rod','piston'])for(const n of [1,2]){const f=calc(r,type,m,n,Array(n).fill(1.1));if(r.radial[m][2]==null)assert.ok(f.error);else{assert.equal(f.width,Math.round((r.radial[m][2]+n*1.1)*1e6)/1e6);assert.ok(f.tolerance.max>=f.width);}}
for(const a of [[null],[-1],[0],[],['1'],[1,1]])assert.ok(calc(ring,'rod','dynamic',1,a).error);
assert.ok(calc(ring,'face','static',1,[1]).error);assert.ok(calc(ring,'rod','dynamic',3,[1,1,1]).error);
const disputed=JSON.parse(JSON.stringify(ring));disputed.radial.dynamic[2]=null;assert.ok(calc(disputed,'piston','dynamic',1,[1]).error);
assert.equal(fs.existsSync(path.join(__dirname,'../assets/seals/backup-installation.png')),true);assert.equal(fs.existsSync(path.join(__dirname,'../assets/seals/backup-rules.png')),true);
console.log('PASS: both radial installations, all catalogue bases, one/two thickness sums, H13 interval, missing/invalid inputs, disputed width and unsupported face geometry.');
