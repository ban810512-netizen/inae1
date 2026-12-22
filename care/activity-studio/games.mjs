import {createPuzzle, escapeHTML} from './puzzles.mjs';

const h = escapeHTML;
const won = value => value.toLocaleString('ko-KR')+'원';

/** Mount one self-contained activity. Call the returned cleanup before removing it. */
export function mountGame(container, type, {level='easy',seed=1,onComplete=()=>{},onPuzzleChange=()=>{}}={}) {
  if (!container || typeof container.replaceChildren !== 'function') throw new TypeError('활동을 표시할 영역이 필요합니다.');
  const abort = new AbortController();
  let disposed = false, run = 0, completed = false, puzzle, state;

  function reset(focus=false) {
    const currentSeed = run === 0 ? seed : ((Number(seed) >>> 0) + Math.imul(run, 2654435761)) >>> 0;
    puzzle = createPuzzle(type,level,currentSeed);
    completed = false;
    state = {open:[],matched:new Set(),found:new Set(),foundCells:new Set(),start:null,focusedCell:0,round:0,correct:false,chosen:null,order:[],bingo:new Set(),lastBingo:null};
    container.innerHTML = '<section class="sg-game" aria-label="'+h(puzzle.title)+'"><div class="sg-game-heading"><div><h3 tabindex="-1">'+h(puzzle.title)+'</h3><p>'+h(puzzle.instruction)+'</p></div><button class="sg-restart" type="button" data-action="restart">새로 하기</button></div><div class="sg-progress" data-progress></div><p class="sg-status" role="status" aria-live="polite" aria-atomic="true" data-status>천천히 시작해 보세요. 시간제한은 없습니다.</p><div class="sg-play" data-play></div></section>';
    draw();
    try { onPuzzleChange({seed:currentSeed}); } catch { /* Printing controls must not interrupt the activity. */ }
    if (focus) container.querySelector('h3').focus();
  }

  function say(text) {
    if (disposed) return;
    const status = container.querySelector('[data-status]');
    if (status) status.textContent = text;
  }

  function finish(label) {
    if (completed || disposed) return;
    completed = true;
    say(label+'. 함께해 주셔서 고맙습니다. 새로 하기를 누르면 다른 구성으로 다시 할 수 있어요.');
    try { onComplete({type,label,level}); } catch { /* An external record action must not interrupt the activity. */ }
  }

  function focus(selector) {
    const element = container.querySelector(selector);
    if (element && !element.disabled) element.focus({preventScroll:true});
  }

  function draw(focusSelector) {
    if (disposed) return;
    const play = container.querySelector('[data-play]');
    const progress = container.querySelector('[data-progress]');
    if (type === 'memory') {
      progress.textContent = '찾은 짝 '+state.matched.size+' / '+puzzle.pairs;
      play.innerHTML = '<div class="sg-memory" style="--sg-columns:4">'+puzzle.cards.map((card,i)=>{
        const matched = state.matched.has(card.pairId);
        const visible = matched || state.open.includes(i);
        return '<button type="button" class="sg-memory-card'+(visible?' sg-revealed':'')+(matched?' sg-matched':'')+'" data-action="memory" data-index="'+i+'" '+(matched?'disabled ':'')+'aria-label="'+(i+1)+'번 카드, '+(visible?h(card.label)+(matched?', 짝을 찾았어요':''):'뒤집기')+'"><span class="sg-card-icon" aria-hidden="true">'+(visible?h(card.icon):'✿')+'</span><span>'+ (visible?h(card.label):'열어 보기')+'</span></button>';
      }).join('')+'</div><p class="sg-help">같지 않은 두 카드는 다음 카드를 누르면 다시 뒤집힙니다.</p>';
    } else if (type === 'wordsearch') {
      progress.textContent = '찾은 낱말 '+state.found.size+' / '+puzzle.words.length;
      play.innerHTML = '<ul class="sg-word-list" aria-label="찾을 낱말">'+puzzle.words.map(w=>'<li class="'+(state.found.has(w.word)?'sg-word-found':'')+'">'+(state.found.has(w.word)?'✓ ':'')+h(w.word)+'</li>').join('')+'</ul><div class="sg-wordgrid" role="group" aria-label="낱말 글자판. 첫 글자와 마지막 글자를 차례로 선택하세요." style="--sg-size:'+puzzle.size+'">'+puzzle.grid.flatMap((row,r)=>row.map((letter,c)=>{
        const i=r*puzzle.size+c, cell=r+':'+c;
        return '<button type="button" class="sg-letter'+(state.start===i?' sg-selected':'')+(state.foundCells.has(cell)?' sg-letter-found':'')+'" data-action="letter" data-cell="'+i+'" tabindex="'+(state.focusedCell===i?'0':'-1')+'" aria-pressed="'+(state.start===i)+'" aria-label="'+(r+1)+'행 '+(c+1)+'열 '+h(letter)+(state.foundCells.has(cell)?', 찾은 글자':'')+'">'+h(letter)+'</button>';
      })).join('')+'</div><div class="sg-toolbar"><button type="button" data-action="clear-selection" '+(state.start===null?'disabled':'')+'>선택 취소</button><button type="button" data-action="word-hint">첫 글자 도움</button></div><p class="sg-help">대각선은 없습니다. 키보드 방향키로 글자 사이를 이동하고 Enter로 선택할 수 있어요.</p>';
    } else if (type === 'market') {
      progress.textContent = '계산 '+Math.min(state.round+1,puzzle.questions.length)+' / '+puzzle.questions.length;
      const items = '<div class="sg-shopping" aria-label="연습용 장바구니 가격">'+puzzle.items.map(item=>'<article><span aria-hidden="true">'+h(item.icon)+'</span><strong>'+h(item.label)+'</strong><div>'+won(item.price)+' × '+item.quantity+'개</div></article>').join('')+'</div><p class="sg-help">연습용 가격입니다. 실제 판매가격과 다릅니다.</p>';
      if (state.round>=puzzle.questions.length) play.innerHTML=items+'<div class="sg-celebrate"><strong>장보기를 마쳤어요</strong><p>합계는 '+won(puzzle.total)+'입니다. 오늘 사고 싶은 물건도 이야기해 보세요.</p></div>';
      else {
        const q=puzzle.questions[state.round];
        play.innerHTML=items+'<h4 class="sg-question">'+h(q.prompt)+'</h4><div class="sg-choices">'+q.choices.map(value=>'<button type="button" data-action="market-answer" data-value="'+value+'" '+(state.correct?'disabled ':'')+'class="'+(state.correct&&value===q.answer?'sg-correct':'')+'">'+won(value)+(state.correct&&value===q.answer?' ✓':'')+'</button>').join('')+'</div>'+(state.correct?'<button class="sg-next" type="button" data-action="market-next">'+(state.round===puzzle.questions.length-1?'계산 마치기':'다음 계산')+'</button>':'<button class="sg-hint" type="button" data-action="market-hint">계산 도움 보기</button>');
      }
    } else if (type === 'sequence') {
      progress.textContent = '놓은 카드 '+state.order.length+' / '+puzzle.cards.length;
      play.innerHTML = '<h4 class="sg-question">내가 고른 순서</h4><div class="sg-sequence-order" aria-label="선택한 순서">'+(state.order.length?state.order.map((id,i)=>{const c=puzzle.cards.find(x=>x.id===id);return '<button type="button" data-action="remove-step" data-index="'+i+'" aria-label="'+(i+1)+'번째 '+h(c.label)+' 선택 취소"><b>'+(i+1)+'</b><span>'+h(c.time)+' '+h(c.label)+'</span><small>취소</small></button>';}).join(''):'<p class="sg-empty">아래에서 가장 이른 시간의 카드를 골라 주세요.</p>')+'</div><h4 class="sg-question">순서대로 골라 주세요</h4><div class="sg-sequence-bank">'+puzzle.cards.map(c=>'<button type="button" data-action="sequence" data-id="'+h(c.id)+'" '+(state.order.includes(c.id)?'disabled':'')+'><span aria-hidden="true">'+h(c.icon)+'</span><strong>'+h(c.time)+'</strong><span>'+h(c.label)+'</span></button>').join('')+'</div><div class="sg-toolbar"><button class="sg-next" type="button" data-action="check-sequence" '+(state.order.length!==puzzle.cards.length?'disabled':'')+'>순서 확인</button><button type="button" data-action="sequence-hint">시간 도움 보기</button></div><p class="sg-help">위의 선택한 카드를 누르면 해당 카드만 빼고 다시 놓을 수 있어요.</p>';
    } else if (type === 'sort') {
      progress.textContent = '모양 '+Math.min(state.round+1,puzzle.rounds.length)+' / '+puzzle.rounds.length;
      if (state.round>=puzzle.rounds.length) play.innerHTML='<div class="sg-celebrate"><strong>모양을 모두 살펴봤어요</strong><p>우리 주변에서 동그라미나 세모를 하나 더 찾아볼까요?</p></div>';
      else {
        const round=puzzle.rounds[state.round], option=puzzle.options.find(o=>o.id===round.targetId);
        play.innerHTML='<h4 class="sg-question">'+h(round.prompt)+'</h4><div class="sg-shape-stage"><span class="sg-shape" role="img" aria-label="제시 도형: '+h(option.label)+'" style="color:'+round.color+';transform:rotate('+round.rotation+'deg)">'+h(option.symbol)+'</span></div><div class="sg-choices sg-shape-choices">'+puzzle.options.map(o=>'<button type="button" data-action="sort-answer" data-value="'+o.id+'" '+(state.correct?'disabled ':'')+'class="'+(state.correct&&o.id===round.targetId?'sg-correct':'')+'"><span aria-hidden="true">'+h(o.symbol)+'</span>'+h(o.label)+(state.correct&&o.id===round.targetId?' ✓':'')+'</button>').join('')+'</div>'+(state.correct?'<button class="sg-next" type="button" data-action="sort-next">'+(state.round===puzzle.rounds.length-1?'모양 활동 마치기':'다음 모양')+'</button>':'');
      }
    } else if (type === 'bingo') {
      progress.textContent = '고른 이야기 '+state.bingo.size+'개';
      const selected = puzzle.cells.find(c=>c.id===state.lastBingo);
      play.innerHTML = '<div class="sg-bingo" aria-label="이야기 빙고판">'+puzzle.cells.map(c=>'<button type="button" data-action="bingo" data-id="'+h(c.id)+'" class="'+(state.bingo.has(c.id)?'sg-bingo-selected':'')+'" aria-pressed="'+state.bingo.has(c.id)+'"><span aria-hidden="true">'+(state.bingo.has(c.id)?'✓':'○')+'</span><strong>'+h(c.label)+'</strong></button>').join('')+'</div><div class="sg-story-prompt" aria-live="polite">'+(selected?'<strong>'+h(selected.label)+'</strong><p>'+h(selected.prompt)+'</p>':'<p>이야기하고 싶은 칸을 하나 골라 주세요.</p>')+'</div><button class="sg-next" type="button" data-action="bingo-finish" '+(!state.bingo.size||completed?'disabled':'')+'>'+(completed?'이야기를 마쳤어요':'이만큼 나누고 마치기')+'</button><p class="sg-help">빙고 줄을 꼭 완성하지 않아도 좋아요. 하고 싶지 않은 이야기는 건너뛰세요.</p>';
    }
    if (focusSelector) focus(focusSelector);
  }

  function handleMemory(index) {
    const card=puzzle.cards[index];
    if (!card || state.matched.has(card.pairId) || state.open.includes(index)) return;
    if (state.open.length===2) state.open=[];
    state.open.push(index);
    if (state.open.length===2) {
      const first=puzzle.cards[state.open[0]], second=puzzle.cards[state.open[1]];
      if (first.pairId===second.pairId) {
        state.matched.add(first.pairId);
        state.open=[];
        draw();
        if (state.matched.size===puzzle.pairs) {
          finish(puzzle.pairs+'쌍을 찾았어요');
          focus('h3');
        } else {
          say(first.label+' 짝을 찾았어요. 다음 짝도 천천히 살펴보세요.');
          focus('[data-action="memory"]:not([disabled])');
        }
        return;
      }
      say('다른 물건 두 개예요. 위치를 살펴보고 다음 카드를 눌러 주세요.');
    } else say(card.label+' 카드예요. 다른 한 장을 골라 주세요.');
    draw('[data-action="memory"][data-index="'+index+'"]');
  }

  function handleLetter(index) {
    if (!Number.isInteger(index) || index<0 || index>=puzzle.size*puzzle.size) return;
    state.focusedCell=index;
    if (state.start===null) {
      state.start=index;
      say('첫 글자를 골랐어요. 같은 낱말의 마지막 글자를 눌러 주세요.');
    } else if (state.start===index) {
      state.start=null;
      say('선택을 취소했어요. 다른 첫 글자를 고를 수 있어요.');
    } else {
      const r1=Math.floor(state.start/puzzle.size),c1=state.start%puzzle.size,r2=Math.floor(index/puzzle.size),c2=index%puzzle.size;
      if (r1!==r2 && c1!==c2) {
        state.start=null;
        say('가로 또는 세로로 이어진 낱말을 골라 주세요. 다시 첫 글자부터 선택할 수 있어요.');
      } else {
        const dr=Math.sign(r2-r1),dc=Math.sign(c2-c1),length=Math.max(Math.abs(r2-r1),Math.abs(c2-c1))+1;
        const cells=Array.from({length},(_,i)=>({row:r1+dr*i,col:c1+dc*i}));
        const word=cells.map(c=>puzzle.grid[c.row][c.col]).join('');
        const reversed=[...word].reverse().join('');
        const found=puzzle.words.find(w=>w.word===word || w.word===reversed);
        state.start=null;
        if (found) {
          const existed=state.found.has(found.word);
          state.found.add(found.word);
          cells.forEach(c=>state.foundCells.add(c.row+':'+c.col));
          say(existed?'이미 찾은 '+found.word+'예요. 다른 낱말도 찾아볼까요?':found.word+'를 찾았어요.');
        } else say('찾을 낱말 목록과 다시 비교해 보세요. 첫 글자 도움도 사용할 수 있어요.');
      }
    }
    draw('[data-cell="'+index+'"]');
    if (state.found.size===puzzle.words.length) finish(puzzle.words.length+'개 낱말을 찾았어요');
  }

  function handleClick(event) {
    const button=event.target.closest('button[data-action]');
    if (!button || !container.contains(button) || button.disabled || disposed) return;
    // Keep game controls separate from the surrounding studio's delegated actions.
    event.stopPropagation();
    const action=button.dataset.action;
    if (action==='restart') {run++;reset(true);return;}
    if (action==='memory') {handleMemory(Number(button.dataset.index));return;}
    if (action==='letter') {handleLetter(Number(button.dataset.cell));return;}
    if (action==='clear-selection') {state.start=null;draw('[data-cell="'+state.focusedCell+'"]');say('선택을 취소했어요.');return;}
    if (action==='word-hint') {
      const next=puzzle.words.find(w=>!state.found.has(w.word));
      if (!next) {say('모든 낱말을 찾았어요.');return;}
      const cell=next.cells[0];
      state.start=cell.row*puzzle.size+cell.col;state.focusedCell=state.start;
      draw('[data-cell="'+state.start+'"]');
      say(next.word+'의 첫 글자를 골라 드렸어요. '+(cell.row+1)+'행 '+(cell.col+1)+'열에서 마지막 글자까지 찾아보세요.');
      return;
    }
    if (action==='market-answer') {
      const q=puzzle.questions[state.round];
      if (!q || state.correct) return;
      if (Number(button.dataset.value)===q.answer) {
        state.correct=true;draw('[data-action="market-next"]');say(won(q.answer)+'입니다. 다음으로 넘어가도 좋아요.');
      } else say('가격과 개수를 다시 살펴볼까요? 계산 도움 보기를 눌러 함께 계산할 수도 있어요.');
      return;
    }
    if (action==='market-hint') {
      const calculation=puzzle.items.map(i=>h(i.label)+' '+won(i.price)+' × '+i.quantity+' = '+won(i.price*i.quantity)).join(', ');
      const hints=[calculation+'. 각 금액을 모두 더해 보세요.',won(puzzle.payment)+'에서 합계 '+won(puzzle.total)+'을 빼 보세요.','합계 '+won(puzzle.total)+'에 '+h(puzzle.items[0].label)+' 한 개 '+won(puzzle.items[0].price)+'를 더해 보세요.'];
      say(hints[state.round]);return;
    }
    if (action==='market-next' && state.correct) {
      state.round++;state.correct=false;draw('[data-action="market-answer"]');
      if (state.round>=puzzle.questions.length) {finish('장보기 계산 '+puzzle.questions.length+'문제를 살펴봤어요');focus('h3');}
      else say('다음 계산입니다. 천천히 살펴보세요.');
      return;
    }
    if (action==='sequence') {
      if (state.order.includes(button.dataset.id)) return;
      state.order.push(button.dataset.id);draw();
      if (state.order.length===puzzle.cards.length) {say('모든 카드를 놓았어요. 순서를 확인해 보세요.');focus('[data-action="check-sequence"]');}
      else {say(state.order.length+'번째 카드를 놓았어요. 다음 시간을 골라 주세요.');focus('[data-action="sequence"]:not([disabled])');}
      return;
    }
    if (action==='remove-step') {state.order.splice(Number(button.dataset.index),1);draw('[data-action="sequence"]:not([disabled])');say('카드를 뺐어요. 원하는 순서로 다시 놓아 보세요.');return;}
    if (action==='check-sequence') {
      if (state.order.every((id,i)=>id===puzzle.answerIds[i]) && state.order.length===puzzle.answerIds.length) finish('하루 일정을 시간 순서로 놓았어요');
      else say('시간을 다시 비교해 볼까요? 위에서 바꿀 카드를 누르면 빼고 다시 놓을 수 있어요.');
      return;
    }
    if (action==='sequence-hint') {say('빠른 시간부터 '+[...puzzle.cards].sort((a,b)=>a.order-b.order).map(c=>c.time).join(', ')+' 순서예요.');return;}
    if (action==='sort-answer') {
      const round=puzzle.rounds[state.round];
      if (!round || state.correct) return;
      if (button.dataset.value===round.targetId) {state.correct=true;draw('[data-action="sort-next"]');say(puzzle.options.find(o=>o.id===round.targetId).label+'입니다. 잘 살펴봤어요.');}
      else say('도형의 바깥 모양을 다시 살펴볼까요? 보기의 작은 모양과 비교해도 좋아요.');
      return;
    }
    if (action==='sort-next' && state.correct) {
      state.round++;state.correct=false;draw('[data-action="sort-answer"]');
      if (state.round>=puzzle.rounds.length) {finish(puzzle.rounds.length+'개 모양을 살펴봤어요');focus('h3');}
      else say('다음 모양입니다. 색과 방향보다 모양을 살펴보세요.');
      return;
    }
    if (action==='bingo') {
      const id=button.dataset.id;
      if (state.bingo.has(id)) state.bingo.delete(id); else state.bingo.add(id);
      state.lastBingo=state.bingo.has(id)?id:null;draw('[data-action="bingo"][data-id="'+id+'"]');
      const patterns=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      const lines=patterns.filter(line=>line.every(i=>state.bingo.has(puzzle.cells[i].id))).length;
      say(state.bingo.size+'개 이야기를 골랐어요.'+(lines?' 한 줄이 이어졌네요.':'')+' 원하는 만큼 나누고 마쳐도 괜찮아요.');
      return;
    }
    if (action==='bingo-finish' && state.bingo.size) {finish('이야기 칸 '+state.bingo.size+'개를 골랐어요');draw();focus('h3');}
  }

  container.addEventListener('click',handleClick,{signal:abort.signal});
  container.addEventListener('keydown',event=>{
    if (type!=='wordsearch' || disposed || !event.target.matches('[data-cell]')) return;
    const moves={ArrowRight:1,ArrowLeft:-1,ArrowDown:puzzle.size,ArrowUp:-puzzle.size};
    if (!(event.key in moves)) return;
    event.preventDefault();
    const current=Number(event.target.dataset.cell),row=Math.floor(current/puzzle.size),col=current%puzzle.size;
    let target=current+moves[event.key];
    if ((event.key==='ArrowRight'&&col===puzzle.size-1)||(event.key==='ArrowLeft'&&col===0)||(event.key==='ArrowUp'&&row===0)||(event.key==='ArrowDown'&&row===puzzle.size-1)) target=current;
    state.focusedCell=target;
    for (const cell of container.querySelectorAll('[data-cell]')) cell.tabIndex=Number(cell.dataset.cell)===target?0:-1;
    focus('[data-cell="'+target+'"]');
  },{signal:abort.signal});

  reset();
  return () => {disposed=true;abort.abort();container.replaceChildren();};
}
