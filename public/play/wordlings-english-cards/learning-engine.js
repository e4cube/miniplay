// Local learning records are independent of card ownership and collectible rarity.
class WordLearning {
 static normalize(records,ids){
  const result={};if(!records||typeof records!=='object')return result;
  for(const id of ids){const r=records[id];if(!r||typeof r!=='object')continue;
   const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
   result[id]={correct:count(r.correct),wrong:count(r.wrong),streak:count(r.streak),review:!!r.review,lastMode:['choice','spelling','battle'].includes(r.lastMode)?r.lastMode:'choice'};
  }return result;
 }
 static record(records,id,right,mode){
  const r=records[id]||(records[id]={correct:0,wrong:0,streak:0,review:false,lastMode:mode});
  r.lastMode=mode;if(right){r.correct++;r.streak++;if(r.streak>=2)r.review=false}else{r.wrong++;r.streak=0;r.review=true}return r;
 }
 static label(r){return !r?'未练习':r.review?'待复习':r.streak>=3?'已巩固':'学习中'}
}
if(typeof module!=='undefined')module.exports={WordLearning};
