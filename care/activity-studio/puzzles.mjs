const LEVELS = ['easy', 'normal', 'challenge'];
const TYPES = ['memory', 'wordsearch', 'market', 'sequence', 'sort', 'bingo'];

export function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function randomSource(seed) {
  let state = 2166136261;
  for (const ch of String(seed)) state = Math.imul(state ^ ch.charCodeAt(0), 16777619);
  return () => {
    state += 0x6D2B79F5;
    let n = state;
    n = Math.imul(n ^ (n >>> 15), n | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(items, random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const OBJECTS = [
  ['apple','사과','🍎'], ['umbrella','우산','☂️'], ['cup','찻잔','☕'],
  ['key','열쇠','🔑'], ['bag','가방','👜'], ['clock','시계','⏰'],
  ['book','책','📘'], ['flower','꽃','🌷'], ['sock','양말','🧦'],
  ['hat','모자','👒'], ['carrot','당근','🥕'], ['phone','전화기','☎️'],
];

const SHOP = [
  {label:'사과',icon:'🍎',price:1500}, {label:'당근',icon:'🥕',price:1000},
  {label:'우유',icon:'🥛',price:2500}, {label:'빵',icon:'🍞',price:2000},
  {label:'고구마',icon:'🍠',price:3000}, {label:'배',icon:'🍐',price:3500},
  {label:'오이',icon:'🥒',price:1000}, {label:'귤',icon:'🍊',price:500},
];

function makeChoices(answer, random) {
  const values = new Set([answer]);
  for (const delta of shuffle([500,-500,1000,-1000,1500,2000], random)) {
    if (answer + delta >= 0) values.add(answer + delta);
    if (values.size === 4) break;
  }
  return shuffle([...values], random);
}

function makeWordsearch(level, random) {
  const index = LEVELS.indexOf(level);
  const size = 6 + index;
  const banks = [
    ['사과','장갑','가방','우산'],
    ['냉장고','고구마','지우개','운동화','색연필'],
    ['세탁기','양말','토마토','수박','신문','마을회관'],
  ];
  const grid = Array.from({length:size}, () => Array(size).fill(''));
  const words = [];
  for (const word of [...banks[index]].sort((a,b) => b.length-a.length)) {
    const candidates = [];
    for (let row=0; row<size; row++) for (let col=0; col<size; col++) {
      if (col + word.length <= size) candidates.push({row,col,dr:0,dc:1});
      if (row + word.length <= size) candidates.push({row,col,dr:1,dc:0});
    }
    const spot = shuffle(candidates, random).find(({row,col,dr,dc}) =>
      [...word].every((letter,i) => !grid[row+dr*i][col+dc*i] || grid[row+dr*i][col+dc*i] === letter));
    if (!spot) throw new Error('낱말을 배치할 수 없습니다.');
    const cells = [...word].map((letter,i) => {
      const row = spot.row+spot.dr*i, col = spot.col+spot.dc*i;
      grid[row][col] = letter;
      return {row,col};
    });
    words.push({word,cells});
  }
  const filler = [...'가나다라마바보소우리마을봄꽃집밥차물손옷밭길장하늘'];
  for (let row=0; row<size; row++) for (let col=0; col<size; col++) {
    if (!grid[row][col]) grid[row][col] = filler[Math.floor(random()*filler.length)];
  }
  return {size,grid,words};
}

const BINGO_ITEMS = [
  ['시장 구경','시장에서 눈길이 가는 물건은 무엇인가요?'],
  ['꽃 구경','좋아하는 꽃이나 나무가 있나요?'],
  ['편지 쓰기','편지나 안부를 전하고 싶은 사람이 있나요?'],
  ['노래 듣기','지금 듣고 싶은 노래를 말해 볼까요?'],
  ['함께 밥 먹기','함께 먹으면 더 좋은 음식은 무엇인가요?'],
  ['소풍 가기','가 보았거나 가 보고 싶은 곳이 있나요?'],
  ['사진 보기','기억하고 싶은 장면을 말이나 그림으로 표현해 볼까요?'],
  ['차 한 잔','쉬는 시간에 무엇을 하며 보내고 싶나요?'],
  ['칭찬 듣기','들으면 기분 좋은 말은 무엇인가요?'],
  ['음식 만들기','만들 줄 알거나 좋아하는 음식을 하나 골라 주세요.'],
  ['동물 만나기','좋아하는 동물은 무엇인가요?'],
  ['이웃 인사','반갑게 인사하고 싶은 사람이 있나요?'],
  ['옛날 놀이','다시 해 보고 싶은 놀이가 있나요?'],
  ['비 오는 날','비 오는 날 떠오르는 풍경이나 소리는 무엇인가요?'],
  ['여름 풍경','여름에 좋아했던 풍경이나 음식을 말해 볼까요?'],
  ['겨울 준비','추운 날을 따뜻하게 보내는 방법은 무엇인가요?'],
  ['좋아하는 색','마음에 드는 색 하나와 그 이유를 골라 주세요.'],
  ['생일 축하','축하받거나 축하해 주고 싶은 일을 이야기해 볼까요?'],
];

export function createPuzzle(type, level='easy', seed=1) {
  if (!TYPES.includes(type)) throw new TypeError('지원하지 않는 활동 종류입니다.');
  if (!LEVELS.includes(level)) level = 'easy';
  const random = randomSource(type + ':' + level + ':' + seed);
  const index = LEVELS.indexOf(level);
  const common = {type,level};
  if (type === 'memory') {
    const pairs = [4,6,8][index];
    const chosen = shuffle(OBJECTS, random).slice(0,pairs);
    const cards = shuffle(chosen.flatMap(([pairId,label,icon]) => [
      {id:pairId+'-a',pairId,label,icon}, {id:pairId+'-b',pairId,label,icon},
    ]), random);
    return {...common,title:'생활물건 짝맞추기',instruction:'카드를 두 장씩 열어 같은 물건의 짝을 찾아보세요.',pairs,cards};
  }
  if (type === 'wordsearch') return {...common,title:'생활 낱말 찾기',instruction:'가로 또는 세로로 이어진 낱말을 찾아 첫 글자와 마지막 글자를 눌러 주세요.',...makeWordsearch(level,random)};
  if (type === 'market') {
    const items = shuffle(SHOP, random).slice(0,index+2).map(item => ({...item,quantity:index===0?1:1+Math.floor(random()*(index+1))}));
    const total = items.reduce((sum,item) => sum+item.price*item.quantity,0);
    const payment = Math.ceil(total/10000)*10000+(total%10000===0?10000:0);
    const questions = [
      {prompt:'장바구니의 물건을 모두 사면 얼마인가요?',answer:total},
      {prompt:payment.toLocaleString('ko-KR')+'원을 내면 거스름돈은 얼마인가요?',answer:payment-total},
      {prompt:items[0].label+'를 한 개 더 사면 총 얼마인가요?',answer:total+items[0].price},
    ].map(q => ({...q,choices:makeChoices(q.answer,random)}));
    return {...common,title:'장바구니 계산',instruction:'아래 연습용 가격표를 보고 천천히 계산해 보세요. 종이에 적거나 함께 계산해도 좋아요.',items,total,payment,questions};
  }
  if (type === 'sequence') {
    const scenarios = [
      [['08:00','아침 인사','☀️'],['10:00','그림책 보기','📘'],['12:00','점심 식사','🍚'],['15:00','창밖 풍경 보기','🌳']],
      [['07:00','일어나기','☀️'],['09:00','아침 식사','🍚'],['12:00','점심 식사','🥣'],['15:00','취미 시간','🎨'],['18:00','저녁 식사','🍲']],
      [['07:30','일어나기','☀️'],['09:00','아침 식사','🍚'],['11:30','사진 보기','🖼️'],['13:00','점심 식사','🥣'],['15:30','취미 시간','🎨'],['18:30','저녁 식사','🍲']],
    ];
    const ordered = scenarios[index].map(([time,label,icon],i) => ({id:'step-'+(i+1),time,label,icon,order:i+1}));
    return {...common,title:'하루 순서 정하기',instruction:'연습용 하루 일정입니다. 시간을 보고 빠른 것부터 차례대로 골라 주세요. 나의 실제 일과와 달라도 괜찮아요.',cards:shuffle(ordered,random),answerIds:ordered.map(c=>c.id)};
  }
  if (type === 'sort') {
    const options = [{id:'circle',label:'동그라미',symbol:'●'},{id:'triangle',label:'세모',symbol:'▲'},{id:'square',label:'네모',symbol:'■'},{id:'star',label:'별',symbol:'★'},{id:'heart',label:'하트',symbol:'♥'}].slice(0,[3,4,5][index]);
    const colors = ['#176b58','#b3472e','#235ca4','#735299'];
    const rounds = Array.from({length:[6,8,10][index]},(_,i) => ({targetId:options[i%options.length].id,color:colors[Math.floor(random()*colors.length)],rotation:index===2?[-30,0,30][Math.floor(random()*3)]:0,prompt:index===0?'보이는 도형의 모양을 골라 주세요.':'색이나 방향이 달라도 모양이 같은 이름을 골라 주세요.'}));
    return {...common,title:'모양 분류',instruction:'색만 보지 말고 모양을 살펴보세요. 보기의 이름과 모양을 함께 확인해도 좋아요.',options,rounds:shuffle(rounds,random)};
  }
  const cells = shuffle(BINGO_ITEMS,random).slice(0,9).map(([label,prompt],i) => ({id:'story-'+i,label,prompt}));
  return {...common,title:'우리 이야기 빙고',instruction:'해 보았거나 이야기하고 싶은 것을 골라 주세요. 말 대신 가리키거나, 건너뛰어도 괜찮아요.',cells};
}

const won = n => n.toLocaleString('ko-KR')+'원';
const h = escapeHTML;

export function renderPuzzleWorksheet(type, {level='easy',seed=1,answers=false}={}) {
  const p = createPuzzle(type,level,seed);
  let body = '';
  if (type === 'memory') {
    body = '<p>카드를 오려 뒤집어 놓고 같은 물건 두 장을 찾아보세요. 오리기는 진행자가 도와주세요.</p><div class="sg-print-cards">'+p.cards.map((c,i)=>'<div class="sg-print-card"><small>'+(i+1)+'</small><span class="sg-print-icon">'+h(c.icon)+'</span><strong>'+h(c.label)+'</strong></div>').join('')+'</div>';
    if (answers) {
      const pairs = [...new Set(p.cards.map(c=>c.pairId))].map(id=>p.cards.map((c,i)=>c.pairId===id?i+1:null).filter(Boolean).join('번·')+'번');
      body += '<p class="sg-answer">같은 짝: '+pairs.join(' / ')+'</p>';
    }
  } else if (type === 'wordsearch') {
    const all = new Set(p.words.flatMap(w=>w.cells.map(c=>c.row+':'+c.col)));
    body = '<p><strong>찾을 낱말:</strong> '+p.words.map(w=>h(w.word)).join(' · ')+'</p><table class="sg-print-wordgrid" aria-label="낱말 찾기 표"><tbody>'+p.grid.map((row,r)=>'<tr>'+row.map((letter,c)=>'<td'+(answers&&all.has(r+':'+c)?' class="sg-answer-cell"':'')+'>'+h(letter)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    if (answers) body+='<ul class="sg-answer">'+p.words.map(w=>'<li>'+h(w.word)+': '+(w.cells[0].row+1)+'행 '+(w.cells[0].col+1)+'열부터 '+(w.cells.at(-1).row+1)+'행 '+(w.cells.at(-1).col+1)+'열</li>').join('')+'</ul>';
  } else if (type === 'market') {
    body = '<table class="sg-print-table"><thead><tr><th>물건</th><th>한 개 가격</th><th>개수</th><th>금액</th></tr></thead><tbody>'+p.items.map(item=>'<tr><th>'+h(item.label)+'</th><td>'+won(item.price)+'</td><td>'+item.quantity+'개</td><td>'+(answers?won(item.price*item.quantity):'________원')+'</td></tr>').join('')+'</tbody></table><ol class="sg-print-questions">'+p.questions.map(q=>'<li>'+h(q.prompt)+'<div class="sg-write-line">'+(answers?won(q.answer):'')+'</div></li>').join('')+'</ol><p class="sg-print-small">연습을 위한 가격이며 실제 판매가격이 아닙니다.</p>';
  } else if (type === 'sequence') {
    body = '<p>시간이 빠른 것부터 빈칸에 1번부터 번호를 적어 주세요.</p><div class="sg-print-sequence">'+p.cards.map(c=>'<div class="sg-print-step"><b>'+h(c.time)+'</b><span>'+h(c.label)+'</span><strong>'+(answers?c.order:'___')+'번</strong></div>').join('')+'</div><p>내 하루에서 좋아하는 시간: ________________________________</p>';
  } else if (type === 'sort') {
    body = '<p><strong>보기:</strong> '+p.options.map(o=>h(o.symbol)+' '+h(o.label)).join(' · ')+'</p><div class="sg-print-sort">'+p.rounds.map((round,i)=>{const o=p.options.find(x=>x.id===round.targetId);return '<div><b>'+(i+1)+'</b><span class="sg-sort-symbol" style="color:'+round.color+';transform:rotate('+round.rotation+'deg)">'+h(o.symbol)+'</span><span>'+(answers?h(o.label):'________')+'</span></div>';}).join('')+'</div>';
  } else {
    body = '<div class="sg-print-bingo">'+p.cells.map(c=>'<div><span>□</span><strong>'+h(c.label)+'</strong></div>').join('')+'</div><p>오늘 더 이야기하고 싶은 것: __________________________</p><div class="sg-write-line"></div>'+(answers?'<p class="sg-answer">정해진 정답이 없습니다. 경험을 확인하거나 평가하지 않고, 선택한 칸에 대해 편안하게 이야기합니다.</p>':'');
  }
  return '<section class="sg-worksheet"><h2>'+h(p.title)+(answers?' · 진행자 참고':'')+'</h2><p>'+h(p.instruction)+'</p>'+body+'</section>';
}
