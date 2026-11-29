// ГОСТ 9833-73, recommended appendix, 3.1–3.2 (printed p.58 / PDF59).
// Thickness maxima are supplied from the protective-ring technical documentation.
function sealBackupGroove(r,type,motion,count,thicknesses){
 if(!['piston','rod'].includes(type))return {error:'Для торцевой установки стандарт показывает схему (черт. 2б), но не задаёт однозначного пересчёта диаметров канавки с защитными кольцами. Размеры не назначены: требуется документация на узел.'};
 if(![1,2].includes(count))return {error:'Выберите одно или два защитных кольца.'};
 const base=r.radial[motion];if(!base)return {error:'Базовая канавка для этого вида соединения в таблице не приведена.'};
 if(thicknesses.length!==count||thicknesses.some(t=>typeof t!=='number'||!Number.isFinite(t)||t<=0))return {error:'Укажите максимальную толщину каждого защитного кольца по его технической документации. ГОСТ не задаёт универсальную толщину для всех конструкций.'};
 if(base[2]==null)return {error:'Базовая ширина канавки требует сверки; ширина с защитными кольцами не вычислена.'};
 const addition=thicknesses.reduce((a,b)=>a+b,0),width=Math.round((base[2]+addition)*1e6)/1e6;
 const tolerance=sealTolerance(width,'H13');if(!tolerance)return {error:'Полученная ширина выходит за проверенный диапазон численных допусков.'};
 return {baseWidth:base[2],addition:Math.round(addition*1e6)/1e6,width,tolerance,count};
}
