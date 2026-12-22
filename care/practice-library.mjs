// All catalogue entries point to existing files or existing Salpiso tools.
// File formats describe the delivered asset; tools are deliberately labelled separately.
export const resourceCategories = [
  { id: 'all', label: '전체' },
  { id: 'activities', label: '어르신 활동' },
  { id: 'casework', label: '상담·사례관리' },
  { id: 'planning', label: '사업계획·평가' },
  { id: 'operations', label: '기관 운영' },
  { id: 'learning', label: '교육·실무학습' },
];

export const resources = [
  { id: 'activity-pack', title: '어르신 활동 60종 자료집', category: 'activities', format: 'pdf', pages: 125, href: '/inae1/care/activity-studio/activity-pack.pdf', filename: '살피소_어르신활동60종_자료집.pdf', description: '기억·생각·움직임·마음·생활·소통 활동의 진행안과 참여자 활동지를 한 권에 담았습니다.', tags: ['진행안', '참여자 활동지', '큰 글씨'] },
  { id: 'intake-example', title: '초기상담 작성 예시와 빈 서식', category: 'casework', format: 'pdf', pages: 2, href: '/inae1/care/education/intake-example-and-form.pdf', filename: '살피소_초기상담_작성예시와서식.pdf', description: '교육용 가상 상담기록을 읽고, 확인한 사실과 당사자의 말을 구분해 빈 서식에 정리해 봅니다.', tags: ['작성 예시', '가상 사례', '초기상담'] },
  { id: 'document-desk', title: '문서 작성실', category: 'planning', format: 'tool', href: '/inae1/care/practice-desk.html', action: '작성 도구 열기', description: '사업계획서·공모신청서·공문·보도자료·프로그램 운영안·결과보고서를 작성하고 Word로 내려받습니다.', tags: ['6가지 문서', 'Word 출력', '내용 직접 입력'], note: '서식 파일을 받는 대신 화면에서 내용을 작성하는 도구입니다.' },
  { id: 'communication-cards', title: '마음을 전하는 소통카드 24개', category: 'activities', format: 'pdf', pages: 4, href: '/inae1/care/activity-studio/communication-cards.pdf', filename: '살피소_소통카드24개.pdf', description: '지금 마음, 필요한 도움, 하루 일과를 가리키거나 골라 표현하는 큰 카드입니다. 점선을 따라 잘라 사용할 수 있습니다.', tags: ['감정', '도움 요청', '일과 카드'] },
  { id: 'activity-studio', title: '어르신 활동실', category: 'activities', format: 'tool', href: '/inae1/care/activity-studio.html', action: '화면 활동 열기', description: '60가지 활동을 주제·시간·참여 방식으로 고르고, 화면 놀이와 개별 활동지 인쇄를 함께 활용합니다.', tags: ['활동 선택', '화면 놀이 6종', '개별 인쇄'], note: 'PDF와 별도로 화면에서 직접 선택하고 진행할 수 있습니다.' },
  { id: 'business-plan-form', title: '사업계획서 표준서식', category: 'planning', format: 'word', href: '/inae1/care/templates/form-02.docx', filename: '살피소_사업계획서_참고서식.docx', description: '사업의 필요성, 대상, 실행 내용, 일정, 예산과 평가 방법을 정리하는 편집 가능한 참고서식입니다.', tags: ['사업 기획', '예산', '평가 계획'] },
  { id: 'intake-form', title: '초기상담 기록지', category: 'casework', format: 'word', href: '/inae1/care/templates/form-04.docx', filename: '살피소_초기상담기록지.docx', description: '재가노인지원과 지역돌봄의 초기접수에서 상담 내용과 확인할 사항을 기록하는 참고서식입니다.', tags: ['초기접수', '상담 기록', '지역돌봄'] },
  { id: 'needs-form', title: '욕구조사표', category: 'casework', format: 'word', href: '/inae1/care/templates/form-05.docx', filename: '살피소_욕구조사표.docx', description: '생활 영역별 어려움과 강점, 당사자가 바라는 변화를 함께 살피며 기록하는 참고서식입니다.', tags: ['욕구 파악', '강점', '당사자 의견'] },
  { id: 'service-plan-form', title: '서비스 계획서', category: 'casework', format: 'word', href: '/inae1/care/templates/form-06.docx', filename: '살피소_서비스계획서.docx', description: '확인한 욕구에서 목표·서비스·담당·점검으로 이어지는 개별 지원계획을 정리합니다.', tags: ['지원 목표', '담당 역할', '점검 계획'] },
  { id: 'case-meeting-form', title: '사례회의록', category: 'casework', format: 'word', href: '/inae1/care/templates/form-07.docx', filename: '살피소_사례회의록.docx', description: '회의에서 다룬 쟁점과 결정, 담당 역할, 이행 기한이 남도록 작성하는 참고서식입니다.', tags: ['사례회의', '결정 사항', '후속 조치'] },
  { id: 'program-plan-form', title: '프로그램 계획서', category: 'planning', format: 'word', href: '/inae1/care/templates/form-08.docx', filename: '살피소_프로그램계획서.docx', description: '어르신 대상 1회 활동이나 단기 프로그램의 목표와 준비·진행 내용을 정리합니다.', tags: ['활동 기획', '진행 준비', '단기 프로그램'] },
  { id: 'program-record-form', title: '프로그램 진행일지', category: 'planning', format: 'word', href: '/inae1/care/templates/form-09.docx', filename: '살피소_프로그램진행일지.docx', description: '회기별 활동 내용과 참여 과정, 관찰한 점과 다음 진행의 보완사항을 기록합니다.', tags: ['회기 기록', '참여 과정', '과정 평가'] },
  { id: 'business-report-form', title: '사업 결과보고서', category: 'planning', format: 'word', href: '/inae1/care/templates/form-03.docx', filename: '살피소_사업결과보고서.docx', description: '계획 대비 실제 실적과 결과, 집행 내역, 개선사항을 정리하는 결과보고 참고서식입니다.', tags: ['계획 대비 실적', '사업 결과', '개선사항'] },
  { id: 'monthly-report-form', title: '월간 실적보고서', category: 'operations', format: 'word', href: '/inae1/care/templates/form-12.docx', filename: '살피소_월간실적보고서.docx', description: '대상자·서비스·사례관리·프로그램·자원연계 내용을 월 단위로 요약합니다.', tags: ['월간 보고', '서비스 실적', '기관 업무'] },
  { id: 'committee-form', title: '운영위원회 회의자료 표준틀', category: 'operations', format: 'word', href: '/inae1/care/templates/form-10.docx', filename: '살피소_운영위원회_회의자료.docx', description: '사회복지기관 운영위원회에 올릴 회의자료의 구성과 내용을 정리하는 작성 보조 서식입니다.', tags: ['운영위원회', '회의 준비', '기관 운영'] },
  { id: 'audit-form', title: '지도점검 자체점검 체크리스트', category: 'operations', format: 'word', href: '/inae1/care/templates/form-11.docx', filename: '살피소_지도점검_자체점검표.docx', description: '현장실사나 지도점검 전 기관 내부의 확인 사항과 보완할 내용을 정리하는 참고 목록입니다.', tags: ['자체점검', '보완사항', '증빙 확인'] },
  { id: 'official-form', title: '공문 작성 표준서식', category: 'operations', format: 'word', href: '/inae1/care/templates/form-13.docx', filename: '살피소_공문_참고서식.docx', description: '수신처·제목·본문·붙임 등을 갖춘 대외 시행문 초안을 작성하는 편집 가능한 참고서식입니다.', tags: ['공문', '대외 협조', '시행문'] },
  { id: 'spring-workbook', title: '봄 인지활동 워크북', category: 'activities', format: 'pdf', pages: 3, href: 'https://salpiso-care.ban810512.chatgpt.site/workbooks/salpiso-spring-cognitive-workbook.pdf', filename: '살피소_봄인지활동_워크북.pdf', description: '봄 길찾기와 관찰·색칠 활동을 하며 눈에 보이는 풍경과 떠오르는 이야기를 나눕니다.', tags: ['길찾기', '관찰', '색칠'] },
  { id: 'word-puzzle-workbook', title: '그림 낱말 퍼즐', category: 'activities', format: 'pdf', pages: 3, href: '/inae1/care/workbooks/salpiso-picture-word-puzzles.pdf', filename: '살피소_그림낱말퍼즐.pdf', description: '그림을 보고 빠진 글자를 채우고, 표 안에서 낱말을 찾아보는 인쇄용 활동지입니다.', tags: ['낱말 완성', '낱말 찾기', '언어 활동'] },
  { id: 'number-workbook', title: '숫자·색칠놀이', category: 'activities', format: 'pdf', pages: 3, href: '/inae1/care/workbooks/salpiso-number-coloring.pdf', filename: '살피소_숫자색칠놀이.pdf', description: '숫자를 보고 색을 고르거나 그림 수를 세며 숫자와 색으로 표현하는 활동지입니다.', tags: ['수 세기', '숫자', '색칠'] },
  { id: 'daily-workbook', title: '생활 기억·순서', category: 'activities', format: 'pdf', pages: 3, href: 'https://salpiso-care.ban810512.chatgpt.site/workbooks/salpiso-daily-memory-routine.pdf', filename: '살피소_생활기억순서.pdf', description: '장보기 물건과 하루의 생활 장면을 떠올리고 순서를 정리하는 활동지입니다.', tags: ['장보기', '생활 장면', '순서'] },
  { id: 'calendar-activity-form', title: '오늘을 기억하는 달력 활동', category: 'activities', format: 'word', href: '/inae1/care/templates/form-14.docx', filename: '살피소_달력활동.docx', description: '날짜와 계절을 함께 살피고 대화와 생활계획으로 이어갈 수 있는 편집용 활동자료입니다.', tags: ['달력', '계절 대화', '생활계획'] },
  { id: 'shopping-activity-form', title: '추억의 장보기 계산', category: 'activities', format: 'word', href: '/inae1/care/templates/form-15.docx', filename: '살피소_장보기계산.docx', description: '생활 속 가격과 수량을 활용하는 장보기 계산 활동자료입니다. 활동 상황에 맞게 수정할 수 있습니다.', tags: ['계산', '가격과 수량', '생활 활동'] },
  { id: 'chair-activity-form', title: '의자에서 하는 낙상예방 기초체조', category: 'activities', format: 'word', href: '/inae1/care/templates/form-16.docx', filename: '살피소_의자기초체조_참고자료.docx', description: '앉은 자세 중심의 가벼운 신체활동을 안내하는 기존 프로그램 자료입니다.', tags: ['의자 활동', '진행 참고', '신체 활동'], note: '참여자의 상태와 개별 안내에 맞춰 진행 범위를 정해 주세요.' },
  { id: 'weather-activity-form', title: '오늘 마음 날씨', category: 'activities', format: 'word', href: '/inae1/care/templates/form-17.docx', filename: '살피소_오늘마음날씨.docx', description: '날씨에 빗대어 자신의 느낌을 고르고 대화하는 정서표현 활동자료입니다.', tags: ['마음 표현', '선택', '대화'] },
  { id: 'phone-activity-form', title: '스마트폰 안전사용 교육', category: 'activities', format: 'word', href: '/inae1/care/templates/form-18.docx', filename: '살피소_스마트폰안전사용.docx', description: '전화·문자·사진과 의심 문자를 주제로 생활 속 스마트폰 사용을 살펴보는 교육자료입니다.', tags: ['전화와 문자', '스마트폰', '생활 교육'] },
  { id: 'casebook-tool', title: '현장 대표 사례 읽기', category: 'learning', format: 'tool', href: '/inae1/care/practice-center.html?field=elder#casebook', action: '사례 자료 열기', description: '현장 교육용 대표 사례를 읽고 판단 근거와 기록 관점, 팀에서 함께 다룰 질문을 살펴봅니다.', tags: ['교육용 사례', '노인·장애인복지', '현장 토론'] },
  { id: 'supervision-tool', title: '사례 슈퍼비전', category: 'casework', format: 'tool', href: '/inae1/care/practice-center.html?field=elder#cases', action: '학습 도구 열기', description: '가상사례의 선택지를 검토하고 해설과 기록 예시를 비교한 뒤 팀 회의 메모를 Word로 정리합니다.', tags: ['판단 연습', '해설', '회의 메모'] },
  { id: 'teaching-tool', title: '직원교육 강의 설계', category: 'learning', format: 'tool', href: '/inae1/care/practice-center.html?field=elder#teaching', action: '작성 도구 열기', description: '교육 대상과 20·30·45·60분 시간에 맞춰 진행표와 강사용 안내, 참여자 활동지를 만듭니다.', tags: ['직원교육', '강사 진행안', 'Word 출력'] },
  { id: 'proposal-tool', title: '프로포절 설계', category: 'planning', format: 'tool', href: '/inae1/care/practice-center.html?field=elder#proposal', action: '작성 도구 열기', description: '필요성에서 활동·성과·측정으로 이어지는 사업 내용을 정리하고 예산 항목별 합계를 확인합니다.', tags: ['사업 논리', '예산 산출', '공모 준비'] },
  { id: 'metrics-tool', title: '사업 데이터 분석', category: 'planning', format: 'tool', href: '/inae1/care/practice-center.html?field=elder#data', action: '분석 도구 열기', description: '월별 집계값을 입력해 참여·예산·설문 지표의 계산식과 기간별 실적을 확인하고 분석표로 내보냅니다.', tags: ['월별 집계', '달성률', '실적 분석'] },
  { id: 'review-tool', title: '프로포절 모의 심의', category: 'learning', format: 'tool', href: '/inae1/care/practice-center.html?field=elder#review', action: '학습 도구 열기', description: '신청요건과 사업 내용의 판단 근거를 나누어 기록하고, 내부 연습용 기준으로 보완 의견을 정리합니다.', tags: ['내부 연습', '판단 근거', '보완 의견'], note: '실제 공모 심사기준을 대신하는 도구는 아닙니다.' },
  { id: 'audit-tool', title: '감사·지도점검 준비', category: 'operations', format: 'tool', href: '/inae1/care/practice-center.html?field=elder#audit', action: '점검 도구 열기', description: '자체점검 항목마다 증빙 위치, 보완 조치, 담당과 기한을 적고 준비자료를 Word로 내보냅니다.', tags: ['증빙 색인', '보완 계획', '자체점검'] },
  { id: 'promotion-tool', title: '기관 홍보문 작성', category: 'operations', format: 'tool', href: '/inae1/care/practice-center.html?field=elder#promotion', action: '작성 도구 열기', description: '직접 입력한 활동과 확인한 수치로 기관 소식, 릴스 30초 대본, 카드뉴스 4장 문안을 정리합니다.', tags: ['기관 소식', '릴스 대본', '카드뉴스'] },
  { id: 'source-tool', title: '정책·운영규정 비교', category: 'operations', format: 'tool', href: '/inae1/care/practice-center.html?field=elder#sources', action: '자료 비교 도구 열기', description: '기존 실무자료실에서 발행기관과 적용 대상을 살피고 선택한 원문 자료의 기관 적용 검토서를 작성합니다.', tags: ['원문 연결', '적용 대상', '자료 비교'], note: '자료의 시행일과 후속 개정 여부는 연결된 원문에서 확인해 주세요.' },
];

