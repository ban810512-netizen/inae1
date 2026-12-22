import { categories } from './content.mjs';
import { createPuzzle, renderPuzzleWorksheet } from './puzzles.mjs';
import { renderWorksheetArt } from './worksheet-art.mjs';

export const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const levelNames = { easy:'편안하게', normal:'차근차근', challenge:'조금 더 도전' };
export const modeNames = { one:'1:1 방문', group:'소그룹', family:'가족과 함께' };
export function koreaDate() { return new Intl.DateTimeFormat('sv-SE', { timeZone:'Asia/Seoul', year:'numeric',month:'2-digit',day:'2-digit' }).format(new Date()); }
export function categoryOf(activity) { return categories.find(c => c.id === activity.category); }
export function seedFor(activity, date = koreaDate()) { return [...`${date}:${activity.id}`].reduce((n,c)=>(n*31+c.codePointAt(0))>>>0,17); }
function gameSetup(activity, level) {
  if(!activity.game)return '';
  const p=createPuzzle(activity.game,level,1);
  const descriptions={memory:()=>`같은 물건 ${p.cards.length/2}쌍, 총 ${p.cards.length}장의 카드로 진행합니다.`,wordsearch:()=>`${p.size}×${p.size} 글자판에서 낱말 ${p.words.length}개를 찾습니다.`,market:()=>`${p.items.length}개 품목의 가격표를 보고 ${p.questions.length}가지 계산을 합니다.`,sequence:()=>`시간이 적힌 카드 ${p.cards.length}장을 순서대로 놓습니다.`,sort:()=>`${p.options.length}가지 모양을 보며 ${p.rounds.length}문항을 진행합니다.`,bingo:()=>`${p.cells.length}칸 중 원하는 이야기만 골라 나눕니다.`};
  return descriptions[activity.game]?.()||'';
}
export function guideMarkup(activity, level = 'easy') {
  const e = escapeHTML;
  return `<div class="guide-overview"><section><h3>오늘 함께할 일</h3><p>${e(activity.goal)}</p></section><section><h3>준비물</h3><p>${activity.materials.map(e).join(' · ')}</p></section></div>
    <blockquote class="opening-line"><span>이렇게 말을 건네세요</span>“${e(activity.opening)}”</blockquote>
    <ol class="guide-steps">${activity.steps.map((s,i)=>`<li><span class="step-number">${i+1}</span><div><h3>${e(s.title)} <small>${s.minutes}분</small></h3><p>${e(s.text)}</p></div></li>`).join('')}</ol>
    <div class="adaptation-box"><h3>${e(levelNames[level])} 진행하기</h3>${activity.game?`<p><strong>화면 놀이:</strong> ${e(gameSetup(activity,level))}</p><p style="margin-top:8px"><strong>실물 활동으로 조정할 때:</strong> ${e(activity.adaptations[level] || activity.adaptations.easy)}</p>`:`<p>${e(activity.adaptations[level] || activity.adaptations.easy)}</p>`}</div>
    <section class="guide-questions"><h3>이야기를 잇는 질문</h3><ul>${activity.prompts.map(p=>`<li>${e(p)}</li>`).join('')}</ul></section>
    <p class="care-note"><strong>함께 살펴주세요</strong> ${e(activity.care)}</p>
    <p class="closing-line"><strong>마무리 한마디</strong> “${e(activity.closing)}”</p>`;
}
export function worksheetMarkup(activity, {level='easy', seed=seedFor(activity), answers=false} = {}) {
  const e = escapeHTML;
  if(activity.game) return renderPuzzleWorksheet(activity.game, { level, seed, answers });
  const w = activity.worksheet;
  const items = Array.isArray(w.items) ? w.items : [];
  return `<section class="participant-sheet"><h3>${e(w.heading)}</h3><p class="sheet-instruction">${e(w.instruction)}</p>${renderWorksheetArt(activity)}
    ${items.length ? `<div class="sheet-items ${w.kind==='cards'?'cut-cards':''}">${items.map(item=>`<div>${w.kind==='checklist'?'<span class="empty-check" aria-hidden="true"></span>':''}${e(item)}</div>`).join('')}</div>` : ''}
    <div class="sheet-prompts ${e(w.kind)}">${w.prompts.map((p,i)=>`<section><h4><span>${i+1}</span>${e(p)}</h4><div class="response-space ${w.kind==='drawing' && i===0 ? 'draw-space':''}">${w.kind==='drawing' && i===0 ? '<span>그림·색·스티커로 자유롭게 표현해요.</span>' : ''}</div></section>`).join('')}</div>
    <p class="sheet-reassurance">글로 쓰기 어려우면 말하거나 가리켜도 좋아요. 함께한 분이 대신 적어도 됩니다.</p>
    ${answers?'<p class="answer-note">이 활동은 정해진 정답이 없습니다. 참여자가 고른 것과 표현한 내용을 존중합니다.</p>':''}</section>`;
}
export function paperFrame(activity, inner, {label='참여자 활동지',level='easy'}={}) {
  const c = categoryOf(activity); const e=escapeHTML;
  return `<article class="print-sheet"><header class="paper-header"><span>살피소 · 어르신 활동실</span><span>${e(label)}</span></header><div class="paper-title"><p>${e(c?.name)} · ${activity.duration}분 · ${e(levelNames[level])}</p><h1>${e(activity.title)}</h1></div><div class="paper-fields"><span>활동일: ____________</span><span>참여 번호: ____________</span></div>${inner}<footer class="paper-footer"><span>산청인애노인통합지원센터 · 살피소</span><span>쉬어도, 도움받아도 괜찮아요.</span></footer></article>`;
}
