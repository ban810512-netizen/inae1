import {openCasebook} from './casebook.mjs';
import {sampleBank,projectExample,dataExample,reportExample} from './examples.mjs';
import {costTable} from './budget.mjs';
import {catalog,fieldOf,checked} from './catalog.mjs';
import {lessons,fieldNames,criteria,schedule,assessment} from './learning.mjs';
import {auditItems,auditStatus} from './audit-data.mjs';
import {openExchange} from './exchange.mjs';
const $=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const options=values=>values.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('');
const el=(s,id)=>document.querySelector((id?'#'+id+' ':'')+s);
const btn=(id,title)=>'<button type="button" id="'+id+'">'+title+'</button>';
const actionButtons=()=>'<div class="actions">'+btn('export','Word 내려받기')+'</div><p class="note" role="status" id="msg"></p>';
const input=(id,label,kind='text',ph='')=>'<label>'+esc(label)+(kind==='area'?'<textarea rows="3" id="'+id+'" placeholder="'+esc(ph)+'"></textarea>':'<input type="'+kind+'" id="'+id+'" placeholder="'+esc(ph)+'">')+'</label>';
const source=id=>catalog.find(x=>x.id===id);
const sourceLink=id=>'<a href="'+esc(source(id).url)+'" target="_blank" rel="noopener noreferrer">'+esc(source(id).title)+'</a>';
const title=(name,desc)=>'<div class="heading"><h2>'+name+'</h2><p>'+desc+'</p></div>';
const select=(id,label,items)=>'<label>'+label+'<select id="'+id+'">'+options(items)+'</select></label>';
let field='elder', view='cases';
const views=['cases','sources','audit','teaching','review','exchange'];
const scope=()=>catalog.filter(x=>[field,'both'].includes(fieldOf(x)));
const storageKey='salpiso.practitioner.v1.';
const memory={};
function remember(key,value){
 memory[key]=value;
 try{localStorage.setItem(storageKey+key,JSON.stringify(value));return true;}catch{return false;}
}
function recall(key,fallback){
 if(Object.hasOwn(memory,key))return memory[key];
 try{return JSON.parse(localStorage.getItem(storageKey+key))??fallback;}catch{return fallback;}
}
function saveLocal(key,value){const ok=remember(key,value);if($('storageStatus'))$('storageStatus').textContent=ok?'이 브라우저에 저장됨':'현재 화면에만 보관됩니다. Word로 내려받으세요.';}
function storeNote(){return '<p class="meta" role="status" id="storageStatus">입력한 메모는 이 브라우저에 보관됩니다. 실제 이름·연락처는 적지 마세요.</p>';}
function downloadable(getText){
 $('export').onclick=async()=>{
  try{
   const {wordFile}=await import('/inae1/care/practice-desk/word.mjs');
   const content=getText();if(!content)return;
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([wordFile(content)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));a.download='살피소_'+fieldNames[field]+'_'+content.split('\n')[0].replace(/[^가-힣 A-Za-z0-9]/g,'').slice(0,46)+'.docx';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   $('msg').textContent='Word 문서를 준비했습니다.';
  }catch{$('msg').textContent='파일을 준비하지 못했습니다. 다시 시도해 주세요.';}
 };
}
function lessonPicker(id,idx){
 const html='<div class="lessonSelect">'+select(id,'교육용 가상사례',lessons[field].map((l,i)=>[i,l.area+' · '+l.title]))+'</div>';
 return html;
}
function referenceList(ids){return '<div class="meta">함께 볼 근거자료 · '+ids.map(sourceLink).join(' / ')+'</div>';}
function cases(){
 const key=field+'.case.index', saved=Number(recall(key,0));const idx=lessons[field][saved]?saved:0;
 const lesson=lessons[field][idx],noteKey=field+'.case.'+idx;
 const record=recall(noteKey,{answer:null,memo:''});
 $('work').innerHTML=title('사례 슈퍼비전','가상사례에서 먼저 판단을 내려보세요. 선택에 따른 해설과 실제로 남길 기록을 대조할 수 있습니다.')+lessonPicker('lesson',idx)+'<div class="pair"><article class="box"><span class="tag">'+fieldNames[field]+' · '+lesson.area+'</span><h3>'+lesson.title+'</h3><p>'+lesson.scene+'</p><div class="choices" id="choices"></div><div id="feedback" class="note" role="status"></div></article><article class="box"><h3>팀 회의 기록</h3><p>'+lesson.transfer+'</p>'+input('memo','다음 회기에 바꿔 볼 행동','area','어떤 상황에서 무엇을 다르게 하고, 누가 확인할지 적으세요.')+storeNote()+actionButtons()+'</article></div>'+referenceList(lesson.refs);
 $('lesson').value=idx;$('lesson').onchange=()=>{remember(key,Number($('lesson').value));cases();};
 function show(){Array.from($('choices').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(record.answer===i)));$('feedback').textContent=record.answer===null?'':lesson.options[record.answer][1]+'\n\n기록 예시 · '+lesson.evidence;}
 lesson.options.forEach(([label],i)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{record.answer=i;saveLocal(noteKey,record);show();};$('choices').append(b);});
 $('memo').value=record.memo;$('memo').oninput=()=>{record.memo=$('memo').value;saveLocal(noteKey,record);};show();
 downloadable(()=>['사례회의 학습기록',fieldNames[field]+' · 교육용 가상사례',lesson.title,lesson.scene,'내 판단',lesson.options[record.answer]?.[0]||'미선택','해설',lesson.options[record.answer]?.[1]||'선택 후 확인','기록 관점',lesson.evidence,'현장 적용 메모',record.memo||'미작성',...lesson.refs.map(id=>source(id).title+' '+source(id).url)].join('\n\n'));
}
function teaching(){
 const key=field+'.lecture';const s=recall(key,{index:0,time:30,audience:'현장 실무자',goal:''});
 $('work').innerHTML=title('강의 설계','팀 교육 시간과 대상에 맞춰 도입·토론·역할 실습·피드백·현장 적용 시간을 배분합니다.')+'<div class="box stack">'+lessonPicker('lesson',s.index)+'<div class="row">'+select('minutes','교육 시간',[[20,'20분'],[30,'30분'],[45,'45분'],[60,'60분']])+select('audience','교육 대상',['현장 실무자','신입·경력 혼합 팀','팀장·슈퍼바이저'].map(x=>[x,x]))+'</div>'+input('goal','우리 팀의 적용 목표','text','예: 회의록에서 당사자 표현과 지원자의 해석을 구분한다.')+storeNote()+'</div><div class="box"><h3>강사용 진행안 · 참여자 활동지</h3><div id="plan" class="result"></div>'+actionButtons()+'</div>';
 $('lesson').value=s.index;$('minutes').value=s.time;$('audience').value=s.audience;$('goal').value=s.goal;
 function content(){const l=lessons[field][s.index];const prompts={'현장 실무자':'실제 기록 한 줄을 사실·해석·다음 행동으로 고쳐 봅니다.','신입·경력 혼합 팀':'경력자는 판단 근거를 설명하고 신입은 이해한 내용을 자신의 말로 되짚습니다. 역할을 교대합니다.','팀장·슈퍼바이저':'서로 다른 두 대안을 비교하고, 각 대안의 위험과 재검토 조건을 합의합니다.'};
 return ['현장교육 진행안',fieldNames[field]+' / '+s.audience+' / '+s.time+'분','주제 · '+l.title,'교육 후 수행 과제 · '+(s.goal.trim()||l.transfer),'강사용 사례 · '+l.scene,'진행표',...schedule(Number(s.time)).map(p=>p.start+'–'+p.end+'분  '+p.name+'\n'+p.task),'대상별 진행 포인트 · '+prompts[s.audience],'토론 해설',...l.options.map(o=>o[0]+'\n'+o[1]),'참여자 활동지','① 관찰한 사실과 아직 모르는 점은?\n② 선택할 행동과 그 근거는?\n③ 동료가 제안한 다른 접근은?\n④ 다음 회기에서 누가 무엇을 확인할까?','관찰 기준 · '+l.evidence,'참고 자료',...l.refs.map(id=>source(id).title+' '+source(id).url)].join('\n\n');}
 function update(e){Object.assign(s,{index:Number($('lesson').value),time:Number($('minutes').value),audience:$('audience').value,goal:$('goal').value});if(e)saveLocal(key,s);$('plan').textContent=content();}
 for(const id of ['lesson','minutes','audience','goal'])$(id).oninput=update;update();downloadable(content);
}
function sources(){
 const key=field+'.compare',saved=recall(key,{ids:[],note:''});saved.ids=saved.ids.filter(id=>scope().some(x=>x.id===id));
 $('work').innerHTML=title('정책·운영규정 자료실','발행기관과 적용 대상을 먼저 확인하세요. 비교할 자료를 최대 세 개 골라 우리 기관의 적용 검토서를 만들 수 있습니다.')+'<div class="box"><div class="filters">'+input('query','자료 검색','search','예: 고충처리, 거주시설, 예산')+select('group','자료 구분',Array.from(new Set(['전체',...scope().map(x=>x.group)])).map(x=>[x,x]))+'</div><p id="hits" class="meta" role="status"></p><div id="sources"></div></div><div class="box"><h3>우리 기관 적용 검토서</h3><div id="compareList"></div>'+input('compareNote','적용할 내용·차이점·확인할 부서','area')+storeNote()+actionButtons()+'</div>';
 function result(){const chosen=saved.ids.map(source);$('compareList').innerHTML=chosen.length?chosen.map(s=>'<div class="mini"><b>'+esc(s.title)+'</b><br>'+esc(s.question)+'</div>').join(''):'<p>자료의 ‘비교에 담기’를 선택하세요.</p>';$('export').disabled=!chosen.length;}
 function filter(){
 const q=$('query').value.trim().toLowerCase();const g=$('group').value;
 const found=scope().filter(s=>(g==='전체'||s.group===g)&&[s.title,s.group,s.publisher,s.scope,s.summary].join(' ').toLowerCase().includes(q));
 $('hits').textContent=found.length+'건 · 자료 확인일 '+checked+' · 시행일과 후속 개정 여부는 원문에서 확인하세요.';
 $('sources').innerHTML=found.map(s=>'<details class="mini"><summary>'+esc(s.title)+'</summary><span class="tag">'+(fieldOf(s)==='both'?'공통':fieldNames[field])+' · '+esc(s.group)+'</span><p class="meta">'+esc([s.publisher,s.edition,'적용 범위 '+s.scope].join(' / '))+'</p><p>'+esc(s.summary)+'</p><p>'+esc(s.question)+'</p><div class="actions">'+sourceLink(s.id)+(s.id==='rules'?' <a href="https://sewel.or.kr/history" target="_blank" rel="noopener noreferrer">우수 수행기관 선정 이력</a>':'')+'<button data-ref="'+s.id+'" aria-pressed="'+saved.ids.includes(s.id)+'">'+(saved.ids.includes(s.id)?'비교에서 빼기':'비교에 담기')+'</button></div></details>').join('')||'<p>일치하는 자료가 없습니다. 검색어나 자료 구분을 바꿔 보세요.</p>';
 for(const b of $('sources').querySelectorAll('button')) b.onclick=()=>{const id=b.dataset.ref;const added=saved.ids.includes(id);if(!added&&saved.ids.length>=3){$('hits').textContent='비교 자료는 최대 3개입니다. 기존 선택을 빼고 추가하세요.';return;}saved.ids=added?saved.ids.filter(x=>x!==id):[...saved.ids,id];saveLocal(key,saved);b.textContent=added?'비교에 담기':'비교에서 빼기';b.setAttribute('aria-pressed',String(!added));result();};}
 $('query').oninput=filter;$('group').onchange=filter;$('compareNote').value=saved.note;$('compareNote').oninput=()=>{saved.note=$('compareNote').value;saveLocal(key,saved);};filter();result();
 downloadable(()=>['기관 적용 검토서',fieldNames[field]+' · 자료 확인일 '+checked,...saved.ids.map(id=>{const s=source(id);return [s.title,s.group+' / '+s.publisher+' / '+s.edition,'적용 대상 · '+s.scope,s.question,s.url].join('\n');}),'기관 적용 의견',saved.note||'미작성'].join('\n\n'));
}
function audit(){
 const key=field+'.audit', record=recall(key,{period:'',notice:'',items:{}}), items=auditItems(field);
 $('work').innerHTML=title('감사·지도점검 대비','점검 공문을 기준으로 증빙의 위치와 보완 책임자를 기록하세요. 아래 항목은 살피소의 자체점검 예시입니다.')+'<div class="box stack"><div class="row">'+input('period','점검 대상기간','text','예: 2026년 1~9월')+input('notice','실제 점검 공문·기관 요구사항','text','문서번호 또는 공문명')+'</div><p class="meta">원본은 기관에 보관하고 여기에는 비식별 문서번호·보관 위치만 적으세요.</p><div id="counts" class="note" role="status"></div></div><div id="auditItems"></div><div class="box"><h3>감사 준비자료</h3><p>항목별 증빙색인, 미확인 사항, 보완계획과 직원 모의 질문을 한 파일로 만듭니다.</p>'+storeNote()+actionButtons()+'</div>';
 function counts(){const states=items.map(i=>auditStatus(record.items[i.id]));const count=s=>states.filter(x=>x===s).length;$('counts').textContent='전체 '+items.length+'항목 · 증빙 위치 기록 '+count('확인 완료')+' · 보완/미점검 '+(items.length-count('해당 없음')-count('확인 완료'))+' · 사유 있는 해당 없음 '+count('해당 없음');}
 for(const k of ['period','notice']){const box=document.querySelector('#work #'+k);box.value=record[k];box.oninput=()=>{record[k]=box.value;saveLocal(key,record);};}
 for(const item of items){
  const a=record.items[item.id]??={state:'미점검',proof:'',action:'',owner:'',due:''};
  const node=document.createElement('details');node.className='card';node.innerHTML='<summary>'+item.title+' <span class="meta" data-status></span></summary><p class="call">모의 질문 · '+item.question+'</p><p><b>증빙 예시</b> · '+item.proof+'</p><details><summary>직원교육 해설 보기</summary><p>'+item.answer+'</p></details><p class="meta">참고 근거 · '+sourceLink(item.ref)+'</p><div class="stack">'+select(item.id+'state','자체점검 상태',['미점검','확인 완료','보완 필요','해당 없음'].map(x=>[x,x]))+input(item.id+'proof','증빙 문서번호·보관 위치 또는 제외 사유')+input(item.id+'action','차이점과 보완 조치','area')+'<div class="row">'+input(item.id+'owner','보완 담당(직위·팀)')+input(item.id+'due','보완 기한','date')+'</div></div>';
  $('auditItems').append(node);
  const status=node.querySelector('[data-status]');status.textContent=' · '+auditStatus(a);
  for(const prop of ['state','proof','action','owner','due']){const box=$(item.id+prop);box.value=a[prop];box.oninput=()=>{a[prop]=box.value;saveLocal(key,record);status.textContent=' · '+auditStatus(a);counts();};}
 }
 counts();
 downloadable(()=>['감사 대비 자체점검표·보완계획',fieldNames[field]+' / 대상기간 '+(record.period||'미입력')+' / 점검 공문 '+(record.notice||'미입력'),$('counts').textContent,'증빙 색인 및 상태',...items.map((i,n)=>{const a=record.items[i.id];return (n+1)+'. '+i.title+' · '+auditStatus(a)+'\n증빙 또는 제외 사유 · '+(a.proof||'미기재')+'\n근거 자료 · '+source(i.ref).url;}),'보완·재확인 목록',...items.filter(i=>!['해당 없음','확인 완료'].includes(auditStatus(record.items[i.id]))).map(i=>{const a=record.items[i.id];return i.title+' / '+(a.action||'조치 미정')+' / '+(a.owner||'담당 미정')+' / '+(a.due||'기한 미정');}),'직원 모의 질문과 확인 포인트',...items.map(i=>i.question+'\n'+i.answer),'이 표는 기관 자체점검용입니다. 실제 점검 공문과 관할 기관의 요구목록을 함께 확인하세요.'].join('\n\n'));
}
function review(){
 const key=field+'.review', r=recall(key,{name:'',gate:'확인 전',basis:'',decision:'',rows:criteria.map(()=>({level:'',evidence:''}))});
 $('work').innerHTML=title('프로포절 모의 심의','적격 여부와 사업의 질을 나누어 검토합니다. 아래 100점 배점은 내부 연습용으로, 실제 공모에는 해당 공고의 기준을 적용하세요.')+'<div class="box stack">'+samplePicker('reviewSample')+'<div class="row">'+input('subject','심의 사업명')+select('gate','신청자격·필수서류 확인',['확인 전','충족','미충족'].map(x=>[x,x]))+'</div>'+input('gateBasis','적격 판단 근거 · 공고 조항·서류')+'</div><div class="box"><h3>근거 기반 평정</h3><p class="meta">0점 근거 없음 · 1점 계획 제시 · 2점 실행방법 확인 · 3점 검증 가능한 증빙 확인. 평정 이유를 적어야 집계됩니다.</p><div id="rubrics"></div></div><div class="box stack"><h3>심의 기록</h3><div id="assessment" class="note" role="status"></div>'+input('decision','위원 종합의견과 보완 조건','area')+storeNote()+actionButtons()+'</div>';
 function rows(){return criteria.map(([name,weight,question,action],i)=>({name,weight,question,action,...r.rows[i]}));}
 function score(){const result=assessment(rows());let status=r.gate==='충족'&&r.basis.trim()?'적격 근거 기록':'적격 확인 필요';if(r.gate==='미충족')status='적격 요건 미충족';$('assessment').textContent=status+' · '+(result.complete?'연습용 총점 '+result.earned+' / 100점':'근거 작성 '+result.assessed+' / '+criteria.length+'항목 · 전체 평정 후 총점 표시');}
 for(const [i,c] of criteria.entries()){
  const n=document.createElement('div');n.className='mini';n.innerHTML='<h4>'+c[0]+' · '+c[1]+'점</h4><p>'+c[2]+'</p><div class="row">'+select('level'+i,'평정',[['','미평정'],[0,'0 · 근거 없음'],[1,'1 · 계획 제시'],[2,'2 · 방법 확인'],[3,'3 · 증빙 확인']])+input('ev'+i,'판단 근거·보완 사유')+'</div>';$('rubrics').append(n);
  for(const [id,k] of [['level','level'],['ev','evidence']]){const b=$(id+i);b.value=r.rows[i][k];b.oninput=()=>{r.rows[i][k]=b.value;saveLocal(key,r);score();};}
 }
 $('reviewSampleUse').onclick=()=>{
  if((r.name||r.decision)&&!confirm('현재 심의 기록을 가상 샘플로 바꿀까요?'))return;
  const c=sampleBank(field)[Number($('reviewSampleIndex').value)];
  const sampleRows=[
   {level:'2',evidence:'가상 면담 단서 · '+c.voice+' / 참여자에게 다시 확인할 날짜를 보완할 것.'},
   {level:'1',evidence:'계획된 활동 · '+c.stages.join(', ')+' / 협력 역할 수락 기록은 미첨부.'},
   {level:'2',evidence:'확인 방법 · '+c.measure+' / 중도 불참자의 처리 기준은 확인 필요.'},
   {level:'2',evidence:c.item+' '+c.price+'원 × '+c.planned+'명 / 가격 근거 확인 필요.'},
   {level:'2',evidence:c.lesson}
  ];saveLocal(key,{name:'[가상 심의] '+c.name,gate:'확인 전',basis:'교육용 사례. 실제 공고와 신청자격 자료 없음.',rows:sampleRows,decision:'보완 의견 · '+c.lesson+' 협력기관 역할과 중도 불참 시 평가 기준을 확인한 뒤 다시 논의한다.'});review();};
 const proposal=recall(field+'.proposal',{});if(!r.name&&proposal.name)r.name=proposal.name;
 for(const [id,k] of [['subject','name'],['gate','gate'],['gateBasis','basis'],['decision','decision']]){const b=$(id);b.value=r[k];b.oninput=()=>{r[k]=b.value;saveLocal(key,r);score();};}score();
 downloadable(()=>['사업 모의 심의서',r.name||'사업명 미입력','살피소 내부 연습용 기준 / '+$('assessment').textContent,'적격 판단 근거 · '+(r.basis||'미작성'),...rows().map(x=>x.name+' ('+x.weight+'점)\n평정 '+(x.level===''?'미평정':x.level+'/3')+' / '+(x.evidence||'근거 미작성')),'다음 보완 사항',...assessment(rows()).actions,'위원 의견',r.decision||'미작성'].join('\n\n'));
}
function samplePicker(id){
 return '<div class="samplebar">'+select(id+'Index',fieldNames[field]+' 가상 샘플 10종',sampleBank(field).map((x,i)=>[i,x.name]))+btn(id+'Use','선택한 예시 적용')+'</div>';
}
function proposal(){
 const key=field+'.proposal', initial={name:'',funder:'',need:'',target:'',resources:'',activity:'',product:'',change:'',measure:'',risk:'',unit:'',amount:'',times:''};
 const r={...initial,...recall(key,{})};
 const prompts={
 elder:['어르신이 직접 말한 불편과 함께 확인한 지역 근거','예: 외출이 줄어든 어르신의 자발적 외출 선택 증가','예: 기준선과 종료 시점의 주간 외출 횟수, 당사자 면담'],
 disability:['당사자가 표현한 불편과 확인한 환경적 장벽','예: 활동에서 당사자의 선호가 실제 반영되는 기회 증가','예: 선택 표현과 반영 여부를 개별 지원 기록에서 전후 비교']
 }[field];
 const labels=[['name','사업명'],['funder','공모기관·공고명'],['need','현장 필요와 당사자 근거','area',prompts[0]],['target','참여 대상·선정 방법'],['resources','투입 자원·협력 주체'],['activity','세부 활동과 일정','area'],['product','산출 목표 · 단위와 횟수'],['change','기대하는 변화','area',prompts[1]],['measure','성과 측정·분모·시점','area',prompts[2]],['risk','접근성·중단 위험과 대안','area']];
 $('work').innerHTML=title('프로포절 설계','당사자의 필요에서 측정할 변화까지 연결해 공모 신청의 논리를 검토합니다.')+'<div class="box stack">'+samplePicker('proposalSample')+'<p class="note" id="sampleState"></p>'+labels.map(([id,label,kind,ph])=>input(id,label,kind,ph)).join('')+'<h3>세목별 예산 산출</h3>'+input('budgetItem','산출 항목명','text','예: 쉬운 글 활동지 인쇄')+'<div class="filters">'+[['unit','단가(원)'],['amount','수량'],['times','횟수']].map(([k,l])=>input(k,l,'number')).join('')+'</div><div id="extraCosts"></div><div>'+btn('addCost','예산 항목 추가')+'</div><p id="amountResult" class="note"></p>'+storeNote()+'</div><div class="box"><h3>사업 논리모형</h3><div id="logic" class="logic"></div><div class="actions"><a class="button" id="toGrant" href="/inae1/care/practice-desk.html?from=proposal">공모 신청서로 옮기기</a><a class="button" href="#review">이 사업 모의 심의</a><a class="button" href="#data">실적 분석</a></div>'+actionButtons()+'</div>';
 const stages=[['투입','resources'],['활동','activity'],['산출','product'],['성과','change'],['측정','measure']];
 r.extraCosts??=[];const budget=()=>costTable([{title:r.budgetItem||'',unit:r.unit,amount:r.amount,times:r.times},...r.extraCosts]);
 $('sampleState').textContent=r.demo?'가상 샘플을 편집 중입니다.':'';
 $('proposalSampleUse').onclick=()=>{if((r.name||r.need)&&!confirm('현재 설계를 선택한 교육용 가상 샘플로 바꿀까요?'))return;saveLocal(key,projectExample(field,Number($('proposalSampleIndex').value)));proposal();applyLayout();};
 if(r.demo)$('sampleState').append(buttonEl('실제 사업 새로 쓰기',()=>{if(confirm('연습 설계를 비우고 실제 사업 작성을 시작할까요?')){saveLocal(key,{});proposal();applyLayout();}}));
 function amount(){const x=budget();return x.errors.length?x.errors.join(' '):x.lines.length?x.lines.join('\n')+'\n합계 '+number(x.total)+'원':'예산 항목을 입력하세요.';}
 function extras(){
  $('extraCosts').replaceChildren();
  r.extraCosts.forEach((x,i)=>{const container=document.createElement('div');container.className='mini stack';container.innerHTML=input('costTitle'+i,'항목명')+'<div class="row">'+['단가(원)','수량','횟수'].map((l,j)=>input('cost'+i+'_'+j,l,'number')).join('')+'</div>';
   for(const [id,k] of [['costTitle'+i,'title'],['cost'+i+'_0','unit'],['cost'+i+'_1','amount'],['cost'+i+'_2','times']]){const b=container.querySelector('#'+id);b.value=x[k];if(b.type==='number'){b.min=0;b.step=1;}b.oninput=()=>{x[k]=b.value;saveLocal(key,r);draw();};}
   container.append(buttonEl('이 항목 빼기',()=>{r.extraCosts.splice(i,1);saveLocal(key,r);extras();draw();}));$('extraCosts').append(container);
  });
 }
 $('addCost').onclick=()=>{r.extraCosts.push({title:'',unit:'',amount:'',times:''});saveLocal(key,r);extras();};
 extras();
 $('toGrant').href='/inae1/care/practice-desk.html?from=proposal&field='+field;
 function draw(){$('logic').innerHTML=stages.map(([l,k])=>'<div><b>'+l+'</b><span>'+esc(r[k]||'입력 필요')+'</span></div>').join('');$('amountResult').textContent=amount();}
 for(const k of [...Object.keys(initial),'budgetItem']){const b=$(k);b.value=r[k]||'';if(b.type==='number'){b.min=0;b.step=1;}b.oninput=()=>{r[k]=b.value;saveLocal(key,r);draw();};}draw();
 downloadable(()=>['프로포절 설계서',(r.demo?'가상 샘플 · ':'')+fieldNames[field],...labels.map(([k,l])=>l+'\n'+(r[k]||'[입력 필요]')),'세목별 예산과 합계\n'+amount(),'사업 논리모형',...stages.map(([l,k])=>l+' · '+(r[k]||'[입력 필요]'))].join('\n\n'));
}
import {analyze,columns,division} from './metrics.mjs';
const number=n=>n.toLocaleString('ko-KR');
function dataView(){
 const key=field+'.data',r=recall(key,{raw:'',name:'',demo:false});if(!r.name){const p=recall(field+'.proposal',{});if(!p.demo)r.name=p.name||'';}
 $('work').innerHTML=title('사업 데이터 분석','월별 집계값을 붙여넣으면 전체 분자·분모를 합산해 비율을 계산합니다. 표와 그래프에서 기간별·누적 실적을 함께 확인하세요.')+'<div class="box stack">'+samplePicker('dataSample')+input('dataName','사업명')+'<div class="spread"><h3>월별 집계 입력</h3></div><p>'+columns.join(' / ')+'</p><label>같은 순서로 쉼표 또는 탭으로 구분해 입력<textarea id="csv" rows="5" placeholder="예: 3월,20,18,200000,180000,18,15,12"></textarea></label><p class="meta">각 기간은 한 줄로 입력하세요. 금액은 원 단위 숫자만 쓰고, 기간끼리 중복되지 않게 나누세요. 연인원은 같은 사람이 여러 번 참여하면 그 횟수만큼 집계합니다.</p>'+storeNote()+'</div><div class="box"><h3>지표와 계산식</h3><div id="metrics" aria-live="polite"></div><div id="bars"></div><div class="actions"><a class="button" href="#promotion">이 실적으로 홍보문 작성</a></div>'+actionButtons()+'</div>';
 const raw=$('csv');$('dataName').value=r.name;raw.value=r.raw;
 function format(){const a=analyze(r.raw);return ['사업 실적 분석표',r.demo?'가상 연습 데이터':fieldNames[field],r.name||'사업명 미입력',...a.metrics.map(([label,n,d,f])=>label+'  '+division(n,d)+'\n'+f+' × 100 = '+number(n)+' ÷ '+number(d)+' × 100'),'기간별 원자료',columns.join(' / '),...a.rows.map(x=>[x.period,...x.vals.map(number)].join(' / ')),'응답률과 긍정 응답률의 분모가 다릅니다. 참여 연인원을 고유 참여자 수로 환산하지 않습니다.'].join('\n\n');}
 function draw(){
 const a=analyze(r.raw);$('export').disabled=Boolean(a.errors.length);$('bars').replaceChildren();
 if(a.errors.length){$('metrics').innerHTML='<p>'+a.errors.map(esc).join('<br>')+'</p>';return;}
 $('metrics').innerHTML=(r.demo?'<p class="call">가상 연습 데이터입니다.</p>':'')+'<div class="gridcards">'+a.metrics.map(([label,n,d,f])=>'<div class="mini"><span>'+label+'</span><div class="score">'+division(n,d)+'</div><small>'+f+' × 100<br>'+number(n)+' ÷ '+number(d)+(d?' × 100':' · 분모가 0')+'</small></div>').join('')+'</div>';
 const max=Math.max(1,...a.rows.map(x=>Math.max(x.vals[0],x.vals[1])));
 $('bars').innerHTML='<h3>기간별 계획·실제 참여 연인원</h3><div class="chart">'+a.rows.map(x=>'<div class="chartrow"><b>'+esc(x.period)+'</b>'+[0,1].map(i=>'<div><span>'+['계획','실제'][i]+' '+number(x.vals[i])+'명</span><i style="width:'+((x.vals[i]/max)*100)+'%" class="b'+i+'"></i></div>').join('')+'</div>').join('')+'</div>';}
 function save(){r.name=$('dataName').value;r.raw=raw.value;saveLocal(key,r);draw();}
 raw.oninput=save;$('dataName').oninput=save;$('dataSampleUse').onclick=()=>{if(r.raw.trim()&&!confirm('현재 분석 입력을 선택한 가상 데이터로 바꿀까요?'))return;const sample=dataExample(field,Number($('dataSampleIndex').value));r.demo=true;$('dataName').value=sample.name;raw.value=sample.raw;save();};
 const actual=buttonEl('실제 자료로 새로 입력',()=>{if(r.raw.trim()&&!confirm('현재 분석표를 비우고 실제 자료를 입력할까요?'))return;r.demo=false;raw.value='';const project=recall(field+'.proposal',{});$('dataName').value=project.demo?'':project.name||'';save();raw.focus();});$('dataSampleUse').after(actual);
 draw();downloadable(format);
}
function buttonEl(t,action){const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=action;return b;}
function promotion(){
 const key=field+'.pr',r=recall(key,{name:'',body:'',audience:'',cta:'',channel:'기관 소식',include:false});
 const d=recall(field+'.data',{raw:''}),a=analyze(d.raw||'');const can=!a.errors.length&&!d.demo&&Boolean(d.name?.trim());
 if(!r.name)r.name=recall(field+'.proposal',{}).name||d.name||'';
 $('work').innerHTML=title('기관 홍보문 작성','실제로 확인한 활동과 수치로 기관 소식, 릴스 대본, 카드뉴스 문안을 만듭니다.')+'<div class="box stack">'+samplePicker('prSample')+select('channel','홍보 형식',['기관 소식','릴스 30초','카드뉴스 4장'].map(x=>[x,x]))+input('prName','사업명')+input('audience','전할 대상','text','예: 서비스를 알아보는 가족, 지역 실무자')+input('body','실제로 한 활동·확인된 변화','area','개인 식별정보를 제외하고 확인한 사실만 입력하세요.')+input('call','독자에게 안내할 다음 행동','text','예: 다음 교육 일정은 센터 공지에서 확인하세요.')+'<label class="checks"><input type="checkbox" id="include">분석표의 실제 참여 연인원과 설문 응답 기반 지표 포함</label><span class="meta" id="metricInfo"></span>'+storeNote()+'</div><div class="box"><h3>채널별 문안</h3><div id="publicText" class="result"></div>'+actionButtons()+'</div>';
 for(const [id,k] of [['channel','channel'],['prName','name'],['audience','audience'],['body','body'],['call','cta']]){$(id).value=r[k];$(id).oninput=()=>{r[k]=$(id).value;saveLocal(key,r);draw();};}
 $('prSampleUse').onclick=()=>{if((r.body||r.cta)&&!confirm('현재 문안을 가상 예시로 바꿀까요?'))return;const i=Number($('prSampleIndex').value),c=sampleBank(field)[i];saveLocal(key,{...r,name:'[가상 예시] '+c.name,audience:c.target,body:'교육용 가상 사례입니다. '+c.stages.slice(0,2).join(', ')+' 활동을 진행했습니다. 참여자가 원하는 지원을 확인하기 위해 '+c.measure+' 방법을 사용했습니다.',cta:'우리 기관에서는 어떤 방식으로 당사자의 의견을 확인하는지 함께 이야기해 주세요.',include:false});promotion();applyLayout();};
 function available(){return can&&r.name.trim()===d.name.trim();}
 function content(){const summary=r.include&&available()?['총 참여 '+number(a.total[1])+'연인원.',a.total[5]?'설문 응답 '+number(a.total[5])+'건 중 긍정 응답 '+number(a.total[6])+'건('+division(a.total[6],a.total[5])+').':''].filter(Boolean).join(' '):'';
 const parts=[r.name,r.body,summary,r.cta].filter(Boolean);
 if(r.channel==='카드뉴스 4장')return ['1장 · 표지\n'+r.name,'2장 · 현장 이야기\n'+r.body,'3장 · '+(summary?'확인한 실적\n'+summary:'함께 생각할 질문\n이 활동에서 여러분이 더 알고 싶은 점은 무엇인가요?'),'4장 · 참여 안내\n'+(r.cta||'[문의·다음 행동 입력]')].join('\n\n');
 if(r.channel==='릴스 30초')return ['0–3초 · 첫 자막\n'+r.name+' 현장에서는 어떤 일이 있었을까요?','3–16초 · 현장 설명\n'+r.body,'16–24초 · '+(summary||'활동의 핵심 장면을 자막으로 보여 주세요.'),'24–30초 · 마무리\n'+(r.cta||'[다음 행동 입력]')].join('\n\n');
 return [parts[0],r.audience? r.audience+'에게 전합니다.':'',...parts.slice(1)].filter(Boolean).join('\n\n');}
 function draw(){$('include').disabled=!available();$('include').checked=Boolean(r.include&&available());$('metricInfo').textContent=available()?'분석표의 사업명과 일치합니다.':d.demo?'가상 연습 데이터는 홍보 실적으로 가져오지 않습니다.':'같은 이름으로 작성한 실제 사업 분석표가 있을 때 불러올 수 있습니다.';const ready=r.name.trim()&&r.body.trim();$('publicText').textContent=ready?content():'사업명과 확인된 활동을 입력하면 문안이 표시됩니다.';$('export').disabled=!ready;}
 $('include').onchange=()=>{r.include=$('include').checked;saveLocal(key,r);draw();};draw();downloadable(()=>[r.channel+' 홍보 초안',content(),'게시 전 확인 · 실적 근거, 사진·영상 사용 동의 범위, 문의처를 확인하세요.'].join('\n\n'));
}
function applyLayout(){
 const work=$('work');work.dataset.mode=view;work.querySelectorAll(':scope > .mobileSteps').forEach(n=>n.remove());
 if(!['proposal','data','teaching','promotion','sources','audit','review'].includes(view))return;
 let cards=[...work.querySelectorAll(':scope > .box')];
 if(view==='audit' && cards.length===2)cards[0].append($('auditItems'));
 if(view==='review' && cards.length===3){cards[0].append(cards[1]);cards=[cards[0],cards[2]];}
 if(cards.length!==2)return;
 cards[0].classList.add('inputPane');cards[1].classList.add('resultPane');
 const nav=document.createElement('div');nav.className='mobileSteps';nav.setAttribute('role','group');nav.setAttribute('aria-label','작업 단계');
 function set(i){work.dataset.step=i?'result':'input';[...nav.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));}
 const labels={sources:['자료 찾기','검토서 보기'],audit:['항목 점검','증빙 색인'],review:['심의 입력','심의 결과']}[view]||['입력·선택','결과 보기'];
 for(const [i,t] of labels.entries())nav.append(buttonEl(t,()=>set(i)));
 cards[0].before(nav);const advance=buttonEl(labels[1],()=>{set(1);nav.scrollIntoView?.({block:'start'});nav.children[1].focus({preventScroll:true});});advance.className='advance';cards[0].append(advance);set(0);
}
const menus=[
 ['casebook','현장 교육',[['casebook','대표 사례'],['cases','사례 슈퍼비전'],['teaching','강의 설계']]],
 ['sources','정책·규정',[['sources','정책·운영규정']]],
 ['audit','감사 대비',[['audit','감사 대비']]],
 ['proposal','사업 설계·분석',[['proposal','프로포절'],['data','데이터 분석'],['review','모의 심의']]],
 ['exchange','자료 나눔·홍보',[['exchange','동료 자료실'],['promotion','기관 홍보문']]]
];
views.push('casebook','proposal','data','promotion');
function route(){
 const params=new URLSearchParams(location.search);field=Object.hasOwn(fieldNames,params.get('field'))?params.get('field'):'elder';
 const requested=location.hash.slice(1);view=views.includes(requested)?requested:'casebook';
 $('spotTitle').textContent=field==='elder'?'방문일지 한 건이 월 실적과 일치하는지 설명할 수 있나요?':'당사자의 선택이 실제 지원에 반영된 기록을 찾을 수 있나요?';
 const picker=$('toolPicker');
 if(!picker.options.length) picker.innerHTML=menus.map(([,label,items])=>'<optgroup label="'+label+'">'+options(items)+'</optgroup>').join('')+'<optgroup label="문서 작성"><option value="desk">문서 작성실</option></optgroup>';
 picker.value=view;
 picker.onchange=()=>{if(picker.value==='desk')location.assign('/inae1/care/practice-desk.html?field='+field);else location.hash=picker.value;};
 const group=menus.find(m=>m[2].some(([id])=>id===view));
 for(const b of document.querySelectorAll('[data-field]'))b.setAttribute('aria-pressed',String(b.dataset.field===field));
 $('modules').innerHTML=menus.map(([first,t])=>'<a href="#'+first+'" '+(group[0]===first?'aria-current="page"':'')+'>'+t+'</a>').join('');
 $('subnav').innerHTML=group[2].length>1?group[2].map(([id,t])=>'<a href="#'+id+'" '+(id===view?'aria-current="page"':'')+'>'+t+'</a>').join(''):'';
 $('subnav').hidden=group[2].length===1;
 $('currentField').textContent=fieldNames[field]+' 분야';document.querySelector('.headTool').href='/inae1/care/practice-desk.html?field='+field;
 ({casebook:()=>openCasebook({root:$('work'),field,fieldName:fieldNames[field],esc,recall,remember,downloadable,referenceList}),cases,teaching,sources,audit,review,proposal,data:dataView,promotion,exchange:()=>openExchange({root:$('work'),field,fieldName:fieldNames[field],esc})})[view]();applyLayout();
}
for(const b of document.querySelectorAll('[data-field]'))b.onclick=()=>{if(field===b.dataset.field)return;const u=new URL(location.href);u.searchParams.set('field',b.dataset.field);history.pushState(null,'',u);route();};
document.querySelector('.skip').onclick=e=>{e.preventDefault();$('work').focus();$('work').scrollIntoView?.({block:'start'});};
window.addEventListener('popstate',route);window.addEventListener('hashchange',route);route();
if(location.hash==='#audit')$('work').scrollIntoView?.({block:'start'});
