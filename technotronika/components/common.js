import { site, product, productUrl, priceUrl, faq } from '../content/site.js';
import { icon } from './icons.js';

export const button = (text, url, glyph='diagonal', style='primary') =>
  `<a class="btn ${style}" href="${url}">${text}${glyph ? icon(glyph, 18) : ''}</a>`;
export const demoLink = (extra='') =>
  `<a class="btn primary" href="${site.demo + extra}">${icon('play',19)}Посмотреть демо</a>`;
export const back = (label, url) => `<a class="text-link back" href="${url}">${icon('back',17)}${label}</a>`;
export const eyebrow = label => `<p class="eyebrow">${label}</p>`;
const logo = `<a class="logo" href="/technotronika/" aria-label="${site.brand} — главная"><img width="40" height="40" src="/mark.svg" alt="">${site.brand}</a>`;
const nav = [
  ['Возможности', '/#features'], ['Решения','/solutions'],
  ['Стоимость',priceUrl], ['Вопросы','/#faq']
];
function links(items, route) {
  return items.map(([label,url])=>`<a href="${url}"${route===url?' aria-current="page"':''}>${label}</a>`).join('');
}
function header(route) {
  return `<header class="header"><div class="wrap header-inner">
    ${logo}
    <nav class="desktop" aria-label="Основное меню">${links(nav,route)}</nav>
    <a class="btn secondary header-contact" href="${site.contact}" ${route===site.contact?'aria-current="page"':''}>Оставить заявку${icon('diagonal',16)}</a>
    <a class="mobile-demo" href="${site.demo}">Демо${icon('diagonal',15)}</a>
    <button class="round burger" type="button" aria-label="Открыть меню" aria-haspopup="dialog" aria-expanded="false" aria-controls="menu">${icon('menu',22)}</button>
    <dialog id="menu" aria-label="Меню сайта"><div class="menu-content">
      <div class="bar">${logo}<button class="round" autofocus data-close aria-label="Закрыть меню">${icon('close')}</button></div>
      <nav aria-label="Мобильное меню">${links([['Главная','/'], ...nav, ['Демо',site.demo],['Контакты',site.contact]],route)}</nav>
      ${button('Оставить заявку',site.contact)}
    </div></dialog>
  </div></header>`;
}
function footer(route) {
  return `<footer><div class="wrap">
    <div class="footer-inner">${logo}
      <nav aria-label="В подвале">${links([['Решения','/solutions'],[product.name,productUrl(product)],['Стоимость',priceUrl],['Демо',site.demo],['Контакты',site.contact]],route)}</nav>
    </div>
    <div class="fineprint">Локальная демонстрация. Все данные в примере вымышлены.</div>
  </div></footer>`;
}

export function questions(items=faq) {
  return `<section class="wrap section split ruled" id="faq" tabindex="-1">
    <h2>Частые вопросы</h2>
    <div class="answers">${items.map(([q,a])=>`<details><summary>${q}${icon('plus',22)}</summary><p>${a}</p></details>`).join('')}</div>
  </section>`;
}
export function endBlock(title, label, href) {
  return `<section class="end-block"><div class="wrap bar">
    <h2>${title}</h2>${button(label,href,'diagonal','dark')}
  </div></section>`;
}

export function layout({path,title,description,html,script}) {
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <meta name="theme-color" content="#0b0c0e">
  <title>${title} — ${site.brand}</title>
  <meta name="description" content="${description}">
  <link rel="icon" href="/mark.svg" type="image/svg+xml">
  <link rel="preload" as="font" href="/technotronika/fonts/cyrillic.woff2" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles/site.css">
  <script type="module" src="/technotronika/lib/menu.js"></script>
  ${script ? `<script type="module" src="/technotronika/lib/${script}.js"></script>` : ''}
</head>
<body>
  <a class="skip" tabindex="0" href="#main">К содержанию</a>
  ${header(path)}
  <main tabindex="-1" id="main">${html}</main>
  ${footer(path)}
</body>
</html>`;
}
