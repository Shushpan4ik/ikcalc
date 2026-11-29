const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const c=vm.createContext({});vm.runInContext(['seals-data','seals-tolerances','seals-fits'].map(n=>fs.readFileSync(path.join(__dirname,'../js',n+'.js'),'utf8')).join('\n'),c);
const get=s=>JSON.parse(JSON.stringify(vm.runInContext(s,c)));
// Independent transcription of every merged-cell row of ГОСТ 9833 appendix table 1.
const matrix=[
 [30,['H9/f9','H10/h9','H9/f9','H10/h9','H9/f9','H10/h9']],
 [50,['H9/f9','H10/h9','H8/f7','H10/h9','H8/f7','H9/h9']],
 [80,['H9/f9','H10/h9','H8/f7','H10/h9','H7/f7','H9/h9']],
 [120,['H8/f7','H9/h9','H8/g6','H9/h9','H7/f7','H9/h9']],
 [180,['H8/f7','H9/h9','H8/g6','H9/h9','H7/g6','H9/h9']],
 [630,['H8/g6','H9/h9','H7/g6','H9/h9','H7/g6','H9/h9']]
];
for(let row=0;row<matrix.length;row++)for(const n of [row?matrix[row-1][0]+.001:3,matrix[row][0]]){
 let i=0;for(const p of [5,10,11])for(const m of ['dynamic','static']){const f=get(`sealMatingFit(${n},${p},'${m}')`);assert.equal(f.hole+'/'+f.shaft,matrix[row][1][i++]);}
}
assert.equal(get("sealMatingFit(50,5.001,'dynamic')").hole,'H8');assert.equal(get("sealMatingFit(80,10.001,'dynamic')").hole,'H7');
// Numerical limits independently read from 25347 tables 6,20,21,22.
for(const[n,p,m,bmin,bmax,smin,smax,gmin,gmax]of [
 [50,5,'dynamic',50,50.062,49.913,49.975,.025,.149],
 [50,10,'dynamic',50,50.039,49.950,49.975,.025,.089],
 [100,10,'dynamic',100,100.054,99.966,99.988,.012,.088],
 [200,11,'dynamic',200,200.046,199.956,199.985,.015,.090],
 [515,11,'dynamic',515,515.070,514.934,514.978,.022,.136],
 [50,11,'static',50,50.062,49.938,50,0,.124]
]){const f=get(`sealMatingFit(${n},${p},'${m}')`);assert.deepEqual([f.bore.min,f.bore.max,f.rod.min,f.rod.max,f.min,f.max],[bmin,bmax,smin,smax,gmin,gmax]);assert.ok(Math.abs(f.radialMax-gmax/2)<1e-9);}
for(const r of get('SEAL_RINGS'))for(const n of [r.d,r.D])for(const p of [0,5,5.001,10,10.001,100])for(const m of ['static','dynamic']){const f=get(`sealMatingFit(${n},${p},'${m}')`);assert.ok(f&&f.min>=0&&f.max>=f.min,r.code);assert.equal(f.bore.nominal,f.rod.nominal);}
for(const expr of ["2.99,5,'dynamic'","631,5,'static'","10,-1,'static'","10,5,'face'"])assert.equal(get(`sealMatingFit(${expr})`),null);
console.log('PASS: all pressure/diameter boundaries, original merged-cell matrix, independent limit/gap examples and both mating diameters of all 560 rings.');
