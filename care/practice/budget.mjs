export function costTable(rows){
 let total=0;
 const errors=[];
 const lines=[];
 for(const [i,row] of rows.entries()){
  if(Object.values(row).every(x=>!String(x??'').trim()))continue;
  const parts=[row.unit,row.amount,row.times].map(x=>String(x??'').trim());
  const cost=parts.reduce((n,x)=>n*Number(x),1);
  if(!row.title.trim()||!parts.every(x=>/^\d+$/.test(x))||!Number.isSafeInteger(cost)||!Number.isSafeInteger(total+cost)){
   errors.push((i+1)+'번째 항목의 명칭과 단가·수량·횟수를 확인하세요.');
   continue;
  }
  total+=cost;
  lines.push(row.title+' · '+parts.map(x=>Number(x).toLocaleString('ko-KR')).join(' × ')+' = '+cost.toLocaleString('ko-KR')+'원');
 }
 return {lines,total,errors};
}
