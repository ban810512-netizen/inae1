export const columns=['기간','계획 연인원','실제 연인원','계획 예산','집행액','설문 대상','설문 응답','긍정 응답'];
export const division=(a,b)=>b===0?'산정 제외':(a/b*100).toFixed(1)+'%';
export function analyze(raw){
 const rows=[],errors=[],periods=new Set();
 for(const [index,line] of raw.split(/\r?\n/).entries()){
  if(!line.trim())continue;
  const cells=line.trim().split(line.includes('\t')?'\t':',').map(x=>x.trim());
  if(!rows.length&&cells.join('|')===columns.join('|'))continue;
  if(cells.length!==8||!cells[0]||cells.slice(1).some(v=>!/^\d+$/.test(v)||!Number.isSafeInteger(Number(v)))){errors.push((index+1)+'행 · 기간과 7개의 0 이상 정수를 입력하세요.');continue;}
  if(periods.has(cells[0])){errors.push((index+1)+'행 · 같은 기간이 두 번 입력됐습니다.');continue;}
  const vals=cells.slice(1).map(Number);
  if(vals[5]>vals[4]||vals[6]>vals[5]){errors.push((index+1)+'행 · 긍정 응답 ≤ 설문 응답 ≤ 설문 대상인지 확인하세요.');continue;}
  periods.add(cells[0]);rows.push({period:cells[0],vals});
 }
 if(!rows.length&&!errors.length)errors.push('분석할 기간이 한 줄 이상 필요합니다.');
 const total=Array(7).fill(0);rows.forEach(r=>r.vals.forEach((n,i)=>total[i]+=n));
 if(total.some(v=>!Number.isSafeInteger(v)))errors.push('합계가 계산 범위를 초과했습니다.');
 const [planned,actual,budget,spent,invited,respondents,positive]=total;
 const metrics=[['참여 달성률',actual,planned,'실제 연인원 ÷ 계획 연인원'],['예산 집행률',spent,budget,'집행액 ÷ 계획 예산'],['설문 응답률',respondents,invited,'설문 응답 ÷ 설문 대상'],['긍정 응답률',positive,respondents,'긍정 응답 ÷ 설문 응답']];
 return {rows,total,metrics,errors};
}
