// ГОСТ 9833-73, recommended appendix, table 1 (printed p.23 / PDF p.24).
// Bounds are inclusive. Mating diameters share ONE nominal, never ring d vs D.
function sealMatingFit(nominal,pressure,motion){
 if(!Number.isFinite(nominal)||nominal<3||nominal>630||!Number.isFinite(pressure)||pressure<0||!['static','dynamic'].includes(motion))return null;
 let hole,shaft;
 if(motion==='static'){
  hole=nominal<=(pressure<=10?80:30)?'H10':'H9';shaft='h9';
 }else if(pressure<=5){
  hole=nominal<=80?'H9':'H8';shaft=nominal<=80?'f9':nominal<=180?'f7':'g6';
 }else if(pressure<=10){
  hole=nominal<=30?'H9':nominal<=180?'H8':'H7';shaft=nominal<=30?'f9':nominal<=80?'f7':'g6';
 }else{
  hole=nominal<=30?'H9':nominal<=50?'H8':'H7';shaft=nominal<=30?'f9':nominal<=120?'f7':'g6';
 }
 const bore=sealTolerance(nominal,hole),rod=sealTolerance(nominal,shaft);if(!bore||!rod)return null;
 const round=x=>Math.round(x*1e6)/1e6;
 const min=round(bore.min-rod.max),max=round(bore.max-rod.min);
 return {nominal,hole,shaft,bore,rod,min,max,radialMin:round(min/2),radialMax:round(max/2)};
}
