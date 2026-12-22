const button=document.querySelector('[data-share-info]');
const status=document.querySelector('[data-share-status]');
if(button){
  button.hidden=false;
  button.addEventListener('click',async()=>{
    const url=new URL('/inae1/care/care-info.html',location.origin);
    url.searchParams.set('utm_source','other');url.searchParams.set('utm_medium','social');
    const title='산청 통합돌봄·비용 안내 | 살피소';
    const text='우리 가족에게 필요한 돌봄, 어디서부터 알아볼까요? 산청 통합돌봄 대상·서비스·비용과 신청 방법을 확인하세요.';
    try{
      if(navigator.share)await navigator.share({title,text,url:url.href});
      else{await navigator.clipboard.writeText(`${text}\n${url.href}`);status.textContent='안내 문구와 링크를 복사했습니다. 가족에게 보내 주세요.';}
      window.dispatchEvent(new Event('salpiso:share'));
    }catch(error){
      if(error.name==='AbortError')return;
      status.replaceChildren(document.createTextNode('아래 주소를 길게 눌러 복사해 주세요. '));
      const link=document.createElement('a');link.href=url.href;link.textContent=url.href;link.style.overflowWrap='anywhere';status.append(link);
    }
  });
}
