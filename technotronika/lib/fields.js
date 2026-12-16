import { topics } from '../content/site.js';

export const fields = {
  name: {label:'Имя',type:'text',autocomplete:'name',placeholder:'Как к вам обращаться?',required:true,max:80,
    invalid:'Введите имя буквами, без цифр и ссылок.',
    valid: value => /\p{L}/u.test(value) && /^[\p{L}\p{M}\s.’'ʼ\-·]+$/u.test(value) && !value.includes('..')},
  email: {label:'Электронная почта',type:'email',autocomplete:'email',placeholder:'name@example.com',required:true,max:254,
    invalid:'Введите адрес в формате name@example.com.',
    valid: value => !value.includes('..') && /^[\w%+\-][\w.%+\-]*@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,63}$/i.test(value) && !value.includes('.@')},
  phone: {label:'Телефон',type:'tel',autocomplete:'tel',placeholder:'+7 (___) ___-__-__',max:40,
    invalid:'Укажите от 7 до 15 цифр. Допустимы +, скобки, пробелы, точки и дефисы.',
    valid: value => /^\+?[\d() .\s-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g,''))},
  topic: {label:'Тема обращения',type:'select',autocomplete:'off',choices:topics,
    invalid:'Выберите тему из списка.',valid:value=> topics.some(([key])=>value===key)},
  message: {label:'Комментарий',type:'textarea',autocomplete:'off',placeholder:'Чем занимается команда и как вы обрабатываете заявки?',max:1000}
};

export function validate(key, raw) {
  const field = fields[key];
  const value = raw.trim();
  if (!value && field.required) return key === 'name' ? 'Укажите имя.' : 'Укажите электронную почту.';
  if (field.max && raw.length > field.max) return `Максимум ${field.max} символов.`;
  return value && field.valid && !field.valid(value) ? field.invalid : '';
}
