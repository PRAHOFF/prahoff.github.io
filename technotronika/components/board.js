import { icon } from './icons.js';
import { records, stages } from '../content/records.js';

export const badge = stage => `<span class="badge stage-${stage}">${stages[stage]}</span>`;
export const client = item => `<span class="client">
  <span class="symbol ${item.mark}">${icon(item.mark,22)}</span>
  <span><strong>${item.client}</strong><small>${item.task}</small></span>
</span>`;

export function row(item) {
  return `<button class="entry cols" type="button" data-id="${item.id}" aria-haspopup="dialog">
    ${client(item)}${badge(item.stage)}<span class="owner">${item.owner}</span>${icon('right',16)}
  </button>`;
}

export function board(compact=false) {
  return `<div class="board ${compact?'compact':'full'}" data-board>
    <div class="board-top bar">
      <h2>Заявки <span class="count">${records.length}</span></h2>
      ${compact ? `<div class="tools">
        <button class="tool" aria-label="Поиск заявок" data-toggle="search" aria-controls="searchBox" aria-expanded="false">${icon('search')}</button>
        <button class="tool" aria-label="Фильтр по статусу" data-toggle="filter" aria-controls="filterBox" aria-expanded="false">${icon('sliders')}</button>
      </div>` : `<button type="button" class="text-link reset" data-reset>${icon('reset',17)}Сбросить демо</button>`}
    </div>
    <div class="controls">
      <label class="search" id="searchBox" ${compact?'hidden':''}>${icon('search',19)}
        <input autocomplete="off" type="search" aria-label="Поиск по клиенту, задаче или менеджеру" placeholder="Клиент, задача или менеджер">
      </label>
      <label id="filterBox" ${compact?'hidden':''}>
        <select aria-label="Статус заявки" id="filter"><option value="">Все статусы</option>${stageOptions()}</select>
      </label>
    </div>
    <div class="cols labels" aria-hidden="true"><span>Клиент</span><span>Статус</span><span class="owner">Менеджер</span></div>
    <div class="entries">${records.map(row).join('')}</div>
    <div class="empty" hidden><p>Заявок не найдено</p><button class="text-link" data-clear>Очистить поиск и фильтр</button></div>
    <div class="board-hint">${icon('pointer',17)}<span>${compact?'Интерактивный пример':'Выберите заявку'}</span><span>${compact?'Откройте заявку':'Можно изменить статус'}</span>${compact?`<button class="text-link reset" data-reset hidden>Сбросить демо</button>`:''}</div>
    <p class="sr" role="status"></p>
    <dialog id="record" aria-labelledby="record-name">
      <form method="dialog" class="record-body">
        <div class="bar"><span class="record-number"></span><button class="round" type="button" data-dismiss aria-label="Закрыть карточку" autofocus>${icon('close')}</button></div>
        <h2 id="record-name"></h2>
        <p class="record-task"></p>
        <div class="note"></div>
        <p class="manager"></p>
        <label>Статус заявки<select id="stage">${stageOptions()}</select></label>
        <div class="actions"><button class="btn primary" value="save">Сохранить</button><button class="btn secondary" value="cancel">Отмена</button></div>
      </form>
    </dialog>
  </div>`;
}
function stageOptions() {
  return stages.map((label,i)=>`<option value="${i}">${label}</option>`).join('');
}

export function gallery(item) {
  const example = records[0];
  const views = {
    search: `<div class="sample-search">${icon('search',17)} ${example.client}</div><div class="bar">${client(example)}${badge(0)}</div>`,
    detail: `<div class="bar">${client(example)}</div><p>${example.note}</p><strong>Менеджер · ${example.owner}</strong>`,
    status: `<div class="bar">${client(example)}</div><div class="transition">${badge(0)}${icon('arrow',18)}${badge(1)}</div>`
  };
  return `<section class="wrap section ruled" id="screens" tabindex="-1">
    <h2>Что внутри CRM</h2>
    <div class="gallery">${item.gallery.map(([key,title,text])=>`<figure>
      <div class="sample">${views[key]}</div>
      <figcaption><h3>${title}</h3><p>${text}</p></figcaption>
    </figure>`).join('')}</div>
  </section>`;
}