const categoryNames = Object.fromEntries(resourceCategories.map(category => [category.id, category.label]));
const formatNames = { pdf: 'PDF', word: 'Word', tool: '화면 도구' };
const formatSearchTerms = { pdf: 'PDF 인쇄 자료', word: 'Word DOCX 워드 편집 서식', tool: '화면 웹 도구 작성 학습' };
const knownCategories = new Set(resourceCategories.map(category => category.id));
const knownFormats = new Set(['all', 'pdf', 'word', 'tool']);
const clean = value => String(value ?? '').normalize('NFKC').toLocaleLowerCase('ko-KR').replace(/\s+/g, ' ').trim();

export function filterResources(items, filters = {}) {
  const category = knownCategories.has(filters.category) ? filters.category : 'all';
  const format = knownFormats.has(filters.format) ? filters.format : 'all';
  const terms = clean(filters.query).split(' ').filter(Boolean);
  return items.filter(item => {
    if (category !== 'all' && item.category !== category) return false;
    if (format !== 'all' && item.format !== format) return false;
    const haystack = clean([item.title, item.description, categoryNames[item.category], formatSearchTerms[item.format], ...(item.tags || [])].join(' '));
    return terms.every(term => haystack.includes(term));
  });
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function resourceCard(item) {
  const article = element('article', 'library-resource-card');
  const titleId = `resource-${item.id}`;
  article.setAttribute('aria-labelledby', titleId);
  const meta = element('div', 'library-card-meta');
  const badge = element('span', 'library-format-badge', formatNames[item.format]);
  badge.dataset.format = item.format;
  meta.append(badge, element('span', '', categoryNames[item.category]));
  if (item.pages) meta.append(element('span', '', `${item.pages}쪽`));
  const heading = element('h3', '', item.title);
  heading.id = titleId;
  article.append(meta, heading, element('p', '', item.description));
  const tags = element('ul', 'library-tags');
  tags.setAttribute('aria-label', '자료 키워드');
  item.tags.forEach(tag => tags.append(element('li', '', tag)));
  article.append(tags);
  const actions = element('div', 'library-card-actions');
  const primaryText = item.format === 'pdf' ? 'PDF 열기' : item.format === 'word' ? 'Word 내려받기' : item.action;
  const primary = element('a', 'library-card-primary', primaryText);
  primary.href = item.href;
  primary.setAttribute('aria-label', `${item.title} · ${primaryText}${item.format === 'pdf' ? ' · 새 창' : ''}`);
  if (item.format === 'pdf') { primary.target = '_blank'; primary.rel = 'noopener'; }
  if (item.format === 'word') primary.download = item.filename;
  actions.append(primary);
  if (item.format === 'pdf') {
    const download = element('a', 'library-card-secondary', '내려받기');
    download.href = item.href;
    download.download = item.filename;
    download.setAttribute('aria-label', `${item.title} PDF 내려받기`);
    actions.append(download);
  }
  article.append(actions);
  if (item.note) article.append(element('small', 'library-resource-note', item.note));
  return article;
}

function startCatalogue() {
  const form = document.getElementById('resource-filters');
  if (!form) return;
  const query = document.getElementById('resource-query');
  const format = document.getElementById('resource-format');
  const categories = document.getElementById('category-filters');
  const list = document.getElementById('resource-list');
  const count = document.getElementById('resource-count');
  const empty = document.getElementById('resource-empty');
  const clear = document.getElementById('clear-query');
  const reset = document.getElementById('reset-filters');
  let category = 'all';

  function readLocation() {
    const params = new URLSearchParams(location.search);
    query.value = (params.get('q') || '').slice(0, 120);
    format.value = knownFormats.has(params.get('format')) ? params.get('format') : 'all';
    category = knownCategories.has(params.get('category')) ? params.get('category') : 'all';
  }

  function updateLocation() {
    const url = new URL(location.href);
    for (const key of ['q', 'format', 'category']) url.searchParams.delete(key);
    if (query.value.trim()) url.searchParams.set('q', query.value.trim());
    if (format.value !== 'all') url.searchParams.set('format', format.value);
    if (category !== 'all') url.searchParams.set('category', category);
    history.replaceState(null, '', url);
  }

  const categoryButtons = new Map();
  categories.replaceChildren();
  for (const option of resourceCategories) {
    const button = element('button');
    button.innerHTML = `<svg class="choice-art" aria-hidden="true" focusable="false" viewBox="0 0 64 64" width="64" height="64"><use href="/inae1/care/activity-studio/menu-art.svg#${option.id}"></use></svg>`;
    button.append(element('span','category-label',option.label));
    const categoryTotal = option.id === 'all' ? resources.length : resources.filter(item => item.category === option.id).length;
    button.type = 'button';
    button.dataset.category = option.id;
    button.append(element('span', 'library-category-count', String(categoryTotal)));
    button.setAttribute('aria-label', `${option.label} · ${categoryTotal}개 자료`);
    button.addEventListener('click', () => { category = option.id; render(true); });
    categoryButtons.set(option.id, button);
    categories.append(button);
  }

  function render(syncLocation = false) {
    const filtered = filterResources(resources, { query: query.value, format: format.value, category });
    const fragment = document.createDocumentFragment();
    filtered.forEach(item => fragment.append(resourceCard(item)));
    list.replaceChildren(fragment);
    list.hidden = filtered.length === 0;
    empty.hidden = filtered.length !== 0;
    clear.hidden = !query.value;
    const active = Boolean(query.value.trim() || format.value !== 'all' || category !== 'all');
    reset.hidden = !active;
    count.replaceChildren();
    const shown = element('strong', '', `${filtered.length}개 자료`);
    count.append(shown, document.createTextNode(active ? ` · 전체 ${resources.length}개 중` : ' · 파일과 화면 도구를 함께 확인하세요.'));
    for (const [id, button] of categoryButtons) button.setAttribute('aria-pressed', String(id === category));
    for (const link of quickFormats) {
      if (link.dataset.quickFormat===format.value) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    }
    if (syncLocation) updateLocation();
  }

  function resetFilters() {
    query.value = '';
    format.value = 'all';
    category = 'all';
    render(true);
    query.focus();
  }

  const quickFormats=document.querySelectorAll('[data-quick-format]');
  for (const link of quickFormats) link.addEventListener('click', event=>{
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    format.value = link.dataset.quickFormat;
    render(true);
    count.tabIndex=-1;
    count.focus({preventScroll:true});
    count.scrollIntoView({block:'start'});
  });
  form.addEventListener('submit', event => { event.preventDefault(); render(true); });
  query.addEventListener('input', () => render(true));
  format.addEventListener('change', () => render(true));
  clear.addEventListener('click', () => { query.value = ''; render(true); query.focus(); });
  reset.addEventListener('click', resetFilters);
  document.getElementById('empty-reset').addEventListener('click', resetFilters);
  window.addEventListener('popstate', () => { readLocation(); render(); });
  readLocation();
  render();
}

if (typeof document !== 'undefined') startCatalogue();
