// Не анимируем переход от нативных цветов кнопок при первой отрисовке.
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('ready')));
const menu = document.querySelector('#menu');
const trigger = document.querySelector('.burger');
trigger.addEventListener('click', () => {
  trigger.setAttribute('aria-expanded', 'true');
  menu.showModal();
});
menu.addEventListener('close', () => trigger.setAttribute('aria-expanded', 'false'));
menu.addEventListener('click', event => {
  if (event.target.closest('a, [data-close]') || event.target === menu) menu.close();
});
const wide = matchMedia('(min-width: 901px)');
wide.addEventListener('change', () => {
  if (wide.matches && menu.open) {
    menu.close();
    document.querySelector('header .word').focus();
  }
});
function highlight() {
  const current = location.pathname.replace(/^\/technotronika(?=\/|$)/,'').replace(/^\/design\/(reference|matte)/,"").replace(/\/$/, '') || '/';
  const actual = current.startsWith('/ru/dlya-biznesa/') ? '/ru/dlya-biznesa' : current;
  for (const a of document.querySelectorAll('nav a')) {
    const url = a.getAttribute('href')?.replace(/^\/technotronika(?=\/|$)/,'').replace(/^\/design\/(reference|matte)/,'');
    const active = actual === url || (!a.closest('footer') && url === '/solutions' && current.startsWith('/solutions/') && location.hash !== '#pricing');
    if (active) a.setAttribute('aria-current', url.includes('#') ? 'location' : actual === url ? 'page' : 'true');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange',highlight);
highlight();
