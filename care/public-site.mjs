const menus = [...document.querySelectorAll('.public-menu')];
document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  for (const menu of menus) if (menu.open && (!menu.contains(event.target) || event.target.closest('a'))) menu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  for (const menu of menus) if (menu.open) { menu.open = false; menu.querySelector('summary')?.focus(); }
});
