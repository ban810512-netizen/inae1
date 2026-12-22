import { categories, activities, monthlyThemes, communicationCards } from './content.mjs';
import { mountGame } from './games.mjs?v=20261203-mobile2';
import { escapeHTML as e, levelNames, modeNames, koreaDate, categoryOf, seedFor, guideMarkup, worksheetMarkup } from './shared.mjs';
import '../activity-guide.mjs?v=20261203-public1';

const PREFIX = 'salpiso.activity.v1.';
const $ = s => document.querySelector(s);
const getActivity = id => activities.find(a => a.id === id);
let storageAvailable = true;
function readStore(key, fallback) {
  try { const value = JSON.parse(localStorage.getItem(PREFIX + key) || 'null'); return value ?? fallback; }
  catch { storageAvailable = false; return fallback; }
}
function writeStore(key, value) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
  catch { storageAvailable = false; showStorageWarning(); return false; }
}
const storedPrefs = readStore('preferences', {});
const prefs = storedPrefs && typeof storedPrefs === 'object' && !Array.isArray(storedPrefs) ? storedPrefs : {};
const now = koreaDate();
const todayMonth = Number(now.slice(5,7));
const todayYear = Number(now.slice(0,4));
const state = {
  view: ['library','today','calendar','cards','records'].includes(prefs.view) ? prefs.view : 'library',
  category: categories.some(c => c.id === prefs.category) ? prefs.category : 'all',
  q: typeof prefs.q === 'string' ? prefs.q.slice(0,100) : '',
  duration: ['all','10','15','20'].includes(prefs.duration) ? prefs.duration : 'all',
  difficulty: ['all','easy','normal','challenge'].includes(prefs.difficulty) ? prefs.difficulty : 'all',
  mode: ['all','one','group','family'].includes(prefs.mode) ? prefs.mode : 'all',
  favoritesOnly: prefs.favoritesOnly === true,
  large: prefs.large === true,
  filtersOpen: false,
  limit: 12, month: todayMonth, year: todayYear, cardGroup:'feeling', cardId:null,
  recordMonth: now.slice(0,7), todayOffset:0,
};
const savedFavorites = readStore('favorites', []);
const favorites = new Set(Array.isArray(savedFavorites) ? savedFavorites.filter(id => getActivity(id)) : []);
const selectedSheets = new Set();
let records = readStore('records', []);
records = Array.isArray(records) ? records.filter(r => r && typeof r.id==='string' && getActivity(r.activityId) && /^\d{4}-\d{2}-\d{2}$/.test(r.date)) : [];
let plans = readStore('plans', {});
plans = plans && typeof plans === 'object' && !Array.isArray(plans) ? plans : {};
let currentActivity = null, detailTab = 'guide', detailLevel = 'easy', manualStep = 0, detailSeed = 1, gameCleanup = null, toastTimer = null;
let lastActivityTrigger = null;
let activityStartReported = false;
const gameLabels = { memory:'생활물건 짝맞추기',wordsearch:'생활 낱말 찾기',market:'장바구니 계산',sequence:'하루 순서 정하기',sort:'모양 분류',bingo:'우리 이야기 빙고' };
const guidePath = id => '/inae1/care/activity-guides/' + encodeURIComponent(id) + '.html';
function dialogShareMarkup(a) {
  const url='https://salpiso-care.ban810512.chatgpt.site'+guidePath(a.id);
  return `<div class="ag-dialog-share" data-share-panel><p>활동 후 실제 참여 모습과 다음에 원하는 활동을 적어 보세요.</p><div class="ag-dialog-share-actions"><a class="ag-guide-link" href="${e(guidePath(a.id))}">진행안 페이지</a><button type="button" class="ag-share-button" data-guide-share data-share-title="${e(a.title+' · 살피소 활동 진행안')}" data-share-url="${e(url)}" data-share-text="${e(a.summary)}">링크 공유</button></div><p class="ag-share-status" data-share-status role="status" aria-live="polite" hidden></p><div class="ag-share-fallback" data-share-fallback hidden><label for="studio-share-url">공유할 진행안 주소</label><input id="studio-share-url" type="url" readonly value="${e(url)}" aria-label="복사할 활동 진행안 주소"><p>주소를 선택해 복사한 뒤 원하는 곳에 붙여 넣어 주세요.</p></div></div>`;
}
function reportActivityStart() {
  if(!currentActivity||activityStartReported)return;
  activityStartReported=true;
  window.dispatchEvent(new CustomEvent('salpiso:activity-start',{detail:{activityId:currentActivity.id,category:currentActivity.category,mode:currentActivity.game?'screen-game':'guided-activity'}}));
}

