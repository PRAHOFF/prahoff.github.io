import glyph from './icons.js';
import {dateKey as today,seed,summary,statuses,staff,collision} from './model.js';
import {field,form,newOrder,edit,show,item} from './editor.js';
export const $=s=>document.querySelector(s), modal=$('dialog');
import {openStore} from '/technotronika/store.js';import {extra,action as extraAction,config} from './extra.js';const store=await openStore('car',seed);
export let db=structuredClone(store.data);
export const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const money=n=>n.toLocaleString('ru-RU')+' ₽';
const icon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${glyph[n]}</svg>`;
export const btn=(act,text,c='')=>`<button type="button" class="${c}" data-a="${act}">${text}</button>`;
const main=$('main'), empty='<p>Нет записей</p>';
let day=today(),query='',filter='',page,period,timer;
const state=i=>db.orders.filter(x=>x.state===i);
const active=()=>db.orders.filter(x=>x.state>0&&x.state<5);
const reminders=()=>db.orders.filter(o=>!o.done&&(o.state===3||o.state===1&&o.date<=today(1)));
const start=p=>p==='day'?today():p==='week'?today(-((new Date().getDay()+6)%7)):today().slice(0,8)+'01';
const fmt=s=>s.split('-').reverse().join('.');
const groups=[
 ['Работа',['home','Обзор','gauge'],['leads','Заявки','inbox'],['orders','Заказы','clipboard-list'],['calendar','Календарь','calendar-days'],['live','Онлайн-отслеживание','radio'],['clients','Клиенты','users'],['alerts','Напоминания','bell']],
 ['Контент',['services','Услуги и цены','wrench'],['packages','Пакеты','package'],['cars','Классы авто','car']],
 ['Бизнес',['money','Финансы','coins'],['stats','Статистика','chart-column'],['costs','Расходы','wallet'],['stock','Склад','package'],['invoices','Счета-фактуры','clipboard-list'],['salary','Зарплаты','coins']],['Система',['settings','Настройки','settings'],['guide','Инструкция','clipboard-list'],['support','Поддержка','inbox']]
];
export async function save(text='Сохранено'){
 try{await store.save(structuredClone(db))}catch(e){db=structuredClone(store.data);show("Ошибка сохранения",esc(e.message));return}modal.close();render();
 $('#toast').textContent=text;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2400);return true;
}
const role=$('#role');
function available(){
 return groups.filter(([label])=>role.selectedIndex===0||role.selectedIndex===1&&label!=='Бизнес'||label==='Работа')
}
role.onchange=()=>{location.hash='home';render()};
function sidebar(){
 const counts={leads:state(0).length,alerts:reminders().length};
 $('#side').innerHTML=`<a class="brand" href="#home"><img src="/technotronika/brand/logo.svg" alt="Technotronika"></a><div class="shop">${icon('map-pin')}<div>${esc(config().shop)}<small>${esc(config().city)}</small></div></div>`+
 available().map(([title,...links])=>`<div class="cap">${title}</div>`+links.map(([id,t,g])=>`<a class="nav" href="#${id}" ${id===page?'aria-current="page"':''}>${icon(g)}${t}${counts[id]?`<b>${counts[id]}</b>`:''}</a>`).join('')).join('')+
 `<div class="user">${icon('diamond')} ${esc(config().owner)} · Владелец</div>`;
}
const card=(label,value,g,link,sub='')=>`<a href="#${link}" class="tile"><div class="cap">${label}${icon(g)}</div><strong>${value}</strong><small>${sub}</small></a>`;
const panel=(title,body,extra='')=>`<section><div class="line"><h2>${title}</h2>${extra}</div>${body||empty}</section>`;
const notify=()=>reminders().map(o=>`<div class="line row">${btn('edit:'+o.id,`№${o.id}　${esc(o.name)}<small>${o.state===3?'Готов к выдаче':fmt(o.date)+' · '+o.time} · ${esc(o.car)}</small>`,'plain')}${btn('done:'+o.id,icon('check')+'Отметить','green')}</div>`).join('');
const rows=items=>items.map(o=>btn('edit:'+o.id,`<span>№${o.id}<small>${fmt(o.date)} · ${o.time}</small></span><span>${esc(o.name)}<small>${esc(o.car)} · ${esc(o.plate)}</small></span><span>${esc(o.service)}<small>Бокс ${o.box} · ${esc(o.master)}</small></span><span class="state s${o.state}">${statuses[o.state]}</span><span>${money(o.amount)}</span>`,'order')).join('')||empty;
function dashboard(){
 const low=db.stock.filter(([,v,m])=>v<m);
 return `<details class="attention"><summary>Требуют внимания · ${low.length} поз.</summary><p>Запас ниже минимума. <a href="#stock">Открыть склад →</a></p></details><div class="grid four">${card('Новые заявки',state(0).length,'inbox','leads')+card('Заказы сегодня',active().filter(o=>o.date===today()).length,'car','calendar','Завтра — '+active().filter(o=>o.date===today(1)).length)+card('Машин в сервисе',state(2).length+state(3).length,'car','live')+card('К выдаче',state(3).length,'circle-check','live')}</div>
 <div class="grid three">${['day','week','month'].map((p,i)=>card(['Выручка сегодня','Выручка за неделю','Выручка за месяц'][i],money(summary(db,start(p),today()).income),'coins','money/'+p,['По выданным заказам','С понедельника','С начала месяца'][i])).join('')}</div>
 ${panel(icon('bell-ring')+'Напомнить клиентам <em>'+reminders().length+'</em>','<small>Ближайшие записи и машины к выдаче. Отметки без отправки сообщений.</small>'+(notify()||empty))}
 ${low.length?`<section class="low"><div class="line"><h2>${icon('triangle-alert')}Заканчивается</h2><a href="#stock">Склад →</a></div><div class="grid two">${low.map(([n,v,m])=>`<div class="line">${esc(n)}<span>${v} / ${m}</span></div>`).join('')}</div></section>`:''}
 ${panel('Сегодня',rows(active().filter(o=>o.date===today())),'<a href="#orders">Все заказы →</a>')}`;
}
let board=false, boxFilter='', masterFilter='', paymentFilter='', fromDate='', toDate='';
function orderBoard(items){
 return '<p>Перетащите заказ в другой столбец или откройте карточку для смены статуса. Выдача с оплатой подтверждается в карточке.</p><div class="lanes">'+
 [1,2,3,4,5].filter(id=>!filter||id==filter).map(id=>{
 const matches=items.filter(o=>o.state===id)
 return `<section data-lane="${id}"><h2>${statuses[id]} · ${matches.length}</h2>${matches.map(o=>`<button type="button" data-a="edit:${o.id}" draggable="${id<4}" data-ticket="${o.id}"><small>№${o.id}　${fmt(o.date)} · ${o.time}</small><b>${esc(o.car)}</b>${esc(o.name)}<small>Бокс ${esc(o.box)} · ${esc(o.master)}</small>${money(o.amount)}</button>`).join('')||empty}</section>`
 }).join('')+'</div>'
}
main.addEventListener('dragstart',e=>{
 const ticket=e.target.closest('[data-ticket]')
 if(ticket)e.dataTransfer.setData('text/plain',ticket.dataset.ticket)
})
main.addEventListener('dragover',e=>{
 if(e.target.closest('[data-lane]'))e.preventDefault()
})
main.addEventListener('drop',e=>{
 const lane=e.target.closest('[data-lane]')
 if(!lane)return
 e.preventDefault()
 const order=db.orders.find(o=>o.id===Number(e.dataTransfer.getData('text/plain')))
 const next=Number(lane.dataset.lane)
 if(!order||![1,2,3].includes(order.state)||order.state===next)return
 if(next>3)return edit(order)
 if(collision(db.orders,{...order,state:next}))return show('Время занято','Выберите другой бокс или время.')
 order.state=next;order.done=false;save()
})
function list(){
 const found=db.orders.filter(o=>[o.id,o.name,o.car,o.plate,o.service,o.master].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
 if(['cars','clients'].includes(page)){
   const field=page==='cars'?'plate':'name';
   return [...new Map(found.map(o=>[o[field],o])).values()].map(o=>btn('history:'+o.id,`<span>${esc(o.name)}<small>${esc(o.car)} · ${esc(o.plate)}</small></span>История →`,'row line plain')).join('')||empty;
 }
 if(page==='orders'){
 const orders=found.filter(o=>o.state!==0&&(!filter||filter==o.state)&&(!masterFilter||o.master===masterFilter)&&(!boxFilter||o.box==boxFilter)&&(!paymentFilter||Boolean(o.paid||o.payment==='Оплачен')===(paymentFilter==='yes'))&&(!fromDate||o.date>=fromDate)&&(!toDate||o.date<=toDate))
 return board?orderBoard(orders):rows(orders)
 }
 return rows(found.filter(o=>(page==='leads'?o.state===0:o.state!==0)&&(!filter||o.state==filter)));
}
function directory(){
 return `<div class="bar"><input id="search" type="search" aria-label="Поиск" placeholder="Клиент, номер, машина или услуга" value="${esc(query)}">${page==='orders'?`<select id="filter" aria-label="Статус"><option value="">Все статусы</option>${statuses.slice(1).map((s,i)=>`<option value="${i+1}" ${filter==i+1?'selected':''}>${s}</option>`).join('')}</select>`:''}</div>${page==='orders'?`<div class="orderFilters">${btn('layout',board?'Список':'Доска','accent')}<select id="paySelect" aria-label="Оплата"><option value="">Все оплаты</option><option value="yes">Оплачен</option><option value="no">Не оплачен</option></select><select id="boxSelect" aria-label="Бокс"><option value="">Все боксы</option>${[1,2,3].map(i=>`<option value="${i}">Бокс ${i}</option>`).join('')}</select><select id="masterSelect" aria-label="Мастер"><option value="">Все мастера</option>${staff.map(x=>`<option>${esc(x)}</option>`).join('')}</select><label>С <input type="date" id="fromDate"></label><label>По <input type="date" id="toDate"></label>${btn('clearOrders','Сбросить')}</div>`:''}<section id="list">${list()}</section>`;
}
export const times=Array.from({length:11},(_,i)=>String(i+8).padStart(2,'0')+':00');
let view='day'
function shiftDay(amount){
 const d=new Date(day+'T12:00')
 if(view==='month'){d.setDate(1);d.setMonth(d.getMonth()+amount);return today(0,d)}
 return today(amount*(view==='week'?7:1),d)
}
function calendar(){
 const controls=`<div class="bar">${btn('prev','←')}<input aria-label="Дата" type="date" id="day" value="${day}">${btn('next','→')}${btn('today','Сегодня')}</div>
 <div class="bar">${Object.entries({day:'Боксы',staff:'Мастера',week:'Неделя',month:'Месяц'}).map(([v,name])=>btn('view:'+v,name,view===v?'accent':'')).join('')}${btn('block','Блокировать время')}</div>`
 if(view==='month'||view==='week'){
 const d=new Date(day+'T12:00')
 if(view==='month')d.setDate(1)
 const offset=(d.getDay()+6)%7
 const len=view==='week'?7:Math.ceil((offset+new Date(d.getFullYear(),d.getMonth()+1,0).getDate())/7)*7
 return controls+'<section class="monthGrid">'+Array.from({length:len},(_,i)=>{
 const date=today(i-offset,d),events=active().filter(o=>o.date===date).sort((a,b)=>a.time.localeCompare(b.time))
 const caption=new Date(date+'T12:00').toLocaleDateString('ru',{weekday:'short',day:'numeric',month:'short'})
 return '<div>'+btn('date:'+date,caption,day===date?'accent':'plain')+events.map(o=>btn('edit:'+o.id,o.time+' '+esc(o.car),'slot s'+o.state)).join('')+(db.blocks||[]).filter(b=>b.date===date).map(b=>btn('unblock:'+db.blocks.indexOf(b),b.time+' · закрыто')).join('')+'</div>'
 }).join('')+'</section>'
 }
 const byStaff=view==='staff'
 return controls+'<section class="calendar"><div></div>'+staff.map((m,i)=>'<b>'+(byStaff?esc(m):'Бокс '+(i+1))+'</b>').join('')+times.map(time=>'<small>'+time+'</small>'+staff.map((m,i)=>{
 const o=active().find(x=>x.date===day&&x.time<=time&&parseInt(x.time)+Number(x.duration||1)>parseInt(time)&&(byStaff?x.master===m:x.box==i+1))
 const closed=(db.blocks||[]).findIndex(b=>b.date===day&&b.time===time&&b.box==i+1)
 if(!byStaff&&closed>=0)return btn('unblock:'+closed,'Закрыто · '+esc(db.blocks[closed].reason),'slot')
 return o?btn('edit:'+o.id,esc(o.car)+'<small>'+esc(o.service)+'</small>','slot s'+o.state):btn((byStaff?'masterSlot:':'slot:')+(i+1)+':'+time.slice(0,2),'+','slot open')
 }).join('')).join('')+'</section>'
}
const paid=()=>state(4).filter(o=>o.paid>=start(period)&&o.paid<=today());
function finance(){
 const s=summary(db,start(period),today()),sums=new Map();
 paid().forEach(o=>sums.set(o.service,(sums.get(o.service)||0)+o.amount));
 return `<div class="bar">${['day','week','month'].map((p,i)=>btn('period:'+p,['Сегодня','Неделя','Месяц'][i],period===p?'accent':'')).join('')}${btn('export',icon('download')+'CSV')}</div>
 <div class="grid three">${card('Выручка',money(s.income),'coins','orders',paid().length+' заказов')+card('Расходы',money(s.costs),'wallet','costs')+card('Остаток',money(s.net),'chart-column','stats/'+period)}</div>
 ${page==='stats'?panel('Выручка по услугам',[...sums].map(([n,v])=>`<div class="row"><div class="line">${esc(n)}<b>${money(v)}</b></div><progress max="${s.income||1}" value="${v}"></progress></div>`).join('')):panel('Оплаченные заказы',rows(paid()))}`;
}
function inventory(){
 if(page==='costs')return panel('Все расходы',db.expenses.map(x=>`<div class="row line"><span>${esc(x.label)}<small>${fmt(x.date)}</small></span>${money(x.amount)}</div>`).join(''));
 return panel(page==='services'?'Прайс-лист':'Остаток / минимум',db[page].map(([label,v,min],i)=>btn('item:'+i,`<span>${esc(label)}</span><span>${page==='services'?money(v):v+' / '+min}　✎</span>`,'row line plain')).join(''));
}
function render(){
 const [id,range]=location.hash.slice(1).split('/');
 const section=available().flatMap(g=>g.slice(1)).find(([key])=>key===id);
 page=section?.[0]||'home';period=['day','month','week'].includes(range)?range:'month';
 sidebar();
 if(page==='orders'&&range==='create')return newOrder(main,day);
 const views={...extra(panel),home:dashboard,calendar,alerts:()=>panel('Ждут напоминания',notify()),money:finance,stats:finance,services:inventory,stock:inventory,costs:inventory,
 live:()=>`<div class="grid three">${[1,2,3].map(s=>panel(statuses[s],state(s).map(o=>btn('edit:'+o.id,esc(o.car)+' · №'+o.id+'<small>'+esc(o.service)+' · '+o.time+'</small>','row plain')).join(''))).join('')}</div>`};
 const add=['services','costs','stock'].includes(page)?btn('item',icon('plus')+'Добавить','accent'):btn(page==='leads'?'lead':'new',icon('plus')+(page==='leads'?'Новая заявка':'Новый заказ'),'accent');
 main.innerHTML=`<div class="cap">${new Date().toLocaleString('ru-RU',{dateStyle:'long',timeStyle:'short'})}</div><div class="line heading"><h1>${page==='home'?'Здравствуйте, '+esc(config().owner):section[1]}</h1>${["home","guide","support","packages","cars","settings","invoices","salary"].includes(page)?"":add}</div>${(views[page]||directory)()}`;
 if(page==='orders')for(const [id,v] of Object.entries({paySelect:paymentFilter,boxSelect:boxFilter,masterSelect:masterFilter,fromDate,toDate})){
  document.getElementById(id).value=v
 }
}
function exportCsv(){
 const lines=['Заказ;Дата оплаты;Сумма',...paid().map(o=>[o.id,o.paid,o.amount].join(';'))];
 const a=document.createElement('a');a.download='orders.csv';a.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-a]');
 if(!target)return;
 const [action,id,hour]=target.dataset.a.split(':');
 const o=db.orders.find(x=>x.id===Number(id));
 extraAction(action,id,o,hour);switch(action){
 case 'edit':edit(o);break;
 case 'layout':board=!board;render();break;
 case 'clearOrders':query=filter=paymentFilter=boxFilter=masterFilter=fromDate=toDate='';render();break;
 case 'new':location.hash='orders/create';break;
 case 'lead':edit(null,{state:0});break;
 case 'view':view=id;render();break;
 case 'date':day=id;view='day';render();break;
 case 'masterSlot':edit(null,{date:day,master:staff[+id-1],box:id,time:hour+':00'});break;
 case 'block':form('Закрыть бокс на час',field('Дата','date',day,'date')+field('Бокс','box','1','number','min="1" max="3"')+'<label>Начало<select name="time">'+times.map(t=>'<option>'+t+'</option>').join('')+'</select></label>'+field('Причина','reason','Перерыв'),v=>{
 if(collision(db.orders,{...v,state:1,id:-1},db.blocks))return 'Это время уже занято.'
 ;(db.blocks??=[]).push(v);save('Время закрыто')
 });break;
 case 'unblock':show('Открыть время?',esc(db.blocks[id].reason)+btn('release:'+id,'Снять блокировку'));break;
 case 'release':db.blocks.splice(Number(id),1);save('Время открыто');break;
 case 'slot':edit(null,{date:day,box:id,time:hour+':00'});break;
 case 'history':show(o.name,rows(db.orders.filter(x=>page==='cars'?x.plate===o.plate:x.name===o.name)));break;
 case 'pay':
 case 'cancel':show('Заказ №'+o.id,`<p>${esc(o.car)} · ${esc(o.service)} · ${money(o.amount)}</p><p>${action==='pay'?'Отметить выдачу и оплату? Деньги не списываются.':'Отменить эту запись?'}</p>${btn(action+'Yes:'+id,'Подтвердить','accent')}`);break;
 case 'payYes':if(o.state===3){o.paid=today();o.state=4;save('Выдано и оплачено')}break;
 case 'cancelYes':o.state=5;save('Запись отменена');break;
 case 'done':o.done=true;save('Отмечено без отправки');break;
 case 'period':location.hash=page+'/'+id;break;
 case 'prev':case 'next':case 'today':day=action==='today'?today():shiftDay(action==='next'?1:-1);render();break;
 case 'item':item(page,id);break;
 case 'export':exportCsv();break;
 case 'print':window.print();break;
 case 'close':modal.close();break;
 case 'reset':db=seed();day=today();filter=query='';save('Исходные данные восстановлены');break;
 }
});
main.addEventListener('input',e=>{
 if(['boxSelect','masterSelect','paySelect','fromDate','toDate'].includes(e.target.id)){
 boxFilter=$('#boxSelect').value;masterFilter=$('#masterSelect').value;paymentFilter=$('#paySelect').value;fromDate=$('#fromDate').value;toDate=$('#toDate').value;$('#list').innerHTML=list()
 }
 if(e.target.id==='search'){query=e.target.value;$('#list').innerHTML=list()}
 if(e.target.id==='filter'){filter=e.target.value;$('#list').innerHTML=list()}
 if(e.target.id==='day'&&e.target.value){day=e.target.value;render()}
});
function menu(open){document.body.classList.toggle('opened',open);$('#menu').setAttribute('aria-expanded',open)}
$('#menu').onclick=()=>menu(!document.body.classList.contains('opened'));
$('#side').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
$('#theme').onclick=()=>{const light=document.body.classList.toggle('light');$('#theme').innerHTML=icon(light?'moon':'sun')};
$('#theme').innerHTML=icon('sun');$('#menu').innerHTML=icon('menu');
$('#reset').onclick=()=>show('Сбросить демо?',`<p>Все изменения в демо автосервиса будут потеряны.</p>${btn('reset','Восстановить примеры','accent')}`);
window.onhashchange=()=>{filter=query='';modal.close();render();window.scrollTo(0,0)};
render();
