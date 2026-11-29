const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..');
const code=['data','gost-tolerances','pipe-threads','pipe-diagrams','pipe-reference','gost-pipe','seals-data','seals-tolerances','seals-fits','seals-backup','seals','app'].map(n=>fs.readFileSync(path.join(root,'js',n+'.js'),'utf8')).join('\n');
for(const width of [375,1280]){
 const nodes=new Map();
 function el(id){if(!nodes.has(id)){let value=({sys:'ALL',series:'ALL',refSide:'external',tol:'.20',sealGroup:'2',sealMotion:'static',sealInstallation:'piston'})[id]??'',html='';const classes=new Set();nodes.set(id,{get value(){return value},set value(v){value=v},get innerHTML(){return html},set innerHTML(v){html=v;if(id==='series')value='ALL'},textContent:'',hidden:false,dataset:{},options:[{},{}],checked:false,focus(){},classList:{add(v){classes.add(v)},remove(v){classes.delete(v)},toggle(v,b){b?classes.add(v):classes.delete(v)},contains(v){return classes.has(v)}},addEventListener(ev,fn){this['event_'+ev]=fn},setAttribute(){},removeAttribute(){}})}return nodes.get(id)}
 const win={matchMedia:()=>({matches:width<760,addEventListener(){}}),location:{hash:''},history:{pushState(a,b,h){win.location.hash=h}},addEventListener(){}};
 const context=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[]},window:win,scrollTo(){},setTimeout,clearTimeout});
 vm.runInContext(code,context);
 assert.ok(el('home').classList.contains('on'));assert.equal(el('threadNav').hidden,true);
 el('series').value='M';el('sys').value='PIPE_ASME';el('sys').event_change();
 assert.equal(el('series').value,'ALL');assert.match(el('filterNotice').textContent,/M/);assert.ok(!el('series').innerHTML.includes('value="M"'));assert.match(el('series').innerHTML,/NPT — трубная коническая/);
 el('series').value='NPT';el('sys').value='ALL';el('sys').event_change();assert.equal(el('series').value,'NPT');
 el('sys').value='UNIFIED';el('sys').event_change();assert.equal(el('series').value,'ALL');assert.match(el('series').innerHTML,/UNC — дюймовая с крупным шагом/);
 el('series').value='UNC';el('series').event_change();assert.match(el('seriesHelp').textContent,/крупным шагом/);
 el('clearRef').onclick();assert.equal(el('sys').value,'ALL');assert.equal(el('series').value,'ALL');assert.equal(el('filterNotice').textContent,'');
 vm.runInContext("showPage('reference')",context);assert.equal(el('threadNav').hidden,false);assert.equal(win.location.hash,'#reference');
 el('sys').value='PIPE_GOST';el('sys').event_change();assert.equal((el(width<760?'mobileRef':'refBody').innerHTML.match(/data-thread-id/g)||[]).length,27);
 el('dia').value='20.8';el('tpi').value='14';vm.runInContext('search()',context);assert.match(el('results').innerHTML,/G 1\/2/);
 vm.runInContext("openRefDetail('GOST_6357_G_3')",context);assert.match(el('detailBody').innerHTML,/86,405/);
 el('back').onclick();assert.ok(el('reference').classList.contains('on'));
 vm.runInContext("showPage('seals')",context);assert.ok(el('seals').classList.contains('on'));assert.equal(win.location.hash,'#seals');assert.equal(el('threadNav').hidden,true);
 vm.runInContext("showPage('home')",context);assert.equal(el('threadNav').hidden,true);
}
console.log('PASS: home navigation, linked filters, names/help, compatible selection, reset, mobile/desktop rendering, finder, G3 and return navigation.');
