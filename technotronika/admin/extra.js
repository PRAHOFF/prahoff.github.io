import {db,btn,money,save,esc,modal} from './app.js'
import {show,form,field} from './editor.js'
import {staff,dateKey} from './model.js'
const defaults={shop:'Демо Автоцентр',city:'Рига',owner:'Виталий',percent:35}
export const config=()=>({...defaults,...db.preferences})
export const packs=()=>db.packages??=[['Базовое обслуживание',3500],['Комплексная диагностика',4900]]
const classes=()=>db.classes??=[['Легковые',100],['Кроссоверы',120],['Минивэны',140]]
const rows=(data,action,format)=>data.map(([name,n],i)=>btn(action+':'+i,`<span>${esc(name)}</span><span>${format(n)}　✎</span>`,'row line plain')).join('')||'Список пуст'
const faq=[
 ['Как создать заказ?','Откройте «Заказы» и нажмите «Новый заказ». Выберите свободный час, бокс и мастера.'],
 ['Как обработать заявку?','В разделе «Заявки» откройте карточку и смените статус на «Записан».'],
 ['Как выдать автомобиль?','В карточке готового заказа подтвердите выдачу. Деньги учитываются только после подтверждения.'],
 ['Как сохранить отчёт?','В финансах укажите период и нажмите CSV. Файл останется на вашем компьютере.']
]
export function extra(panel){
 return {
 packages:()=>panel('Пакеты услуг',rows(packs(),'bundle',money),btn('bundle','+ Пакет','accent')),
 cars:()=>panel('Классы и базовая ставка',rows(classes(),'class',n=>n+' %'),btn('class','+ Класс','accent')),
 invoices:()=>panel('По оплаченным заказам',db.orders.filter(o=>o.state===4).map(o=>btn('bill:'+o.id,`<span>№ ${o.id} · ${esc(o.name)}<small>${esc(o.paid)}</small></span>${money(o.amount)} →`,'row line plain')).join('')),
 salary:()=>panel('С начала месяца',staff.map(master=>{
 const orders=db.orders.filter(o=>o.state===4&&o.master===master&&o.paid>=dateKey().slice(0,8)+'01')
 const amount=orders.reduce((n,o)=>n+o.amount,0)
 return `<div class="row line"><span>${esc(master)}<small>${orders.length} заказов · ${money(amount)} × ${config().percent}%</small></span>${money(Math.round(amount*config().percent/100))}</div>`}).join(''),btn('prefs','Настроить ставку')),
 settings:()=>panel('Профиль автосервиса',`<p>${esc(config().shop)} · ${esc(config().city)}</p><p>Владелец · ${esc(config().owner)}</p><p>Ставка мастера · ${config().percent}%</p>`,btn('prefs','Изменить','accent')),
 guide:()=>panel('Первые шаги',faq.map(([q,a])=>`<details class="row"><summary>${q}</summary><p>${a}</p></details>`).join('')),
 support:()=>panel('Локальные обращения','<p>Черновики сохраняются на этом компьютере без отправки.</p>'+(db.notes||[]).map(([title,body])=>`<div class="row">${esc(title)}<small>${esc(body)}</small></div>`).join(''),btn('ticket','Создать черновик'))
 }
}
export function action(key,id,o,index){
 if(['bundle','class'].includes(key)){
 const isPack=key==='bundle',data=isPack?packs():classes(),i=id==null?data.length:Number(id),[label='',value=100]=data[i]||[]
 form(isPack?'Пакет услуг':'Класс авто',field('Название','label',label)+field(isPack?'Стоимость':'Коэффициент, %','value',value,'number','min="1" max="1000000"'),v=>{
 if(data.some(([name],j)=>j!==i&&name===v.label.trim()))return 'Название уже занято'
 data[i]=[v.label.trim(),+v.value];save()
 },data[i]?btn('remove:'+key+':'+i,'Удалить'):'')
 }
 if(key==='bill')show('Счёт-фактура №'+id,`<p>${esc(config().shop)} · ${esc(o.paid)}</p><p>${esc(o.name)} · ${esc(o.car)}</p><div class="line row">${esc(o.service)}<strong>${money(o.amount)}</strong></div><p>Демонстрационный документ</p>${btn('print','Печать')}`)
 if(key==='prefs')form('Профиль',field('Автосервис','shop',config().shop)+field('Город','city',config().city)+field('Имя владельца','owner',config().owner)+field('Ставка, %','percent',config().percent,'number','min="0" max="100"'),v=>{db.preferences={...v,percent:+v.percent};save()})
 if(key==='ticket')form('Черновик',field('Тема','title','')+'<label>Описание<textarea name="body" maxlength="1000" required></textarea></label>',v=>{(db.notes??=[]).unshift([v.title,v.body]);save()})
 if(key==='remove')show('Удалить запись?',btn('confirm:'+id+':'+index,'Подтвердить'))
 if(key==='confirm'){(id==='bundle'?packs():classes()).splice(+index,1);save()}
}
