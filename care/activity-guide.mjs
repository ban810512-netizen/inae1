/** Share only the public guide URL; activity records never enter this flow. */
export async function shareGuide({url, title='', text='', navigatorObject=globalThis.navigator}={}) {
  const link = new URL(url, globalThis.location?.href || 'https://salpiso-care.ban810512.chatgpt.site');
  if (!['https:','http:'].includes(link.protocol)) throw new TypeError('공유할 수 없는 주소입니다.');
  const data = {title:String(title),text:String(text),url:link.href};
  if (typeof navigatorObject?.share === 'function') {
    let available = true;
    try { available = typeof navigatorObject.canShare !== 'function' || navigatorObject.canShare(data); } catch { available = false; }
    if (available) {
      try {
        await navigatorObject.share(data);
        return {state:'shared',url:link.href};
      } catch (error) {
        if (error?.name === 'AbortError') return {state:'cancelled',url:link.href};
      }
    }
  }
  if (typeof navigatorObject?.clipboard?.writeText === 'function') {
    try {
      await navigatorObject.clipboard.writeText(link.href);
      return {state:'copied',url:link.href};
    } catch { /* Keep a visible manual-copy route when clipboard access is unavailable. */ }
  }
  return {state:'manual',url:link.href};
}

if (typeof document !== 'undefined') {
  document.querySelectorAll('[data-guide-share]').forEach(button => {button.hidden=false;});
  document.addEventListener('click',async event => {
    if (!(event.target instanceof Element)) return;
    const button=event.target.closest('button[data-guide-share]');
    if (!button || button.disabled) return;
    event.preventDefault();
    event.stopPropagation();
    const panel=button.closest('[data-share-panel]');
    const status=panel?.querySelector('[data-share-status]');
    const fallback=panel?.querySelector('[data-share-fallback]');
    const message=value=>{if(status){status.hidden=false;status.textContent=value;}};
    button.disabled=true;
    button.setAttribute('aria-busy','true');
    if(fallback)fallback.hidden=true;
    message('공유 방법을 준비하고 있습니다.');
    try {
      const result=await shareGuide({
        url:button.dataset.shareUrl,
        title:button.dataset.shareTitle || document.title,
        text:button.dataset.shareText || '살피소 어르신 활동 진행안',
      });
      if(result.state==='shared')message('선택한 방식으로 링크 공유를 요청했습니다.');
      if(result.state==='cancelled')message('공유를 취소했습니다.');
      if(result.state==='copied')message('진행안 링크를 복사했습니다. 원하는 곳에 붙여 넣어 주세요.');
      if(result.state==='manual'){
        if(fallback){
          fallback.hidden=false;
          const field=fallback.querySelector('input');
          if(field){field.value=result.url;field.focus();field.select();field.setSelectionRange(0,field.value.length);}
          fallback.scrollIntoView({block:'nearest',behavior:'auto'});
        }
        message('아래 주소를 길게 누르거나 선택해서 복사해 주세요.');
      }
    } catch { message('공유 기능을 열지 못했습니다. 브라우저 주소를 복사해 주세요.'); }
    finally {button.disabled=false;button.removeAttribute('aria-busy');}
  });
}
