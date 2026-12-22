const key = 'salpiso.reading.size';
const control = document.querySelector('[data-reading]');
function apply(large) {
  document.documentElement.classList.toggle('largeType',large);
  control.setAttribute('aria-pressed',String(large));
  control.title = large ? '기본 글자 크기로 보기' : '글자 더 크게 보기';
}
if (control) {
  let current = false;
  try { current = localStorage.getItem(key)==='large'; } catch {}
  apply(current);
  control.onclick = () => {
    current = !current;
    apply(current);
    try { localStorage.setItem(key,current?'large':'normal'); } catch {}
  };
}