function showStorageWarning() {
  const el=$('#storage-warning');
  if(!storageAvailable){ el.hidden=false;el.textContent='현재 브라우저에 저장할 수 없습니다. 이 화면에서는 이용할 수 있지만, 나가기 전에 진행 기록을 파일로 저장해 주세요.'; }
}
function persistPrefs() { writeStore('preferences', Object.fromEntries(['view','category','q','duration','difficulty','mode','favoritesOnly','large'].map(k=>[k,state[k]]))); }
function toast(text) { clearTimeout(toastTimer); const el=$('#studio-toast');el.textContent=text;el.hidden=false;toastTimer=setTimeout(()=>{el.hidden=true;},3500); }
function printURL(type, ids=[], extra={}) { return '/inae1/care/activity-print.html?' + new URLSearchParams({type, ids:ids.join(','), ...extra}).toString(); }
function heading(title, description, actions='') { return `<div class="view-heading"><div><h2 tabindex="-1">${e(title)}</h2><p>${e(description)}</p></div>${actions ? `<div class="view-actions">${actions}</div>`:''}</div>`; }
function printableLink(label, type, ids, extra={}, style='secondary-button') { return `<a class="${style}" href="${e(printURL(type,ids,extra))}" target="_blank" rel="noopener">${e(label)}</a>`; }
function cardHTML(a) {
  const c = categoryOf(a);
  return `<article class="activity-card" data-category="${e(a.category)}" data-activity-id="${e(a.id)}"><div class="card-top"><svg class="choice-art" aria-hidden="true" focusable="false" viewBox="0 0 64 64" width="64" height="64"><use href="/inae1/care/activity-studio/menu-art.svg#${e(c.id)}"></use></svg><button type="button" class="favorite-button" data-action="favorite" data-id="${e(a.id)}" aria-pressed="${favorites.has(a.id)}" aria-label="${e(a.title)} 즐겨찾기">${favorites.has(a.id)?'♥':'♡'}</button></div><span class="card-category">${e(c.name)}</span><h3><a href="#activity/${e(a.id)}" data-action="open" data-id="${e(a.id)}" aria-label="${e(a.title)} 진행 안내">${e(a.title)}</a></h3><p class="summary">${e(a.summary)}</p><div class="activity-tags"><span>${a.duration}분</span><span>${e(levelNames[a.difficulty])}</span>${a.game?'<span class="digital-tag">화면 놀이</span>':`<span>${e(modeNames[a.settings[0]])}</span>`}</div><div class="card-actions"><a class="primary-button" href="#activity/${e(a.id)}${a.game?'https://salpiso-care.ban810512.chatgpt.site/screen':''}" data-action="${a.game?'play':'open'}" data-id="${e(a.id)}">${a.game?'화면 놀이 시작':'활동 열기'}</a><label class="collect-checkbox"><input type="checkbox" data-collect="${e(a.id)}" ${selectedSheets.has(a.id)?'checked':''} aria-label="${e(a.title)} 인쇄 모음에 추가">인쇄 모음</label></div><a class="ag-guide-link" href="${e(guidePath(a.id))}">진행안 페이지</a></article>`;
}
function selectionBar() {
  if(!selectedSheets.size) return '';
  const ids=[...selectedSheets];
  return `<div class="selection-bar"><strong>${ids.length}개 활동을 모았어요</strong><div>${printableLink('활동지 출력','worksheet',ids,{},'primary-button')}${printableLink('진행안 함께 출력','pack',ids,{},'quiet-button')}<button type="button" class="quiet-button" data-action="clear-selection">비우기</button></div></div>`;
}
function filteredActivities() {
  const q=state.q.toLocaleLowerCase('ko');
  return activities.filter(a=>(state.category==='all'||a.category===state.category)&&(state.duration==='all'||String(a.duration)===state.duration)&&(state.difficulty==='all'||a.difficulty===state.difficulty)&&(state.mode==='all'||a.settings.includes(state.mode))&&(!state.favoritesOnly||favorites.has(a.id))&&(!q||[a.title,a.summary,categoryOf(a).name,...a.materials,...a.prompts].join(' ').toLocaleLowerCase('ko').includes(q)));
}
function renderLibrary() {
  $('#studio-view').innerHTML = heading('나에게 맞는 활동 찾기','주제와 시간을 골라 보세요. 각 활동에는 진행안과 큰 글씨 활동지가 있습니다.') + `<section class="filters" aria-label="활동 검색과 필터"><div class="filter-top"><div class="search-field"><label for="activity-search" aria-label="활동 검색">⌕</label><input id="activity-search" type="search" maxlength="100" placeholder="활동 이름이나 준비물 검색" value="${e(state.q)}" autocomplete="off"></div></div><div class="category-chips" aria-label="활동 영역"><button class="category-chip" type="button" data-action="category" data-category="all" aria-pressed="${state.category==='all'}"><svg class="choice-art" aria-hidden="true" focusable="false" viewBox="0 0 64 64" width="64" height="64"><use href="/inae1/care/activity-studio/menu-art.svg#all"></use></svg><span>전체 60종</span></button>${categories.map(c=>`<button class="category-chip" type="button" data-action="category" data-category="${e(c.id)}" aria-pressed="${state.category===c.id}"><svg class="choice-art" aria-hidden="true" focusable="false" viewBox="0 0 64 64" width="64" height="64"><use href="/inae1/care/activity-studio/menu-art.svg#${e(c.id)}"></use></svg><span>${e(c.name)}</span></button>`).join('')}</div><div class="mobile-filter-row"><label class="mobile-category" for="filter-category">활동 영역<select id="filter-category" aria-label="활동 영역"><option value="all" ${state.category==='all'?'selected':''}>전체 60종</option>${categories.map(c=>`<option value="${e(c.id)}" ${state.category===c.id?'selected':''}>${e(c.name)}</option>`).join('')}</select></label><button type="button" class="secondary-button filter-toggle" data-action="toggle-filters" aria-expanded="${state.filtersOpen}" aria-controls="advanced-filters">${state.filtersOpen?'조건 접기':'세부 조건'}</button></div><div id="advanced-filters" class="filter-row${state.filtersOpen?' is-open':''}"><label>활동 시간<select id="filter-duration" aria-label="활동 시간"><option value="all">모든 시간</option>${[10,15,20].map(n=>`<option value="${n}" ${state.duration===String(n)?'selected':''}>${n}분</option>`).join('')}</select></label><label>시작 난이도<select id="filter-difficulty" aria-label="시작 난이도"><option value="all">모든 난이도</option>${Object.entries(levelNames).map(([id,name])=>`<option value="${id}" ${state.difficulty===id?'selected':''}>${e(name)}</option>`).join('')}</select></label><label>참여 방식<select id="filter-mode" aria-label="참여 방식"><option value="all">모든 방식</option>${Object.entries(modeNames).map(([id,name])=>`<option value="${id}" ${state.mode===id?'selected':''}>${e(name)}</option>`).join('')}</select></label><label class="favorite-filter"><input type="checkbox" id="favorites-only" ${state.favoritesOnly?'checked':''}>즐겨찾기만 보기</label><button type="button" class="filter-reset" data-action="reset-filters">필터 초기화</button></div></section><div id="library-results"></div>`;
  renderLibraryResults();
}
function renderLibraryResults() {
  const found=filteredActivities();
  $('#library-results').innerHTML=`<div class="results-bar"><p role="status" aria-live="polite"><strong>${found.length}개</strong> 활동을 찾았어요</p><p>♥ 즐겨찾기는 이 기기에 저장됩니다</p></div>${found.length?`<div class="activity-grid">${found.slice(0,state.limit).map(cardHTML).join('')}</div>${found.length>state.limit?`<button class="secondary-button load-more" type="button" data-action="load-more">활동 더 보기 (${Math.min(state.limit,found.length)}/${found.length})</button>`:''}`:`<div class="empty-state"><h3>조건에 맞는 활동이 아직 없어요</h3><p>검색어나 선택 조건을 줄여서 다시 찾아보세요.</p><button class="primary-button" type="button" data-action="reset-filters">전체 활동 보기</button></div>`}${selectionBar()}`;
}
function todayActivities() {
  const seed = Number(now.replaceAll('-',''))+state.todayOffset;
  return ['memory','movement','expression'].map((cat,index)=>{const pool=activities.filter(a=>a.category===cat);return pool[(seed+index*3)%pool.length];});
}
function renderToday() {
  const picks=todayActivities();
  $('#studio-view').innerHTML=heading('오늘, 함께할 활동','세 가지 중 마음에 드는 하나만 골라도 좋습니다.',`<button type="button" class="secondary-button" data-action="another-today">다른 활동 추천</button>${printableLink('오늘 활동지 출력','worksheet',picks.map(a=>a.id))}`)+`<div class="today-intro"><div class="today-date">${todayMonth}월<strong>${Number(now.slice(8))}</strong></div><div><h3>“오늘은 어떤 활동이 하고 싶으세요?”</h3><p>먼저 컨디션과 원하는 활동을 물어보고, 준비물을 함께 골라 보세요. 중간에 쉬거나 바꾸어도 괜찮습니다.</p></div></div><div class="activity-grid">${picks.map(cardHTML).join('')}</div><section class="quick-play"><h3>준비물 없이, 화면으로 함께해요</h3><div class="quick-play-grid">${activities.filter(a=>a.game).map(a=>`<button type="button" data-action="play" data-id="${e(a.id)}"><span aria-hidden="true">${e(categoryOf(a).icon)}</span><strong>${e(gameLabels[a.game])}</strong></button>`).join('')}</div></section>${selectionBar()}`;
}
function planKey(){return `${state.year}-${String(state.month).padStart(2,'0')}`;}
function currentPlan() { const p=plans[planKey()];return Array.isArray(p)&&p.length===8&&p.every(id=>getActivity(id))?p:null; }
function makePlan() {
  const theme=monthlyThemes.find(m=>m.month===state.month);
  const ids=[...(theme?.activityIds||[])];
  for(const cat of ['movement','expression','life','together','focus','memory']) {
    const list=activities.filter(a=>a.category===cat&&!ids.includes(a.id));
    if(list.length)ids.push(list[(state.month-1)%list.length].id);
  }
  for(const a of activities)if(ids.length<8&&!ids.includes(a.id))ids.push(a.id);
  plans[planKey()]=ids.slice(0,8);const saved=writeStore('plans',plans);renderCalendar();toast(saved?'4주 활동표를 이 기기에 저장했습니다.':'활동표를 만들었습니다. 저장이 어려워 출력해 주세요.');
}
function renderCalendar() {
  const theme=monthlyThemes.find(m=>m.month===state.month);
  const picks=(theme?.activityIds||[]).map(getActivity).filter(Boolean);
  const plan=currentPlan();
  $('#studio-view').innerHTML=heading('월별 활동 계획','계절에 맞는 활동을 고르고, 4주 동안 함께할 활동표를 만들어요.')+`<div class="month-controls"><label for="plan-year">연도<select id="plan-year">${[todayYear-1,todayYear,todayYear+1,todayYear+2].map(y=>`<option ${state.year===y?'selected':''} value="${y}">${y}년</option>`).join('')}</select></label><label for="plan-month">월<select id="plan-month">${Array.from({length:12},(_,i)=>`<option value="${i+1}" ${state.month===i+1?'selected':''}>${i+1}월</option>`).join('')}</select></label></div><div class="month-theme"><div><span class="theme-month">${state.month}월 함께할 이야기</span><h3>${e(theme?.title||'우리의 하루')}</h3><p>${e(theme?.description||'함께하고 싶은 활동을 골라 보세요.')}</p></div><span class="theme-icon" aria-hidden="true">${['❄️','💌','🌱','🌸','🌷','🌿','🌻','🍉','🌾','🍁','🍂','🎁'][state.month-1]}</span></div><div class="activity-grid">${picks.map(cardHTML).join('')}</div><section class="plan-section"><div class="section-subhead"><h3>${state.year}년 ${state.month}월 · 4주 활동표</h3><div><button type="button" class="${plan?'secondary':'primary'}-button" data-action="make-plan">${plan?'추천으로 다시 구성':'4주 활동표 만들기'}</button>${plan?printableLink('활동표 출력','plan',[],{month:planKey()}):''}</div></div><p class="device-note">주 2회 기준의 계획안입니다. 각 회차를 원하는 활동으로 바꿀 수 있으며, 변경 내용은 이 기기에 저장됩니다.</p>${plan?`<div class="plan-grid">${Array.from({length:4},(_,week)=>`<div class="week-card"><strong class="week-number">${week+1}주 차</strong>${[0,1].map(offset=>{const i=week*2+offset;return `<div class="plan-choice"><label for="plan-${i}">${offset+1}번째 만남</label><select id="plan-${i}" data-plan-index="${i}">${categories.map(c=>`<optgroup label="${e(c.name)}">${activities.filter(a=>a.category===c.id).map(a=>`<option value="${e(a.id)}" ${plan[i]===a.id?'selected':''}>${e(a.title)} · ${a.duration}분</option>`).join('')}</optgroup>`).join('')}</select><button type="button" data-action="open" data-id="${e(plan[i])}">진행안 열기</button></div>`;}).join('')}</div>`).join('')}</div>`:'<div class="empty-state"><p>월별 추천과 6개 영역을 골고루 담아 8회 활동표를 만들어 드립니다.</p></div>'}</section>${selectionBar()}`;
}
const cardGroups={feeling:'오늘의 마음',need:'원하는 도움',routine:'하루의 일과'};
function renderCards() {
  const cards=communicationCards.filter(c=>c.group===state.cardGroup);
  const selected=communicationCards.find(c=>c.id===state.cardId);
  $('#studio-view').innerHTML=heading('마음을 전하는 소통 카드','말하기 어려울 때, 원하는 카드를 손으로 가리키거나 눌러 주세요.',`<a class="secondary-button" href="/inae1/care/activity-studio/communication-cards.pdf" target="_blank" rel="noopener">24종 카드 PDF</a>${printableLink('현재 카드 출력','cards',[],{group:state.cardGroup})}`)+`<div class="card-group-tabs">${Object.entries(cardGroups).map(([id,label])=>`<button type="button" class="category-chip" data-action="card-group" data-group="${id}" aria-pressed="${state.cardGroup===id}">${e(label)}</button>`).join('')}</div><div class="communication-grid">${cards.map(c=>`<button type="button" class="communication-card" data-action="communication" data-id="${e(c.id)}" aria-pressed="${state.cardId===c.id}"><span aria-hidden="true">${e(c.icon)}</span>${e(c.label)}</button>`).join('')}</div><div class="card-stage" role="status" aria-live="polite">${selected?`선택했어요 <strong>${e(selected.icon)} ${e(selected.label)}</strong>`:'마음에 맞는 카드를 골라 주세요.'}</div><p class="device-note">카드 선택은 기록으로 저장하지 않습니다. 선택한 뜻을 다시 물어보고, 당사자가 원하는 방식으로 함께해 주세요.</p>`;
}
function visibleRecords(){return records.filter(r=>!state.recordMonth||r.date.startsWith(state.recordMonth)).sort((a,b)=>b.date.localeCompare(a.date)||String(b.createdAt).localeCompare(String(a.createdAt)));}
function renderRecords() {
  const list=visibleRecords();
  $('#studio-view').innerHTML=heading('함께한 활동 기록','진행한 내용과 다음에 함께할 일을 간단히 남겨 두세요.',`<button type="button" class="primary-button" data-action="new-record">진행 기록 작성</button>`)+`<p class="record-note">이 기록은 <strong>현재 기기의 브라우저에만 저장</strong>됩니다. 직원 업무시스템이나 다른 기기와 자동으로 공유되지 않습니다. 이름·연락처·진단명 대신 참여 인원과 활동 내용을 적어 주세요.</p><div class="records-toolbar"><label for="record-month">조회 월<input type="month" id="record-month" value="${e(state.recordMonth)}"></label><button class="secondary-button" type="button" data-action="export-records">엑셀용 CSV 저장</button>${printableLink('기록 출력','records',[],{month:state.recordMonth})}<p class="record-summary">${list.length}회 진행 · ${list.reduce((n,r)=>n+(Number(r.people)||0),0)}명 참여(연인원)</p></div><div class="record-list">${list.length?list.map(r=>`<article class="record-item"><div class="record-item-head"><div><small>${e(r.date)}</small><h3>${e(getActivity(r.activityId)?.title||'활동')}</h3><div class="record-meta"><span>${Number(r.people)||1}명</span><span>${Number(r.minutes)||10}분</span><span>${e(modeNames[r.mode]||'1:1 방문')}</span><span>${e(r.reaction||'')}</span></div></div><div class="record-buttons"><button class="quiet-button" type="button" data-action="edit-record" data-id="${e(r.id)}">수정</button><button class="quiet-button" type="button" data-action="delete-record" data-id="${e(r.id)}">삭제</button></div></div>${r.notes?`<p><strong>함께한 모습</strong> ${e(r.notes)}</p>`:''}${r.next?`<p><strong>다음 활동</strong> ${e(r.next)}</p>`:''}</article>`).join(''):'<div class="empty-state"><h3>아직 작성한 기록이 없어요</h3><p>활동을 마친 뒤 참여 모습과 다음에 원하는 활동을 적어 주세요.</p><button class="primary-button" type="button" data-action="new-record">첫 기록 작성하기</button></div>'}</div>`;
}
function renderView() {
  document.querySelectorAll('[data-view]').forEach(link=>{if(link.dataset.view===state.view)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
  ({library:renderLibrary,today:renderToday,calendar:renderCalendar,cards:renderCards,records:renderRecords}[state.view]||renderLibrary)();
  document.documentElement.classList.toggle('large-type',state.large);
  $('#large-type').setAttribute('aria-pressed',String(state.large));
  $('#large-type').textContent=state.large?'기본 글씨':'글씨 크게';
  showStorageWarning();
}
function cleanupGame(){if(typeof gameCleanup==='function')gameCleanup();gameCleanup=null;}
function openActivity(id, play=false) {
  const a=getActivity(id);if(!a)return;
  cleanupGame();currentActivity=a;detailTab=play?'screen':'guide';detailLevel=a.difficulty||'easy';detailSeed=seedFor(a);manualStep=0;activityStartReported=false;
  lastActivityTrigger=document.activeElement;
  const activityHash=`#activity/${id}${play?'https://salpiso-care.ban810512.chatgpt.site/screen':''}`;
  if(location.hash!==activityHash)history.pushState(null,'',activityHash);
  renderDetail();
  const dialog=$('#activity-dialog');if(!dialog.open)dialog.showModal();
  document.documentElement.classList.add('dialog-open');
  dialog.scrollTop=0;
  dialog.querySelector('.close-button')?.focus({preventScroll:true});
  if(play)reportActivityStart();
}
function renderDetail() {
  if(!currentActivity)return;
  cleanupGame();const a=currentActivity,c=categoryOf(a);
  $('#activity-detail').innerHTML=`<header class="detail-header"><div><p>${e(c.icon)} ${e(c.name)} · ${a.duration}분<span class="detail-context"> · ${a.settings.map(s=>e(modeNames[s])).join(' / ')}</span></p><h2 id="activity-title">${e(a.title)}</h2></div><div class="detail-tools"><button class="favorite-button" type="button" data-action="favorite" data-id="${e(a.id)}" aria-label="${e(a.title)} 즐겨찾기" aria-pressed="${favorites.has(a.id)}">${favorites.has(a.id)?'♥':'♡'}</button><button class="close-button" type="button" data-action="close-detail" aria-label="활동 닫기">×</button></div></header><div class="detail-controls"><label for="detail-level">진행 난이도<select id="detail-level">${Object.entries(levelNames).map(([id,label])=>`<option value="${id}" ${detailLevel===id?'selected':''}>${e(label)}</option>`).join('')}</select></label><div class="detail-print-actions">${printableLink('활동지 출력','worksheet',[a.id],{level:detailLevel,seed:String(detailSeed)})}${printableLink('진행안·정답','guide',[a.id],{level:detailLevel,seed:String(detailSeed)})}</div></div><div class="detail-tabs" role="tablist" aria-label="활동 보기 방식">${[['guide','진행 안내'],['screen',a.game?'화면 놀이':'함께 진행하기'],['worksheet','활동지 보기']].map(([id,label])=>`<button type="button" role="tab" id="detail-tab-${id}" data-action="detail-tab" data-tab="${id}" aria-controls="detail-content" aria-selected="${detailTab===id}">${label}</button>`).join('')}</div><div id="detail-content" class="detail-content" role="tabpanel" aria-labelledby="detail-tab-${detailTab}"></div><footer class="detail-footer">${dialogShareMarkup(a)}<button type="button" class="primary-button" data-action="record-activity" data-id="${e(a.id)}">진행 기록 남기기</button></footer>`;
  renderDetailContent();
}
function renderDetailContent() {
  cleanupGame();const a=currentActivity;if(!a)return;const target=$('#detail-content');
  $('#activity-dialog').dataset.detailTab=detailTab;
  if(detailTab==='guide'){target.innerHTML=guideMarkup(a,detailLevel);return;}
  if(detailTab==='worksheet'){target.innerHTML=`<p class="worksheet-preview-note">참여자용 활동지입니다. 정답은 상단 ‘진행안·정답’에서 따로 볼 수 있습니다.</p><div class="preview-paper"><div class="paper-fields"><span>활동일: ____________</span><span>참여 번호: ____________</span></div>${worksheetMarkup(a,{level:detailLevel,seed:detailSeed})}</div>`;return;}
  if(a.game){target.innerHTML=`<p class="game-intro">${e(a.summary)} 시간에 쫓기지 않고 천천히 해보세요.</p><div id="game-mount"></div>`;gameCleanup=mountGame($('#game-mount'),a.game,{level:detailLevel,seed:detailSeed,onPuzzleChange:({seed})=>{detailSeed=seed;const links=document.querySelector('.detail-print-actions');if(links)links.innerHTML=printableLink('활동지 출력','worksheet',[a.id],{level:detailLevel,seed:String(detailSeed)})+printableLink('진행안·정답','guide',[a.id],{level:detailLevel,seed:String(detailSeed)});},onComplete:()=>{toast('함께해 주셔서 고맙습니다. 원하는 만큼 더 즐겨 보세요.');}});return;}
  const steps=a.steps;const s=steps[manualStep];
  target.innerHTML=`<div class="screen-manual"><p class="step-progress">${manualStep+1} / ${steps.length} 단계 · 약 ${s.minutes}분</p><h3>${e(s.title)}</h3><p>${e(s.text)}</p><div class="screen-step-buttons"><button class="secondary-button" type="button" data-action="previous-step" ${manualStep===0?'disabled':''}>이전 단계</button>${manualStep<steps.length-1?'<button class="primary-button" type="button" data-action="next-step">다음 단계</button>':`<button class="primary-button" type="button" data-action="record-activity" data-id="${e(a.id)}">마치고 기록하기</button>`}</div></div><div class="adaptation-box"><h3>${e(levelNames[detailLevel])}</h3><p>${e(a.adaptations[detailLevel])}</p></div><p class="care-note">${e(a.care)}</p>`;
}
function openRecord(activityId, recordId=null) {
  const existing=recordId?records.find(r=>r.id===recordId):null;
  const a=getActivity(existing?.activityId||activityId)||activities[0];
  if($('#activity-dialog').open)$('#activity-dialog').close();
  const opts=(values,current)=>values.map(v=>`<option ${current===v?'selected':''} value="${e(v)}">${e(v)}</option>`).join('');
  $('#record-form-body').innerHTML=`<header class="detail-header"><div><p>실제 진행한 활동을 기록해 주세요</p><h2 id="record-title">${existing?'진행 기록 수정':'진행 기록 작성'}</h2></div><button type="button" class="close-button" data-action="close-record" aria-label="기록 창 닫기">×</button></header><form id="record-form" class="record-form" data-edit-id="${e(existing?.id||'')}"><p class="record-note">이 기기에 저장됩니다. 개인을 알아볼 수 있는 이름·연락처·진단명은 적지 마세요.</p><div class="form-grid"><label class="wide">활동<select name="activityId" required>${activities.map(item=>`<option value="${e(item.id)}" ${a.id===item.id?'selected':''}>${e(item.title)}</option>`).join('')}</select></label><label>진행일<input type="date" name="date" value="${e(existing?.date||now)}" max="${now}" required></label><label>참여 인원<input type="number" name="people" min="1" max="100" value="${Number(existing?.people)||1}" required></label><label>실제 진행 시간(분)<input type="number" name="minutes" min="1" max="180" value="${Number(existing?.minutes)||a.duration}" required></label><label>참여 방식<select name="mode">${Object.entries(modeNames).map(([id,label])=>`<option value="${id}" ${(existing?.mode||a.settings[0])===id?'selected':''}>${e(label)}</option>`).join('')}</select></label><label class="wide">활동 반응<select name="reaction">${opts(['편안히 참여','일부 참여','관찰만 함','쉬고 싶어 함','다른 활동 희망'],existing?.reaction||'편안히 참여')}</select></label><label class="wide">함께한 모습<textarea name="notes" maxlength="700" placeholder="${e(a.recordPrompt)}">${e(existing?.notes||'')}</textarea></label><label class="wide">다음에 함께할 일<textarea name="next" maxlength="500" placeholder="원하는 활동, 필요한 준비물, 함께 도울 방법">${e(existing?.next||'')}</textarea></label></div><div class="form-actions"><button class="secondary-button" type="button" data-action="close-record">취소</button><button class="primary-button" type="submit">${existing?'수정 저장':'기록 저장'}</button></div></form>`;
  const dialog=$('#record-dialog');if(!dialog.open)dialog.showModal();
  document.documentElement.classList.add('dialog-open');
  dialog.scrollTop=0;
}
function downloadRecordsCSV(list,filename){
  const rows=[['진행일','프로그램','영역','참여 인원','진행 시간(분)','참여 방식','활동 반응','함께한 모습','다음 활동'],...list.map(r=>[r.date,getActivity(r.activityId)?.title,categoryOf(getActivity(r.activityId))?.name,Number(r.people)||1,Number(r.minutes)||10,modeNames[r.mode]||'',r.reaction||'',r.notes||'',r.next||''])];
  const cell=value=>{let text=String(value??'');if(/^[\s]*[=+@-]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"';};
  const blob=new Blob(['\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob),anchor=document.createElement('a');anchor.href=url;anchor.download=filename;document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function revealView() {
  const view=$('#studio-view');
  const navHeight=$('.studio-tabs').getBoundingClientRect().height;
  const top=view.getBoundingClientRect().top+window.scrollY-navHeight-14;
  window.scrollTo({top:Math.max(0,top),behavior:'auto'});
  view.querySelector('.view-heading h2')?.focus({preventScroll:true});
}
function navigateView(view) {
  if(!['library','today','calendar','cards','records'].includes(view))return;
  if($('#activity-dialog').open)$('#activity-dialog').close();
  if($('#record-dialog').open)$('#record-dialog').close();
  state.view=view;
  if(location.hash!==`#${view}`)history.pushState(null,'',`#${view}`);
  renderView();persistPrefs();revealView();
}
function route() {
  let h='';try{h=decodeURIComponent(location.hash.slice(1));}catch{h='library';}
  if($('#record-dialog').open)$('#record-dialog').close();
  const routeParts=h.split('/');
  if(routeParts[0]==='activity'&&(routeParts.length===2||(routeParts.length===3&&routeParts[2]==='screen'))){const id=routeParts[1];if(getActivity(id)){if(!$('#studio-view').children.length)renderView();openActivity(id,routeParts[2]==='screen');return;}}
  if($('#activity-dialog').open)$('#activity-dialog').close();
  const isView=['library','today','calendar','cards','records'].includes(h);
  if(isView)state.view=h;
  renderView();persistPrefs();
  if(isView)revealView();
}

document.addEventListener('click', event=>{
  if(!(event.target instanceof Element))return;
  const modified=event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button>0;
  const navigation=event.target.closest('a[data-view],a[data-navigate-view]');
  if(navigation&&!modified){event.preventDefault();navigateView(navigation.dataset.view||navigation.dataset.navigateView);return;}
  const button=event.target.closest('[data-action]');
  if(!button){
    const card=event.target.closest('[data-activity-id]');
    if(card&&!event.target.closest('a,button,input,label,select,textarea')&&!modified){openActivity(card.dataset.activityId);}
    return;
  }
  const action=button.dataset.action,id=button.dataset.id;
  if(action==='open'||action==='play'){if(modified&&button.tagName==='A')return;event.preventDefault();openActivity(id,action==='play');return;}
  if(action==='toggle-filters'){
    state.filtersOpen=!state.filtersOpen;
    $('#advanced-filters').classList.toggle('is-open',state.filtersOpen);
    button.setAttribute('aria-expanded',String(state.filtersOpen));
    button.textContent=state.filtersOpen?'조건 접기':'세부 조건';return;
  }
  if(action==='favorite'){
    favorites.has(id)?favorites.delete(id):favorites.add(id);writeStore('favorites',[...favorites]);
    document.querySelectorAll('[data-action="favorite"]').forEach(el=>{if(el.dataset.id===id){el.textContent=favorites.has(id)?'♥':'♡';el.setAttribute('aria-pressed',String(favorites.has(id)));}});
    if(state.view==='library'&&state.favoritesOnly&&!$('#activity-dialog').open)renderLibraryResults();return;
  }
  if(action==='category'){state.category=button.dataset.category;state.limit=12;document.querySelectorAll('[data-action="category"]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.category===state.category)));$('#filter-category').value=state.category;renderLibraryResults();persistPrefs();return;}
  if(action==='reset-filters'){Object.assign(state,{category:'all',q:'',duration:'all',difficulty:'all',mode:'all',favoritesOnly:false,limit:12});renderLibrary();persistPrefs();return;}
  if(action==='load-more'){state.limit+=12;renderLibraryResults();return;}
  if(action==='clear-selection'){selectedSheets.clear();renderView();return;}
  if(action==='another-today'){state.todayOffset++;renderToday();return;}
  if(action==='make-plan'){
    if(currentPlan()&&!window.confirm('현재 월의 활동표를 추천 활동으로 다시 구성할까요?'))return;
    makePlan();return;
  }
  if(action==='card-group'){state.cardGroup=button.dataset.group;state.cardId=null;renderCards();return;}
  if(action==='communication'){state.cardId=state.cardId===id?null:id;renderCards();document.querySelector(`[data-action="communication"][data-id="${CSS.escape(id)}"]`)?.focus();return;}
  if(action==='close-detail'){$('#activity-dialog').close();return;}
  if(action==='detail-tab'){const nextTab=button.dataset.tab;if(!['guide','screen','worksheet'].includes(nextTab)||detailTab===nextTab)return;detailTab=nextTab;manualStep=0;document.querySelectorAll('[data-action="detail-tab"]').forEach(el=>el.setAttribute('aria-selected',String(el.dataset.tab===detailTab)));$('#detail-content').setAttribute('aria-labelledby',`detail-tab-${detailTab}`);renderDetailContent();if(currentActivity)history.replaceState(null,'',`#activity/${currentActivity.id}${detailTab==='screen'?'https://salpiso-care.ban810512.chatgpt.site/screen':''}`);if(detailTab==='screen')reportActivityStart();return;}
  if(action==='previous-step'||action==='next-step'){manualStep+=action==='next-step'?1:-1;renderDetailContent();$('#detail-content').setAttribute('tabindex','-1');$('#detail-content').focus();return;}
  if(action==='record-activity'||action==='new-record'){openRecord(id);return;}
  if(action==='edit-record'){openRecord(null,id);return;}
  if(action==='close-record'){$('#record-dialog').close();return;}
  if(action==='delete-record'){
    if(!window.confirm('이 기기에 저장된 해당 활동 기록을 삭제할까요?'))return;
    records=records.filter(r=>r.id!==id);const saved=writeStore('records',records);renderRecords();toast(saved?'해당 기록을 삭제했습니다.':'이 화면에서 삭제했습니다. 브라우저 저장 상태를 확인해 주세요.');return;
  }
  if(action==='export-records'){
    const list=visibleRecords();if(!list.length){toast('현재 조회 기간에 저장할 기록이 없습니다.');return;}
    downloadRecordsCSV(list,`salpiso-activity-records-${state.recordMonth||now}.csv`);toast('엑셀에서 열 수 있는 CSV 파일을 저장합니다.');
  }
});
document.addEventListener('change', event=>{
  const el=event.target;
  if(el.matches('[data-collect]')){el.checked?selectedSheets.add(el.dataset.collect):selectedSheets.delete(el.dataset.collect);const old=document.querySelector('.selection-bar');if(old)old.remove();$('#studio-view').insertAdjacentHTML('beforeend',selectionBar());return;}
  if(el.id==='filter-category'){state.category=el.value;state.limit=12;document.querySelectorAll('[data-action="category"]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.category===state.category)));renderLibraryResults();persistPrefs();return;}
  if(el.id.startsWith('filter-')){state[el.id.slice(7)]=el.value;state.limit=12;renderLibraryResults();persistPrefs();return;}
  if(el.id==='favorites-only'){state.favoritesOnly=el.checked;state.limit=12;renderLibraryResults();persistPrefs();return;}
  if(el.id==='plan-year'||el.id==='plan-month'){state[el.id==='plan-year'?'year':'month']=Number(el.value);renderCalendar();return;}
  if(el.hasAttribute('data-plan-index')){const p=currentPlan();if(!p||!getActivity(el.value))return;p[Number(el.dataset.planIndex)]=el.value;plans[planKey()]=p;writeStore('plans',plans);const open=el.parentElement.querySelector('[data-action="open"]');if(open)open.dataset.id=el.value;return;}
  if(el.id==='detail-level'){detailLevel=el.value;manualStep=0;renderDetail();$('#detail-level').focus();return;}
  if(el.id==='record-month'){state.recordMonth=el.value;renderRecords();return;}
});
let searchTimer;
document.addEventListener('input',event=>{if(event.target.id==='activity-search'){state.q=event.target.value;state.limit=12;clearTimeout(searchTimer);searchTimer=setTimeout(()=>{renderLibraryResults();persistPrefs();},120);}});
$('#large-type').addEventListener('click',()=>{state.large=!state.large;document.documentElement.classList.toggle('large-type',state.large);$('#large-type').textContent=state.large?'기본 글씨':'글씨 크게';$('#large-type').setAttribute('aria-pressed',String(state.large));persistPrefs();});
$('#activity-dialog').addEventListener('close',()=>{cleanupGame();currentActivity=null;if(location.hash.startsWith('#activity/'))history.replaceState(null,'',`#${state.view}`);if(state.view==='library'&&state.favoritesOnly)renderLibraryResults();if(lastActivityTrigger?.isConnected)lastActivityTrigger.focus();});
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('close',()=>{document.documentElement.classList.toggle('dialog-open',Boolean(document.querySelector('dialog[open]')));});
document.addEventListener('submit',event=>{
  if(event.target.id!=='record-form')return;event.preventDefault();const form=event.target;if(!form.reportValidity())return;
  const values=Object.fromEntries(new FormData(form));if(!getActivity(values.activityId))return;
  const id=form.dataset.editId||crypto.randomUUID();
  const data={id,activityId:values.activityId,date:values.date,people:Number(values.people),minutes:Number(values.minutes),mode:values.mode,reaction:values.reaction,notes:String(values.notes||'').trim().slice(0,700),next:String(values.next||'').trim().slice(0,500),createdAt:records.find(r=>r.id===id)?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()};
  if(data.people<1||data.people>100||data.minutes<1||data.minutes>180||data.date>now)return;
  records=[data,...records.filter(r=>r.id!==id)];const saved=writeStore('records',records);$('#record-dialog').close();state.view='records';state.recordMonth=data.date.slice(0,7);history.replaceState(null,'','#records');renderView();persistPrefs();toast(saved?'활동 기록을 이 기기에 저장했습니다.':'기록을 작성했습니다. 나가기 전에 기록 파일을 저장해 주세요.');
});
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',()=>{cleanupGame();clearTimeout(searchTimer);clearTimeout(toastTimer);});
window.addEventListener('pageshow',event=>{if(event.persisted&&currentActivity)renderDetailContent();});
renderView();route();
