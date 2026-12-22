import { activities, monthlyThemes, communicationCards } from './content.mjs';
import { escapeHTML as e, levelNames, modeNames, koreaDate, seedFor, guideMarkup, worksheetMarkup, paperFrame } from './shared.mjs';

const params=new URLSearchParams(location.search);
const type=params.get('type')||'worksheet';
const ids=[...new Set((params.get('ids')||'').split(','))].slice(0,60);
const chosen=ids.map(id=>activities.find(a=>a.id===id)).filter(Boolean);
const level=params.get('level') in levelNames ? params.get('level') : 'easy';
const overrideSeed=params.get('seed');
const seed=a=>overrideSeed && /^\d{1,10}$/.test(overrideSeed)?Number(overrideSeed):seedFor(a);
const getActivity=id=>activities.find(a=>a.id===id);
const groups={feeling:'오늘의 마음',need:'원하는 도움',routine:'하루의 일과'};
function read(key,fallback){try{return JSON.parse(localStorage.getItem('salpiso.activity.v1.'+key)||'null')??fallback;}catch{return fallback;}}
function frame(title,subtitle,content){return `<article class="print-sheet"><header class="paper-header"><span>살피소 · 어르신 활동실</span><span>${e(subtitle)}</span></header><div class="paper-title"><h1>${e(title)}</h1></div>${content}<footer class="paper-footer"><span>산청인애노인통합지원센터 · 살피소</span><span>함께하는 속도를 존중합니다.</span></footer></article>`;}
function buildActivityPages(){
  return chosen.map(a=>{
    let html='';
    if(type==='guide'||type==='pack')html+=paperFrame(a,guideMarkup(a,level),{label:'진행자 안내',level});
    if(type==='worksheet'||type==='pack')html+=paperFrame(a,worksheetMarkup(a,{level,seed:seed(a)}),{level});
    if((type==='guide'||type==='pack')&&a.game)html+=paperFrame(a,worksheetMarkup(a,{level,seed:seed(a),answers:true}),{label:'진행자 참고·정답',level});
    return html;
  }).join('');
}
function buildCards(){
  const group=groups[params.get('group')]?params.get('group'):null;
  const list=communicationCards.filter(c=>!group||c.group===group);let html='';
  for(let i=0;i<list.length;i+=6){const part=list.slice(i,i+6);html+=frame(group?groups[group]:'마음을 전하는 소통 카드','오려 쓰는 카드',`<p>원하는 카드를 가리켜 주세요. 선택한 뜻을 다시 물어봐 주세요.</p><div class="communication-grid">${part.map(c=>`<div class="communication-card"><span aria-hidden="true">${e(c.icon)}</span>${e(c.label)}</div>`).join('')}</div>`);}
  return html;
}
function buildPlan(){
  const key=params.get('month')||koreaDate().slice(0,7);const [year,month]=key.split('-').map(Number);if(!/^\d{4}-\d{2}$/.test(key))return '';
  const saved=read('plans',{});const plan=saved?.[key];
  if(!Array.isArray(plan)||plan.length!==8||!plan.every(id=>getActivity(id)))return frame('저장된 활동표가 없습니다','활동 계획','<p>활동실의 월별 계획에서 먼저 4주 활동표를 만들어 주세요. 같은 기기의 브라우저에서 출력할 수 있습니다.</p>');
  const theme=monthlyThemes.find(t=>t.month===month);
  return frame(`${year}년 ${month}월 · 4주 활동표`,'주 2회 계획안',`<h2>${e(theme?.title||'함께하는 활동')}</h2><p>${e(theme?.description||'')}</p><table class="plan-table"><thead><tr><th>주차</th><th>첫 번째 만남</th><th>두 번째 만남</th></tr></thead><tbody>${Array.from({length:4},(_,w)=>`<tr><th>${w+1}주</th>${[0,1].map(o=>{const a=getActivity(plan[w*2+o]);return `<td><strong>${e(a.title)}</strong><p>${a.duration}분</p><p>${e(a.materials.join(' · '))}</p><p>진행일: _________</p></td>`;}).join('')}</tr>`).join('')}</tbody></table><p class="care-note">참여자의 선택과 컨디션에 따라 순서·시간을 바꾸어 주세요. 이 계획은 실제 진행 실적과 별도로 관리합니다.</p><div class="response-space"></div><p>준비·조정 메모</p>`);
}
function buildRecords(){
  const month=params.get('month')||'';const saved=read('records',[]);
  const list=Array.isArray(saved)?saved.filter(r=>r&&typeof r.date==='string'&&(!month||r.date.startsWith(month))&&getActivity(r.activityId)).sort((a,b)=>a.date.localeCompare(b.date)):[];
  if(!list.length)return frame('출력할 기록이 없습니다','활동 기록','<p>같은 기기의 브라우저에 작성한 기록이 있는지, 조회 월이 맞는지 확인해 주세요.</p>');
  return list.map(r=>frame('함께한 활동 기록',r.date,`<section class="record-paper-row"><h2>${e(getActivity(r.activityId).title)}</h2><p>${e(r.date)} · ${Number(r.people)||1}명 · ${Number(r.minutes)||10}분 · ${e(modeNames[r.mode]||'')}</p></section><section class="record-paper-row"><h2>활동 반응</h2><p>${e(r.reaction||'')}</p></section><section class="record-paper-row"><h2>함께한 모습</h2><p style="white-space:pre-wrap">${e(r.notes||'작성하지 않음')}</p></section><section class="record-paper-row"><h2>다음에 함께할 일</h2><p style="white-space:pre-wrap">${e(r.next||'작성하지 않음')}</p></section>`)).join('');
}
let html='';
if(['worksheet','guide','pack'].includes(type))html=buildActivityPages();
else if(type==='cards')html=buildCards();
else if(type==='plan')html=buildPlan();
else if(type==='records')html=buildRecords();
if(!html)html=frame('출력할 활동을 골라 주세요','활동지 안내','<p>활동실에서 프로그램을 연 뒤 활동지 출력 버튼을 눌러 주세요.</p><p><a href="/inae1/care/activity-studio.html">어르신 활동실 열기</a></p>');
document.getElementById('print-pages').innerHTML=html;
document.title=(chosen.length===1?chosen[0].title:'살피소 활동 자료')+' · 인쇄';
document.getElementById('print-now').addEventListener('click',async()=>{await document.fonts.ready;window.print();});
