import { records } from '../content/records.js';
import { row } from '../components/board.js';

export function filterRecords(items, query, status) {
  const needle = query.trim().toLocaleLowerCase('ru');
  return items.filter(item =>
    (status === '' || item.stage === Number(status)) &&
    [item.client, item.task, item.owner].some(field => field.toLocaleLowerCase('ru').includes(needle))
  );
}

function mount(root) {
  const get = selector => root.querySelector(selector);
  const search = get('input[type=search]');
  const filter = get('#filter');
  const entries = get('.entries');
  const dialog = get('#record');
  const stage = get('#stage');
  const message = get('[role=status]');
  const project = new URLSearchParams(location.search).get('project');
  const examples = {
    auto:['Диагностика','Осмотр автомобиля','Замена шин','Мойка'],
    studio:['Пробное занятие','Запись на йогу','Продление абонемента','Группа пилатеса']
  };
  const initial = structuredClone(records);
  if (Object.hasOwn(examples,project)) {
    initial.forEach((r,i)=>{
      r.task=examples[project][i];
      r.note=r.task+' · Время записи '+(10+i)+':00. Уточнить детали у клиента.';
    });
    document.querySelector('main h1').textContent=project==='auto'?'Автосервис':'Студия';
  }
  const data = structuredClone(initial);
  let selected;

  function draw(info='') {
    const visible = filterRecords(data,search.value,filter.value);
    entries.innerHTML = visible.map(row).join('');
    get('.count').textContent = visible.length;
    get('.empty').hidden = !!visible.length;
    get('.board-hint').hidden = !visible.length;
    if (root.classList.contains('compact')) {
      const changed = data.some((record, i) => record.stage !== records[i].stage);
      root.classList.toggle('changed', changed);
      get('[data-reset]').hidden = !changed;
    }
    message.textContent = info + ' Заявок в списке — ' + visible.length;
  }
  search.addEventListener('input', () => draw());
  filter.addEventListener('change', () => draw());
  root.querySelectorAll('[data-toggle]').forEach(button => {
    const target = button.dataset.toggle === 'search' ? search : filter;
    const box = target.closest('label');
    button.addEventListener('click', () => {
      box.hidden = !box.hidden;
      button.setAttribute('aria-expanded', String(!box.hidden));
      if (box.hidden) {
        target.value = '';
        draw();
      } else target.focus();
    });
  });
  entries.addEventListener('click', event => {
    const button = event.target.closest('[data-id]');
    if (!button) return;
    selected = data.find(item => item.id === Number(button.dataset.id));
    get('.record-number').textContent = 'Заявка № ' + selected.id;
    get('#record-name').textContent = selected.client;
    get('.record-task').textContent = selected.task;
    get('.note').textContent = selected.note;
    get('.manager').textContent = 'Менеджер · ' + selected.owner;
    stage.value = selected.stage;
    dialog.returnValue = '';
    dialog.showModal();
  });
  get('[data-dismiss]').addEventListener('click', () => dialog.close('cancel'));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close('cancel');
  });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue !== 'save') return;
    selected.stage = Number(stage.value);
    if (filter.value !== '' && Number(filter.value) !== selected.stage) filter.value = '';
    draw('Статус сохранён.');
    const updated = get(`[data-id="${selected.id}"]`);
    updated.focus();
    updated.classList.add('updated');
  });
  get('[data-clear]').addEventListener('click', () => {
    search.value = filter.value = '';
    draw();
    (search.closest('label').hidden ? filter : search).focus();
  });
  get('[data-reset]')?.addEventListener('click', () => {
    data.splice(0, data.length, ...structuredClone(initial));
    search.value = filter.value = '';
    draw('Демо сброшено.');
    if (root.classList.contains('compact')) get('.entry').focus();
    if (location.search && !project) history.replaceState(null,'',location.pathname);
  });

  const view = new URLSearchParams(location.search).get('view');
  if (!root.classList.contains('compact')) {
    if (view === 'search') search.value = records[0].client;
    if (view === 'status') filter.value = '0';
    if (view === 'owner') search.value = records[0].owner;
    draw();
  }
}

if (typeof document !== 'undefined') mount(document.querySelector('[data-board]'));
