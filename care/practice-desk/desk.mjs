import {types,fields,makeDraft,checkDraft} from './documents.mjs';

import {sampleBank,reportExample} from '../practice/examples.mjs';
import {costTable} from '../practice/budget.mjs';
const query=new URLSearchParams(location.search);
const sector=query.get('field')==='disability'?'disability':'elder';
const get=id=>document.getElementById(id);
const data=new Map();
const draft=get('draft');
const form=get('inputForm');
const keyFor=id=>'salpiso.practice-desk.v1.'+(sector==='disability'?'disability.':'')+id;
let active;
const validOutput=()=>draft.value.trim().length>0;
function notify(text){get('notice').textContent=text;}
function blank() {
  return {values:{}, text:'', example:false, stale:false, edited:false, dirty:false, stamp:''};
}
function load(id) {
  if(data.has(id)) return data.get(id);
  let item=blank();
  try{
    const saved=JSON.parse(localStorage.getItem(keyFor(id))||'null');
    if(saved&&typeof saved.text==='string'&&saved.values&&typeof saved.values==='object'){
      item={...item,...saved,dirty:false};
    }else if(sector==='elder'){
      const old=JSON.parse(localStorage.getItem('salpiso_'+id)||'null');
      if(old&&typeof old==='object'){
        item.values=Object.fromEntries(types[id].fields.filter(k=>typeof old[k]==='string').map(k=>[k,old[k]]));
        item.text=typeof old._result==='string'&&!old._result.startsWith('정보를 입력하고')?old._result:'';
      }
    }
  }catch{}
  data.set(id,item);
  return item;
}
function updateButtons(){
  for(const id of ['word','text','print','copy','check']) get(id).disabled=!validOutput();
  get('changed').hidden=!(validOutput()&&data.get(active).stale);
}
function resetReview(){
  get('review').hidden=true;
  get('clipStatus').textContent='';
  get('manualCopy').hidden=true;
  get('manualCopy').value='';
}
function render(id) {
  active=id;
  const entry=load(id), spec=types[id];
  for(const link of get('types').children) link.setAttribute('aria-current',String(link.dataset.type===id));
  get('typeSelect').value=id;
  get('title').textContent=spec.title;
  get('subtitle').textContent=spec.summary;
  const grid=document.createElement('div');grid.className='grid';
  for(const key of spec.fields){
    const [name,kind,hint]=fields[key];
    const label=document.createElement('label');
    const required=spec.required.includes(key);
    label.textContent=name+(required?' *':'');
    const input=document.createElement(kind==='area'?'textarea':kind==='choice'?'select':'input');
    input.name=key;input.required=required;
    if(kind==='area'){label.className='wide';input.rows=2;}
    else if(kind==='choice'){
      for(const value of hint) input.add(new Option(value,value));
    }else{
      input.type=kind;
      if(kind==='number'){input.min=key==='sessions'?'1':'0';input.step='1';input.max='9007199254740991';input.inputMode='numeric';}
    }
    if(kind!=='choice') input.placeholder=hint;
    input.value=entry.values[key]??(kind==='choice'?hint[0]:'');
    label.append(input);grid.append(label);
  }
  get('fields').replaceChildren(grid);
  draft.value=entry.text;
  resetReview();get('ai').open=false;updateButtons();
  notify(entry.dirty?'이 화면에 편집 중인 내용이 있습니다.':entry.stamp?'이 기기에 저장한 문서를 불러왔습니다.':'');
}
function values(){return Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,String(v).trim()]));}
function setExample(){
  const entry=data.get(active);
  if((entry.text||Object.values(values()).some(v=>v&&v!=='예정'))&&!confirm('작성 중인 화면을 가상 예시로 바꿀까요?')) return;
  const sample=reportExample(sector,Number(get('documentSample').value));
  if(active==='official')sample.name+=' 협조 요청';
  data.set(active,{...blank(),values:sample,text:makeDraft(active,sample,true),example:true,dirty:true,stamp:entry.stamp});
  render(active);notify('가상 예시를 불러왔습니다. 기관의 실제 자료로 바꿔 활용하세요.');
}
form.addEventListener('input',()=>{
  const entry=data.get(active);
  entry.values=values();entry.stale=Boolean(entry.text);entry.dirty=true;
  resetReview();updateButtons();notify('변경 사항이 있습니다.');
});
draft.addEventListener('input',()=>{
  const entry=data.get(active);
  entry.text=draft.value;entry.edited=true;entry.dirty=true;
  resetReview();updateButtons();notify('작성 결과를 수정했습니다. 저장하면 다음에 이어서 쓸 수 있습니다.');
});
form.addEventListener('submit',e=>{
  e.preventDefault();
  const entry=data.get(active), v=values();
  const empty=types[active].required.find(k=>!v[k]);
  if(empty){form.elements[empty].focus();notify(fields[empty][0]+' 항목을 입력해 주세요.');return;}
  if(entry.edited&&entry.text&&!confirm('입력한 항목으로 초안을 다시 만들까요? 본문에서 직접 수정한 내용이 대체됩니다.')) return;
  Object.assign(entry,{values:v,text:makeDraft(active,v,entry.example),stale:false,dirty:true,edited:false});
  draft.value=entry.text;resetReview();updateButtons();notify('초안을 만들었습니다. 작성 결과에서 바로 수정할 수 있습니다.');
  draft.focus();
});
get('save').onclick=()=>{
  const entry=data.get(active);
  try{
    const latest=JSON.parse(localStorage.getItem(keyFor(active))||'null');
    if((latest?.stamp||'')!==entry.stamp&&!confirm('다른 화면에서 저장본이 바뀌었습니다. 현재 문서로 덮어쓸까요?')) return;
    const stamp=new Date().toISOString();
    const snapshot={values:values(),text:draft.value,example:entry.example,stale:entry.stale,edited:entry.edited,stamp};
    localStorage.setItem(keyFor(active),JSON.stringify(snapshot));
    Object.assign(entry,snapshot,{dirty:false});notify('이 기기의 현재 브라우저에 저장했습니다.');
  }catch{notify('저장 공간을 사용할 수 없습니다. 작성 결과를 Word 또는 TXT로 받아 보관하세요.');}
};
get('clear').onclick=()=>{
  if(!confirm('이 문서 종류의 입력값, 작성 결과, 이 기기의 저장본을 비울까요?')) return;
  try{if(sector==='elder')localStorage.removeItem('salpiso_'+active);localStorage.removeItem(keyFor(active));}
  catch{notify('저장본에 접근할 수 없어 비우기를 중단했습니다.');return;}
  data.set(active,blank());render(active);notify('선택한 문서를 비웠습니다.');
};
get('example').onclick=setExample;
get('check').onclick=()=>{
  const entry=data.get(active);
  const issues=checkDraft(active,values(),draft.value,entry.example);
  if(entry.stale) issues.unshift('입력 항목의 변경 사항을 현재 본문과 대조하세요.');
  const review=get('review');review.replaceChildren();
  const title=document.createElement('strong');title.textContent=issues.length?'확인할 사항 '+issues.length+'건':'자동 점검 항목에서 누락·수치 이상을 찾지 못했습니다.';
  review.append(title);
  if(issues.length){
    const list=document.createElement('ul');for(const issue of issues){const li=document.createElement('li');li.textContent=issue;list.append(li);}
    review.append(list);
  }
  const note=document.createElement('div');note.textContent='제출 전에는 기관 양식, 실제 증빙, 적용 지침을 원문과 대조하세요.';review.append(note);review.hidden=false;
};
function download(blob,extension){
  const a=document.createElement('a');const url=URL.createObjectURL(blob);
  a.href=url;a.download='살피소_'+types[active].title+'_'+(values().name||'문서').replace(/[\\/:*?"<>|\r\n]/g,' ').slice(0,65)+'.'+extension;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
get('word').onclick=async()=>{
  const text=draft.value;
  try{const {wordFile}=await import('./word.mjs');download(new Blob([wordFile(text)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),'docx');}
  catch{get('review').textContent='Word 파일을 준비하지 못했습니다. 새로고침 후 다시 시도하거나 TXT로 받으세요.';get('review').hidden=false;}
};
get('text').onclick=()=>download(new Blob(['\ufeff',draft.value],{type:'text/plain;charset=utf-8'}),'txt');
function paper(){
  const [first,...rest]=draft.value.split('\n');const title=document.createElement('strong');title.textContent=first;
  get('paper').replaceChildren(title,document.createTextNode(rest.join('\n')));
}
window.addEventListener('beforeprint',paper);
get('print').onclick=()=>{paper();window.print();};
get('copy').onclick=async()=>{
  const prompt=['아래 '+types[active].title+'를 사회복지기관 실무자 관점에서 검토해 주세요.','제공한 수치·사실·발언은 보존하세요. 근거가 없는 실적과 법령은 추가하지 말고 확인할 질문으로 남겨 주세요. 누락·수치 불일치·어색한 표현을 짚고, 수정한 문서 전문을 한국어로 작성해 주세요.','',draft.value].join('\n');
  try{
    await navigator.clipboard.writeText(prompt);
    get('clipStatus').textContent='복사했습니다. ChatGPT를 열어 대화창에 붙여넣으세요.';
  }catch{
    const box=get('manualCopy');box.hidden=false;box.value=prompt;box.focus();box.select();get('clipStatus').textContent='아래 선택된 요청문을 길게 눌러 복사하세요.';
  }
};
window.addEventListener('beforeunload',e=>{if([...data.values()].some(x=>x.dirty)){e.preventDefault();e.returnValue='';}});
const nav=get('types'),select=get('typeSelect');
for(const [id,spec] of Object.entries(types)){
  const button=document.createElement('button');button.type='button';button.dataset.type=id;button.innerHTML=`<svg class="choice-art" aria-hidden="true" focusable="false" viewBox="0 0 64 64" width="64" height="64"><use href="/inae1/care/activity-studio/menu-art.svg#${id}"></use></svg>`;
  const text=document.createElement('span');text.textContent=spec.title;button.append(text);
  button.onclick=()=>{
    render(id);
    if(window.matchMedia('(max-width: 850px)').matches){
      const title=get('title');
      title.tabIndex=-1;
      title.focus({preventScroll:true});
      title.scrollIntoView({block:'start'});
    }
  };
  nav.append(button);select.add(new Option(spec.title,id));
}
select.onchange=()=>render(select.value);
const sampleSelect=get('documentSample');
for(const c of sampleBank(sector))sampleSelect.add(new Option(c.name,String(c.index)));
if(query.has('field')||query.get('from')==='proposal'){
 const link=document.querySelector('.top a:last-child');
 link.href='/inae1/care/practice-center.html?field='+sector;
 link.textContent='실무센터';
}
render(query.get('from')==='proposal'?'grant':'plan');
if(query.get('from')==='proposal'){
  let proposal;
  try{proposal=JSON.parse(localStorage.getItem('salpiso.practitioner.v1.'+sector+'.proposal')||'null');}catch{}
  if(proposal){
    const importButton=document.createElement('button');importButton.type='button';importButton.textContent='설계 내용 가져오기';get('example').before(importButton);
    importButton.onclick=()=>{
      const entry=load('grant');
      if((entry.text||Object.values(entry.values).some(Boolean))&&!confirm('설계 내용을 현재 공모 신청서 입력 항목에 반영할까요? 기존 저장본은 저장 버튼을 눌러야 바뀝니다.'))return;
      const costs=costTable([{title:proposal.budgetItem||'',unit:proposal.unit,amount:proposal.amount,times:proposal.times},...(proposal.extraCosts||[])]);
      const v={...entry.values,name:proposal.name||'',funder:proposal.funder||'',target:proposal.target||'',purpose:proposal.need||'',activities:[proposal.resources,proposal.activity,proposal.product].filter(Boolean).join('\n'),outcomes:[proposal.change,proposal.measure].filter(Boolean).join('\n'),basis:costs.lines.join('\n'),budget:costs.lines.length&&!costs.errors.length?String(costs.total):''};
      Object.assign(entry,{values:v,stale:Boolean(entry.text),dirty:true,example:Boolean(proposal.demo)});render('grant');notify('설계 내용을 반영했습니다. 기관명·공고 요건을 확인한 뒤 초안을 만드세요.');importButton.remove();
    };
  }
}
