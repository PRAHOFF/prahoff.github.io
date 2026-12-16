import { fields, validate } from './fields.js';
import { sendLead } from './adapter.js';

export function initForm(form, submit) {
  const panel = document.querySelector('#success');
  const failure = form.querySelector('#failure');
  const progress = form.querySelector('[role=status]');
  const submitButton = form.querySelector('button[type=submit]');
  const original = submitButton.innerHTML;
  const fieldset = form.querySelector('fieldset');
  const keys = Object.keys(fields);
  const input = key => form.elements.namedItem(key);
  const preset = new URLSearchParams(location.search).get('topic');
  if (fields.topic.choices.some(([key])=>key===preset)) input('topic').value = preset;
  let pending = false;

  function check(key) {
    const control = input(key);
    const error = validate(key,control.value);
    document.getElementById(key+'-error').textContent = error;
    control.setAttribute('aria-invalid',String(!!error));
    return !error;
  }
  form.addEventListener('input', e => {
    if (e.target.getAttribute('aria-invalid') === 'true') check(e.target.name);
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (pending) return;
    failure.textContent = '';
    const invalid = keys.filter(key => !check(key));
    if (invalid.length) {
      input(invalid[0]).focus();
      return;
    }
    const values = Object.fromEntries(keys.map(key=>[key,input(key).value.trim()]));
    pending = fieldset.disabled = submitButton.disabled = true;
    progress.textContent = submitButton.textContent = 'Проверяем данные…';
    try {
      const result = await submit(values);
      if (result?.confirmed !== true) throw new Error('unavailable');
      form.reset();
      keys.forEach(key => input(key).removeAttribute('aria-invalid'));
      form.hidden = true;
      panel.hidden = false;
      panel.focus();
      submitButton.innerHTML = original;
    } catch (err) {
      const reasons = {timeout:'Время ожидания истекло.', offline:'Нет подключения. Восстановите соединение и повторите попытку.'};
      failure.textContent = (reasons[err.message] || 'Не удалось завершить проверку.') + ' Введённые данные остались в форме.';
      submitButton.textContent = 'Попробовать снова';
    } finally {
      progress.textContent = '';
      pending = fieldset.disabled = submitButton.disabled = false;
      if (!form.hidden) submitButton.focus();
    }
  });
  panel.querySelector('button').addEventListener('click', () => {
    panel.hidden = true;
    form.hidden = false;
    input('name').focus();
  });
  fieldset.disabled = submitButton.disabled = false;
}
initForm(document.querySelector('#lead'),sendLead);
