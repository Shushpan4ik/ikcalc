// ГОСТ 25347-2013, tables 6 (H) and 22 (h); cross-checked against
// ГОСТ 25346-2013, table 1. Deviation magnitudes below are in micrometres.
// Reviewed PDFs include 25346: ИУС 12-2021; 25347: ИУС 12-2021, 1-2022, 8-2025.
// All these amendments concern the foreword, not these numerical tables.
const SEAL_FIT_BANDS=[
 // upper inclusive, IT9, IT11, IT13
 [3,25,60,140],[6,30,75,180],[10,36,90,220],[18,43,110,270],
 [30,52,130,330],[50,62,160,390],[80,74,190,460],[120,87,220,540],
 [180,100,250,630],[250,115,290,720],[315,130,320,810],
 [400,140,360,890],[500,155,400,970],[630,175,440,1100]
];
function sealTolerance(nominal,field){
 if(typeof nominal!=='number'||!Number.isFinite(nominal)||nominal<=0)return null;
 const match=/^([Hh])(9|11|13)$/.exec(field);if(!match)return null;
 const band=SEAL_FIT_BANDS.find(b=>nominal<=b[0]);if(!band)return null;
 const delta=band[{9:1,11:2,13:3}[match[2]]]/1000;
 const lower=match[1]==='h'?-delta:0,upper=match[1]==='H'?delta:0;
 const rounded=x=>Math.round(x*1e6)/1e6;
 return {nominal,field,lower,upper,min:rounded(nominal+lower),max:rounded(nominal+upper),table:match[1]==='H'?6:22};
}
