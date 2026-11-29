// ГОСТ 25347-2013, tables 6 (H), 20 (f), 21 (g) and 22 (h); cross-checked against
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
 const match=/^([Hhfg])(6|7|8|9|10|11|13)$/.exec(field);if(!match)return null;
 const band=SEAL_FIT_BANDS.find(b=>nominal<=b[0]);if(!band)return null;
 const index=SEAL_FIT_BANDS.indexOf(band);
 const extra={6:[6,8,9,11,13,16,19,22,25,29,32,36,40,44],7:[10,12,15,18,21,25,30,35,40,46,52,57,63,70],8:[14,18,22,27,33,39,46,54,63,72,81,89,97,110],10:[40,48,58,70,84,100,120,140,160,185,210,230,250,280]};
 const delta=(extra[match[2]]?extra[match[2]][index]:band[{9:1,11:2,13:3}[match[2]]])/1000;
 if(match[1]==='f'&&!['7','9'].includes(match[2])||match[1]==='g'&&match[2]!=='6')return null;
 const es={f:[-6,-10,-13,-16,-20,-25,-30,-36,-43,-50,-56,-62,-68,-76],g:[-2,-4,-5,-6,-7,-9,-10,-12,-14,-15,-17,-18,-20,-22]};
 const upper=match[1]==='H'?delta:es[match[1]]?es[match[1]][index]/1000:0;
 const lower=match[1]==='H'?0:upper-delta;
 const rounded=x=>Math.round(x*1e6)/1e6;
 return {nominal,field,lower,upper,min:rounded(nominal+lower),max:rounded(nominal+upper),table:({H:6,h:22,f:20,g:21})[match[1]]};
}
