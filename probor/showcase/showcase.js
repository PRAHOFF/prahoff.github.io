'use strict';
const pages = [
  ['index', 'Главная', 'Объёмные синие ленты и быстрый переход к записи.', '../'],
  ['services', 'Услуги', 'Интерактивная дуга, короткие описания и крупные цены.', '../services.html'],
  ['works', 'Работы', 'Галерея окрашиваний с просмотром фото внутри сайта.', '../works.html'],
  ['team', 'Команда', 'Карточки мастеров, сгруппированные по специализациям.', '../team.html']
];
const gallery = document.querySelector('.gallery');
const stage = document.querySelector('.stage');
const shot = document.querySelector('#shot');
let format = matchMedia('(max-width: 680px)').matches ? 'mobile' : 'desktop';
let index = 0;
const src = (device, key) => `media/${device}-${key === 'services' ? 'services-full' : key}.webp`;
function render(announce = true) {
  const [key, title, detail, href] = pages[index];
  const mobile = format === 'mobile';
  stage.dataset.format = format;
  shot.width = mobile ? 780 : 1440;
  shot.height = key === 'services' ? (mobile ? 2124 : 1114) : (mobile ? 1688 : 940);
  shot.alt = `${title} Probor, вид на ${mobile ? 'телефоне' : 'компьютере'}`;
  shot.setAttribute('src', src(format, key));
  document.querySelector('#counter').textContent = `ЭКРАН 0${index + 1} / 04`;
  document.querySelector('#label').textContent = title;
  document.querySelector('#detail').textContent = detail;
  document.querySelector('#open').href = href;
  for (const button of document.querySelectorAll('button[data-format]')) {
    if (button.dataset.format) button.setAttribute('aria-pressed', String(button.dataset.format === format));
  }
  for (const button of document.querySelectorAll('button[data-index]')) {
    if (+button.dataset.index === index) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  }
  if (announce) document.querySelector('#announce').textContent = shot.alt;
}
function step(n) {
  index = (index + n + pages.length) % pages.length;
  render();
}
gallery.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.format) { format = button.dataset.format; render(); }
  else if (button.dataset.step) step(+button.dataset.step);
  else if (button.hasAttribute('data-index')) { index = +button.dataset.index; render(); }
});
gallery.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  step(event.key === 'ArrowLeft' ? -1 : 1);
});
let start;
stage.addEventListener('pointerdown', event => {
  if (!event.isPrimary) return;
  start = [event.pointerId, event.clientX, event.clientY];
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointercancel', () => { start = null; });
stage.addEventListener('pointerup', event => {
  if (!start || start[0] !== event.pointerId) return;
  const dx = event.clientX - start[1], dy = event.clientY - start[2];
  start = null;
  if (Math.abs(dx) > 42 && Math.abs(dx) > 1.4 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
});
render(false);
