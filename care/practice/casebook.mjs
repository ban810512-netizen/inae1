import {casebooks, weeks, initialCase, summarize, percent} from './casebook-data.mjs';
import {openExchange} from './exchange.mjs';

const steps = ['계획·사례회의','주차별 기록','결과·심사','감사·자료 나눔'];
export function openCasebook({root, field, fieldName, esc, recall, remember, downloadable, referenceList}) {
  const c = casebooks[field], key = field+'.casebook.v1', state = recall(key,initialCase(field));
  const linked = location.hash === '#casebook-sharing';
  let stage = linked ? 3 : 0, week = 0;
  state.entry ??= c.entry;
  const by = id => root.querySelector('#'+id);
  const safe = value => esc(value);
  const section = (title, body) => '<section class="bookPart"><h3>'+title+'</h3>'+body+'</section>';
  const textField = (id,title,value) => '<label>'+title+'<textarea id="'+id+'" rows="3" maxlength="1800">'+safe(value)+'</textarea></label>';
  const button = (id,label,primary=false) => '<button type="button" id="'+id+'"'+(primary?' class="primary"':'')+'>'+label+'</button>';
  const list = (items) => '<ul>'+items.map(i=>'<li>'+safe(i)+'</li>').join('')+'</ul>';
  const evidence = (i) => '기록-'+String(i+1).padStart(2,'0');
  function save() {
    const saved = remember(key,state);
    if(by('bookSave')) by('bookSave').textContent = saved?'이 브라우저에 저장됨':'기기 저장이 제한되어 현재 화면에서만 유지됩니다.';
  }
  function bind(id,apply) { by(id).oninput = e => {apply(e.target.value); save();}; }
  function go(i) {
    stage=i; draw();
    const title=by('bookStage'); title.focus({preventScroll:true}); title.scrollIntoView?.({block:'start'});
  }
  function numbers(){return summarize(state.rows,c.labels);}
  function resultText(m) {
    const [plan,done,known,met] = m.totals;
    return '4주간 '+c.labels[0]+' '+plan+'건 중 '+c.labels[1]+'은 '+done+'건입니다. '+c.labels[2]+' '+known+'건 중 '+c.labels[3]+'은 '+met+'건입니다. 진행 후 확인하지 못한 '+(done-known)+'건은 반영률의 분모에서 제외했습니다.';
  }
  function metrics(m) {
    return m.rates.map((v,i)=>c.rateNames[i]+' '+percent(v)+' ('+m.totals[i+1]+' / '+m.totals[i]+'건)').join(' · ');
  }
  function weekResult(i) {
    const row=state.rows[i].map(Number);
    return weeks[i]+' · '+row[3]+'/'+row[2]+'건 · '+percent(row[2]?100*row[3]/row[2]:null);
  }
  function trace(i) {
    const counts = c.labels.map((l,j)=>l+' '+state.rows[i][j]+'건').join(' · ');
    return weeks[i]+' / '+evidence(i)+' — '+counts+'\n관찰 메모 · '+(state.notes[i]||'미작성');
  }
  function timeComparison() {
    const {before,minutes}=state.trial;
    if(!before||!minutes)return '';
    if(![before,minutes].every(x=>Number.isFinite(Number(x))&&Number(x)>=0))return '0 이상의 시간을 입력하세요.';
    const delta = Math.round((Number(before)-Number(minutes))*10)/10;
    return '동일 과제 · 기존 '+before+'분 / 살피소 '+minutes+'분 · '+(delta===0?'같은 시간':Math.abs(delta)+'분 '+(delta>0?'단축':'더 소요'));
  }
  function exportText() {
    const m=numbers(); if(m.errors.length) return '';
    return [c.title, fieldName+' · 교육용 가상 사례 / 연습용 편집본','1. 사업계획과 당사자 관점',c.quote,c.situation,state.goal||'목표 미작성',c.procedure,'2. 상담·사례회의 결정',state.meeting||'미작성','3. 주차별 기록과 근거','개별 일지 작성 예시 · 기록-03-A (교육용 예시, 별도 합산하지 않음)',state.entry||'미작성',...weeks.map((_,i)=>trace(i)),'4. 결과보고와 지표',resultText(m),metrics(m),...weeks.map((_,i)=>weekResult(i)),'5. 심사 질의와 후속 조치',c.criteria,c.review,state.follow||'팀의 후속 조치 미작성','6. 감사 증빙 색인','계획-01 · 사업목표 / 회의-01 · 상담 및 회의 결정',...weeks.map((w,i)=>evidence(i)+' · '+w+' / '+c.docs.join(' · ')),'결과-01 · 주차별 기록 합산 및 결과보고','7. 교육과 홍보',c.teaching,'대외 설명 연습문 · [가상 사례] '+resultText(m),...(state.trial.device||state.trial.before||state.trial.minutes||state.trial.issue?['8. 사용성 점검 기록',[state.trial.device,timeComparison() || (state.trial.minutes?'살피소 '+state.trial.minutes+'분':''),state.trial.issue].filter(Boolean).join(' / ')]:[])].join('\n\n');
  }
  function plan() {
    return '<blockquote>'+safe(c.quote)+'</blockquote><p>'+c.situation+'</p><details class="bookDetail"><summary>계획과 사례회의록 읽고 수정하기</summary><div class="stack">'+textField('goalBook','사업목표 · 계획-01',state.goal)+textField('meetingBook','상담·사례회의 결정 · 회의-01',state.meeting)+'<p>'+c.procedure+'</p></div></details>';
  }
  function records() {
    return '<label>확인할 기록<select id="bookWeek">'+weeks.map((w,i)=>'<option value="'+i+'" '+(i===week?'selected':'')+'>'+w+' · '+evidence(i)+'</option>').join('')+'</select></label><div class="recordGrid">'+c.labels.map((l,j)=>'<label>'+l+' (건)<input type="text" inputmode="numeric" maxlength="7" id="count'+j+'" value="'+safe(state.rows[week][j])+'"></label>').join('')+'</div>'+textField('weekNote','관찰 메모',state.notes[week])+'<p class="meta">'+c.procedure+'</p>'+(week===2?'<details class="bookDetail"><summary>개별 일지 한 건 읽고 수정하기</summary>'+textField('entryBook','개별 일지 작성 예시 · 기록-03-A',state.entry)+'<p class="meta">서술형 작성 연습 자료입니다. 집계에는 별도로 더하지 않습니다.</p></details>':'')+'<p role="status" id="recordCheck" class="note"></p>';
  }
  function results(m) {
    if(m.errors.length) return '<p class="call">'+m.errors.map(safe).join('<br>')+'</p>'+button('fixBook','기록 수정');
    return section('4주 결과보고','<p>'+resultText(m)+'</p>')+section('지표와 계산 근거',m.rates.map((v,i)=>'<div class="bookMetric"><div><b>'+c.rateNames[i]+'</b><strong>'+percent(v)+'</strong></div><p>'+m.totals[i+1]+'건 ÷ '+m.totals[i]+'건 × 100'+(v===null?' · 분모 없음':'')+'</p><div class="meter" aria-hidden="true"><i style="width:'+(v??0)+'%"></i></div></div>').join(''))+'<details class="bookDetail"><summary>주차별 반영률 비교</summary>'+list(weeks.map((_,i)=>weekResult(i)))+'<p>매주 확인된 건수를 분모로 계산합니다. 4주 합계에는 모든 주차의 분자와 분모를 각각 더합니다. 이 기록만으로 변화의 원인을 확정하기는 어렵습니다.</p></details>'+section('심사위원의 질문','<p>'+c.criteria+'</p><p>'+c.review+'</p>'+textField('followBook','팀의 후속 조치',state.follow))+'<details class="bookDetail"><summary>직원교육과 홍보에 활용하기</summary><h4>역할 실습</h4><p>'+c.teaching+'</p><h4>대외 설명 연습문</h4><p>[가상 사례] '+resultText(m)+'</p></details>';
  }
  function audit(m) {
    return section('증빙을 어떤 순서로 대조할까요?',list(['계획-01 · 사업목표와 측정할 항목','회의-01 · 당사자 의사, 합의한 변경, 재확인 시점','기록-01~04 · '+c.docs.join(', '),'결과-01 · 주차별 합계, 분모, 확인하지 못한 건수']))+
      '<details class="bookDetail"><summary>주차별 증빙 색인 펼치기</summary><h4>기록-03-A · 개별 일지 작성 예시</h4><p>'+safe(state.entry||'미작성')+'</p>'+weeks.map((w,i)=>'<h4>'+w+' · '+evidence(i)+'</h4><p>'+safe(trace(i).split(' — ')[1]).replace('\n','<br>')+'</p>').join('')+'</details>'+
      (m.errors.length?'<p class="call">'+m.errors.map(safe).join('<br>')+'</p>'+button('fixBook','기록 수정'):'<p class="note">결과-01 · '+metrics(m)+'</p>')+
      '<div class="actions">'+button('export','전체 사례 Word 받기',true)+'</div><p id="msg" role="status"></p>'+
      '<details class="bookDetail"><summary>우리 기관에서 사용해 보기</summary><p>주차별 기록 한 건을 수정하고 결과보고와 증빙 색인에서 같은 수치를 찾으세요. 실명 없이 기기·걸린 시간·막힌 지점을 남길 수 있습니다.</p><div class="stack"><label>사용 기기<select id="pilotDevice">'+['','휴대폰','PC','태블릿'].map(v=>'<option '+(v===state.trial.device?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label>같은 과제를 기존 방식으로 한 시간 (분, 선택)<input id="pilotBefore" type="number" min="0" step="0.1" value="'+safe(state.trial.before||'')+'"></label><label>살피소에서 걸린 시간 (분)<input id="pilotTime" type="number" min="0" step="0.1" value="'+safe(state.trial.minutes)+'"></label><p class="note" role="status" id="timeDiff">'+safe(timeComparison())+'</p>'+textField('pilotIssue','막힌 지점 또는 바꾼 점',state.trial.issue)+'</div></details>'+
      '<details class="bookDetail" id="exampleBoard"><summary>다른 기관의 적용 사례 · 제안하기</summary><div id="linkedPosts"></div></details>';
  }
  function draw() {
    const m=numbers();
    root.innerHTML='<div class="bookHead"><p class="tag">'+fieldName+' · 교육용 가상 사례</p><h2>'+c.title+'</h2></div><div class="bookLayout"><div class="bookIndex"><h3>사례 진행 순서</h3>'+steps.map((s,i)=>'<button type="button" data-stage="'+i+'"'+(i===stage?' aria-current="step"':'')+'>'+s+'</button>').join('')+'</div><div class="box bookPanel"><p class="bookProgress">대표 사례 · '+(stage+1)+' / '+steps.length+'단계</p><label class="bookJump"><span class="sr">사례 단계 바로 이동</span><select id="bookJump">'+steps.map((step,i)=>'<option value="'+i+'" '+(i===stage?'selected':'')+'>단계 '+(i+1)+' / 4 · '+step+'</option>').join('')+'</select></label><h3 tabindex="-1" id="bookStage">'+steps[stage]+'</h3>'+[plan,records,()=>results(m),()=>audit(m)][stage]()+'<div class="bookPaging">'+(stage?button('prevBook','이전 단계'):'')+(stage<3?button('nextBook',steps[stage+1]+' 보기',true):'')+'</div><p class="meta" id="bookSave" role="status"></p></div></div>';
    root.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>go(Number(b.dataset.stage)));
    by('bookJump').onchange=e=>go(Number(e.target.value));
    if(by('prevBook'))by('prevBook').onclick=()=>go(stage-1);
    if(by('nextBook'))by('nextBook').onclick=()=>go(stage+1);
    if(by('fixBook'))by('fixBook').onclick=()=>go(1);
    if(stage===0){bind('goalBook',v=>state.goal=v);bind('meetingBook',v=>state.meeting=v);}
    if(stage===1){
      by('bookWeek').onchange=e=>{week=Number(e.target.value);draw();by('bookWeek').focus();};
      function check(){by('recordCheck').textContent=numbers().errors.join(' ');}
      c.labels.forEach((_,j)=>bind('count'+j,v=>{state.rows[week][j]=v;check();}));
      if(by('entryBook'))bind('entryBook',v=>state.entry=v);
      bind('weekNote',v=>state.notes[week]=v);check();
    }
    if(by('followBook'))bind('followBook',v=>state.follow=v);
    if(stage===3){
      by('export').disabled=Boolean(m.errors.length);downloadable(exportText);
      for(const [id,k] of [['pilotDevice','device'],['pilotBefore','before'],['pilotTime','minutes'],['pilotIssue','issue']])bind(id,v=>{state.trial[k]=v;by('timeDiff').textContent=timeComparison();});
      const details=by('exampleBoard');details.ontoggle=()=>{if(details.open&&!by('linkedPosts').childElementCount)openExchange({root:by('linkedPosts'),field,fieldName,esc,caseKey:c.key,caseTitle:c.title});};
      by('bookSave').before(Object.assign(document.createElement('div'),{innerHTML:referenceList(c.refs)}));
    }
  }
  draw();
  if(linked)by('exampleBoard').open=true;
}
