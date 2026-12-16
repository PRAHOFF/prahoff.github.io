import {packs} from './extra.js';import {db,$,modal,btn,save,esc,money,times} from './app.js';
import {dateKey,statuses,collision,staff} from './model.js';

export function show(title,body){
 modal.innerHTML=`<div class="line"><h2 id="title">${esc(title)}</h2>${btn('close','×')}</div>${body}`;
 if(!modal.open)modal.showModal();
}
export const field=(label,name,value,type='text',extra='')=>`<label>${label}<input required name="${name}" type="${type}" value="${esc(value)}" maxlength="70" ${extra}></label>`;
const select=(label,name,value,choices)=>`<label>${label}<select name="${name}">${choices.map(x=>`<option ${x===value?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`;
export function form(title,fields,commit,extra=''){
 show(title,`<form method="dialog"><div class="fields">${fields}</div><p class="error" role="alert"></p><div class="bar"><button type="submit" class="accent">Сохранить</button>${extra}</div></form>`);
 $('form').onsubmit=e=>{
   e.preventDefault();
   const values=Object.fromEntries(new FormData(e.target));
   if(Object.entries(values).some(([k,v])=>k!=='note'&&!v.trim()))return $('.error').textContent='Заполните пустые поля.';
   const error=commit(values);if(error)$('.error').textContent=error;
 };
}
export function edit(old,defaults={}){
 const o=old||{id:Math.max(...db.orders.map(x=>x.id))+1,state:1,date:dateKey(),time:'09:00',service:db.services[0][0],amount:db.services[0][1],master:staff[0],box:'1',...defaults};
 if([4,5].includes(o.state)){
   show('Заказ №'+o.id,`<h3>${esc(o.name)} · ${esc(o.car)} · ${esc(o.plate)}</h3><p>${esc(o.service)} · ${esc(o.master)}</p><p>${esc(o.note)}</p><h2>${statuses[o.state]} · ${money(o.amount)}</h2><p>${o.paid?'Оплата '+o.paid:'Без оплаты'}</p>${btn('print','Печать')}`);
   return;
 }
 const allowed=o.state===0?statuses.slice(0,2):statuses.slice(1,4);
 form((o.state===0?'Заявка':'Заказ')+' №'+o.id,
 field('Клиент','name',o.name)+field('Автомобиль','car',o.car)+field('Госномер','plate',o.plate)+select('Статус','state',statuses[o.state],allowed)+
 select('Услуга','service',o.service,[...new Set([o.service,...[...db.services,...packs()].map(x=>x[0])])])+field('Стоимость, ₽','amount',o.amount,'number','min="0" max="99999999"')+
 field('Дата','date',o.date,'date')+select('Начало','time',o.time,times)+select('Длительность, ч','duration',String(o.duration||1),['1','2','3','4'])+select('Мастер','master',o.master,staff)+select('Бокс','box',o.box,['1','2','3'])+
 `<label class="wide">${o.phone?'Телефон: '+esc(o.phone)+' · '+esc(o.payment)+' · Внесено '+money(o.advance)+'<br>':''}Комментарий<textarea maxlength="600" name="note">${esc(o.note)}</textarea></label>`,
 values=>{
 const row={...o,...values,name:values.name.trim(),plate:values.plate.trim().toUpperCase(),state:statuses.indexOf(values.state),amount:Number(values.amount)};
 if(parseInt(row.time)+Number(row.duration)>19)return 'Сервис работает до 19:00.';
 const convert=o.state===0&&row.state===1;
 if(row.state!==o.state||row.date!==o.date||row.time!==o.time)row.done=false;
 if(collision(db.orders,row,db.blocks))return 'На это время занят бокс или мастер. Измените время, бокс или мастера.';
 if(old)Object.assign(old,row);else db.orders.unshift(row);

 save('Сохранено · №'+row.id).then(ok=>{if(ok&&convert)location.hash='orders'});
 },old?btn('cancel:'+o.id,'Отменить запись')+(o.state===3?btn('pay:'+o.id,'Выдать и оплатить','green'):''):'');
 $('[name=service]').onchange=e=>{const s=[...db.services,...packs()].find(x=>x[0]===e.target.value);$('[name=amount]').value=s?s[1]:o.amount};
 $('form').oninput=()=>{for(const b of document.querySelectorAll('form button[type=button]'))b.disabled=true};
}
export function item(page,index){
 const stock=page==='stock',costs=page==='costs',items=costs?db.expenses:db[page],existing=items[index]||[];
 form(costs?'Расход':stock?'Склад':'Услуга',field('Название','label',existing[0])+field(stock?'Количество':'Сумма, ₽','value',existing[1],'number','min="0" max="99999999"')+(stock?field('Минимум','min',existing[2],'number','min="0"'):costs?field('Дата','date',dateKey(),'date'):''),
 v=>{
 if(costs)items.unshift({label:v.label,amount:Number(v.value),date:v.date});
 else{
 if(items.some(([n],i)=>n===v.label&&String(i)!==index))return 'Такое название уже есть.';
 const next=[v.label,Number(v.value)];if(stock)next.push(Number(v.min));
 if(index===undefined)items.push(next);else items[index]=next;
 }
 save();
 });
}



export function newOrder(main,day){
 const entry=(label,key,type='text',extra='')=>`<label>${label}<input type="${type}" name="${key}" maxlength="90" ${extra}></label>`
 const choice=(label,key,values)=>select(label,key,values[0],values)
 const group=(n,title,body)=>`<section><h2><em>${n}</em>　${title}</h2><div class="fields">${body}</div></section>`
 const catalog=[...db.services,...packs()]
 main.innerHTML=`<a href="#orders">← Все заказы</a><h1>Новый заказ</h1><p>Клиент, авто, услуги и время. Заказ появится в календаре.</p>
 <form id="createOrder">
 ${group('01','Клиент',entry('Найти существующего клиента','lookup','search','list="customers" autocomplete="off"')+
 `<datalist id="customers">${db.orders.map(o=>`<option value="${esc(o.name)} · ${esc(o.plate)}">`).join('')}</datalist><span></span>`+
 entry('Имя *','name','text','required')+entry('Телефон *','phone','tel','required pattern=".{5,}"')+entry('E-mail','email','email')+choice('Предпочтительный канал','channel',['Телефон','WhatsApp']))}
 ${group('02','Автомобиль',entry('VIN','vin')+entry('Марка *','brand','text','required')+entry('Модель','model')+entry('Год','year','number','min="1900" max="2100"')+entry('Цвет','color')+entry('Госномер *','plate','text','required')+choice('Класс авто','vehicleClass',(db.classes||[['Легковые'],['Кроссоверы'],['Минивэны']]).map(a=>a[0])))}
 ${group('03','Услуги',choice('Услуга или пакет','serviceChoice',catalog.map(x=>x[0]))+'<div class="bar"><button type="button" id="addLine">Добавить</button><button type="button" id="blankLine">Произвольная позиция</button></div><div class="wide" id="lines"></div>'+entry('Скидка на заказ, %','discount','number','min="0" max="100" required value="0"')+'<h2>Итого　<output id="total"></output></h2>')}
 ${group('04','Расписание',entry('Дата *','date','date',`required value="${day}"`)+choice('Начало','time',times)+choice('Длительность, ч','duration',['1','2','3','4'])+choice('Бокс','box',['1','2','3'])+choice('Мастер','master',staff))}
 ${group('05','Оплата',choice('Статус оплаты','payment',['Не оплачен','Предоплата','Оплачен'])+choice('Способ оплаты','method',['Не указан','Наличные','Карта','Банковский перевод'])+entry('Предоплата, ₽','advance','number','value="0" min="0"'))}
 ${group('06','Прочее',choice('Источник','source',['Телефон','Виджет записи','Instagram','Рекомендация','Личный визит','Другое'])+entry('Внутренние заметки','note'))}
 <p class="error" role="alert"></p><div class="bar"><a href="#orders">Отмена</a><button class="accent" type="submit">Создать заказ</button></div></form>`
 const f=$('#createOrder'),fields=f.elements,lines=$('#lines')
 fields.lookup.oninput=()=>{
  const o=db.orders.find(x=>x.name+' · '+x.plate===fields.lookup.value)
  if(!o)return
  for(const key of ['name','phone','email','plate','vin','color','year'])fields[key].value=o[key]||''
  fields.brand.value=o.car.split(' ')[0]
  fields.model.value=o.car.split(' ').slice(1).join(' ')
 }
 const entries=()=>Array.from(lines.children,row=>[row.children[0].value.trim(),Number(row.children[1].value)])
 function total(){
  const n=Math.round(entries().reduce((v,x)=>v+x[1],0)*(100-Number(fields.discount.value))/100)
  $('#total').textContent=money(n)
  return n
 }
 function add([label,price]){
  const row=document.createElement('div')
  row.className='workLine'
  row.innerHTML=`<input required aria-label="Позиция" maxlength="80" value="${esc(label)}"><input aria-label="Цена" required type="number" value="${price}" min="0" max="9999999"><button type="button" aria-label="Убрать">×</button>`
  row.lastChild.onclick=()=>{row.remove();total()}
  lines.append(row);total()
 }
 $('#addLine').onclick=()=>add(catalog[fields.serviceChoice.selectedIndex])
 $('#blankLine').onclick=()=>add(['',0])
 f.oninput=total
 total()
 f.onsubmit=async e=>{
  e.preventDefault()
  const v=Object.fromEntries(new FormData(f)),items=entries(),amount=total()
  const fail=t=>f.querySelector('.error').textContent=t
  if(!items.length||items.some(x=>!x[0]))return fail('Добавьте хотя бы одну позицию.')
  if(!v.name.trim()||!v.brand.trim()||!v.plate.trim()||!v.phone.trim())return fail('Заполните обязательные поля.')
  if(Number(v.time.slice(0,2))+Number(v.duration)>19)return fail('Сервис работает до 19:00.')
  if(v.payment==='Предоплата'&&!(Number(v.advance)>0&&Number(v.advance)<amount))return fail('Предоплата должна быть больше нуля и меньше суммы заказа.')
  const o={...v,id:Math.max(...db.orders.map(x=>x.id))+1,car:(v.brand+' '+v.model).trim(),plate:v.plate.trim().toUpperCase(),amount,items,service:items.map(x=>x[0]).join(', '),state:1,done:false,paid:'',advance:v.payment==='Оплачен'?amount:v.payment==='Предоплата'?Number(v.advance):0}
  if(collision(db.orders,o,db.blocks))return fail('На это время занят бокс или мастер.')
  db.orders.unshift(o)
  f.querySelector('[type=submit]').disabled=true
  if(await save('Заказ создан'))location.hash='orders'
  else f.querySelector('[type=submit]').disabled=false
 }
}
