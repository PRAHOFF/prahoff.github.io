import {openStore} from '/technotronika/store.js'
import icons from '/technotronika/admin/icons.js'
const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog')
const day=(offset=0)=>{const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')}
const seed=()=>({
 team:[{name:'Даша Мирова'},{name:'Катя Лесная'}],
 groups:['Hip-hop Kids','K-pop Teens','Contemporary','Stretching','Latina Mix'].map((name,i)=>({name,teacher:i%2,room:i%2?'Malý sál':'Velký sál'})),
 schedule:Array.from({length:17},(_,i)=>({group:i%5,date:day(i<5?0:i<11?i-4:10-i),time:(16+i%5)+':00',marks:{}})),
 students:['Аня Соколова','Ева Белова','Вика Полянская','Лиза Зимина','Яна Орлова','Ира Звонова','Артур Громов','Маша Зайцева'].map((name,i)=>({name,group:i%5,phone:'0000'+i})),
 passes:Array.from({length:8},(_,i)=>({student:i,count:8,left:8,price:1200,date:day(),frozen:false})),
 leads:[{name:'Алина Каменева',group:1},{name:'Яна Фомина',group:3}],
 events:[],rentals:[],shop:[],reminders:[],settings:[{name:'Rytmus Dance Studio (demo)',city:'Praha'}],profile:[{name:'Veronika'}]
})
const store=await openStore('studio',seed).catch(e=>{main.textContent=e.message;throw e})
let db=structuredClone(store.data),week=0,timer
const names={home:'Сегодня',schedule:'Расписание',checkin:'Отметки',students:'Ученики',passes:'Абонементы',groups:'Группы',leads:'Заявки',events:'Мероприятия',rentals:'Аренда залов',finance:'Финансы',team:'Команда',stats:'Статистика',reminders:'Напоминания',shop:'Магазин',widget:'Виджет',settings:'Настройки',help:'Справка',support:'Поддержка',profile:'Мой аккаунт'}
const glyphs='gauge calendar-days check users clipboard-list users inbox calendar-days car coins users chart-column bell package radio wrench inbox bell users'.split(' ')
const fields={students:['name','phone','group'],passes:['student','count','price'],groups:['name','teacher','room'],schedule:['group','date','time'],leads:['name','group'],events:['name','date','time'],rentals:['room','date','time','price'],team:['name'],reminders:['name','date'],shop:['name','price'],settings:['name','city'],profile:['name']}
const captions={name:'Имя или название',group:'Группа',teacher:'Преподаватель',student:'Ученик',room:'Зал',time:'Начало',date:'Дата',price:'Сумма, Kč',count:'Посещения',phone:'Телефон',city:'Город'}
const references={group:'groups',teacher:'team',student:'students'}
const add={students:'Новый ученик',groups:'Новая группа',schedule:'Занятие',passes:'Продать абонемент'}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const title=(f,v)=>esc(references[f]?db[references[f]][v]?.name:v)
const btn=(a,t,c='')=>'<button class="'+c+'" data-act="'+a+'">'+t+'</button>'
const link=(a,t)=>'<a class="action" href="#'+a+'">'+t+'</a>'
const row=(t,sub,extra='')=>'<div class="line row"><b>'+t+'</b><span>'+sub+'</span>'+extra+'</div>'
const panel=(t,s)=>'<section><h2>'+t+'</h2>'+(s||'<p>Пока нет записей</p>')+'</section>'
const sum=a=>a.reduce((s,p)=>s+p.price,0).toLocaleString('ru-RU')+' Kč'
const lessons=d=>db.schedule.map((l,i)=>({...l,i})).filter(l=>l.date===d).sort((a,b)=>a.time.localeCompare(b.time))
const list=d=>lessons(d).map(l=>row(title('group',l.group),l.time,link('checkin/'+l.i,'Отметить'))).join('')
const notice=t=>{clearTimeout(timer);$('output').textContent=t;timer=setTimeout(()=>$('output').textContent='',3400)}
let busy=false
async function save(){
 busy=true
 try{await store.save(db);db=structuredClone(store.data);modal.close();render();notice('Сохранено')}
 catch(e){db=structuredClone(store.data);modal.close();render();notice(e.message)}
 finally{busy=false}
}
function dashboard(){
 const today=lessons(day()),sales=db.passes.filter(p=>p.date===day())
 const tiles=[['schedule','Занятий сегодня',today.length],['checkin','Отмечено',today.reduce((n,l)=>n+Object.keys(l.marks).length,0)],['finance','Выручка сегодня',sum(sales)],['passes','Продано абонементов',sales.length],['students','Ученики',db.students.length],['leads','Новые заявки на пробное',db.leads.length],['reminders','Напоминания',db.reminders.length]]
 return '<div class="grid">'+tiles.map(([k,t,n])=>'<a class="tile" href="#'+k+'"><p>'+t+'</p><strong>'+n+'</strong></a>').join('')+'</div><div class="grid panels">'+panel('Требует внимания',records('leads')+records('reminders'))+panel('Занятия сегодня',list(day()))+'</div>'
}
function calendar(){
 const start=week*7-(new Date().getDay()+6)%7
 return '<div class="line">'+btn('prev','←')+btn('today','Сегодня')+btn('next','→')+btn('print','Печать')+'</div><section class="events">'+Array.from({length:7},(_,j)=>{
 const d=day(start+j)
 return '<div><b>'+new Date(d+'T12:00').toLocaleDateString('ru',{weekday:'short',day:'numeric',month:'short'})+'</b>'+lessons(d).map(l=>'<a href="#checkin/'+l.i+'">'+l.time+'<br><b>'+title('group',l.group)+'</b><br>'+esc(db.groups[l.group].room)+'</a>').join('')+'</div>'
 }).join('')+'</section>'
}
function records(k){
 return db[k].map((r,i)=>{
 const description=fields[k].map(f=>title(f,r[f]))
 const label=description.shift()
 let actions=btn('edit:'+k+':'+i,'Изменить')
 if(k==='passes')actions=btn('freeze:'+i,r.frozen?'Разморозить':'Заморозить')
 if(k==='students')actions+=btn('sell:'+i,'Продать абонемент')
 if(k==='leads')actions+=btn('convert:'+i,'В ученики')
 if(k==='reminders')actions+=btn('done:'+i,'Готово')
 if(k==='schedule')actions+=link('checkin/'+i,'Отметки')
 return row(label,description.join(' · ')+(k==='passes'?' Kč · остаток '+r.left:''),actions)
 }).join('')
}
function checkin(id){
 const i=Number(id??lessons(day())[0]?.i??0),l=db.schedule[i]
 if(!l)return link('schedule','Выбрать занятие')
 return '<div class="grid panels">'+panel('Занятия · '+l.date,list(l.date))+panel(l.time+' · '+title('group',l.group),db.students.map((s,j)=>s.group!==l.group?'':row(esc(s.name),'Осталось '+db.passes.filter(p=>p.student===j&&!p.frozen).reduce((n,p)=>n+p.left,0),btn('mark:'+i+':'+j,j in l.marks?'Отменить отметку':'Пришёл',j in l.marks?'':'primary'))).join(''))+'</div>'
}
function render(){
 const [key,id]=location.hash.slice(1).split('/'),k=Object.hasOwn(names,key)?key:'home'
 document.body.classList.remove('show')
 $('aside').innerHTML='<strong><b>В</b>Ваш логотип</strong><p>'+esc(db.settings[0].name)+'<br>'+esc(db.settings[0].city)+'</p>'+Object.entries(names).map(([name,t],i)=>({home:'<small>Студия</small>',finance:'<small>Бизнес</small>',settings:'<small>Система</small>'}[name]||'')+'<a href="#'+name+'" class="'+(name===k?'active':'')+'"><svg viewBox="0 0 24 24">'+icons[glyphs[i]]+'</svg>'+t+'</a>').join('')
 const header=k==='home'?'<p>'+new Date().toLocaleDateString('ru',{weekday:'long',day:'numeric',month:'long'})+'</p><h1>Здравствуйте, '+esc(db.profile[0].name)+'</h1><p>Ваша студия сегодня: занятия, отметки, деньги и кому нужно внимание.</p>':'<h1>'+names[k]+'</h1>'
 const buttons=k==='home'?link('checkin','Отметка')+btn('edit:passes',add.passes,'primary'):fields[k]&&!['settings','profile'].includes(k)?btn('edit:'+k,add[k]||'Добавить','primary'):''
 let content=''
 if(k==='home')content=dashboard()
 else if(k==='schedule')content=calendar()+panel('Все занятия',records(k))
 else if(k==='checkin')content=checkin(id)
 else if(k==='finance')content=panel('Продажи абонементов · '+sum(db.passes),db.passes.map(p=>row(title('student',p.student),p.date+' · '+p.price+' Kč')).join(''))
 else if(k==='stats')content=panel('Посещаемость',db.groups.map((g,i)=>row(esc(g.name),'Посещений '+db.schedule.filter(l=>l.group===i).reduce((n,l)=>n+Object.keys(l.marks).length,0))).join(''))
 else if(k==='widget')content=panel('Предпросмотр расписания',list(day()))
 else if(k==='help'||k==='support')content=panel('Локальное демо','Создайте группу, добавьте ученика и занятие, продайте абонемент. Каждая отметка списывает одно посещение. Отмена возвращает его. Для возврата к примерам нажмите «Сбросить демо». Связь с поддержкой отключена.')
 else content='<input aria-label="Поиск" id="q" placeholder="Поиск">'+panel(names[k]+' · '+db[k].length,records(k))
 main.innerHTML='<div class="line"><div>'+header+'</div>'+buttons+'</div>'+content
 if($('#q'))$('#q').oninput=e=>document.querySelectorAll('.row').forEach(r=>r.style.display=r.textContent.toLowerCase().includes(e.target.value.toLowerCase())?'':'none')
}
function edit(k,id,student){
 const record=db[k][id]||{date:day(),student,count:8,price:1200}
 modal.innerHTML='<h2>'+(id===undefined?add[k]||names[k]:names[k])+'</h2><form>'+fields[k].map(f=>{
 const v=record[f],type={price:'number',count:'number',date:'date',time:'time',phone:'tel'}[f]||'text'
 return '<label>'+captions[f]+(references[f]?'<select required name="'+f+'">'+db[references[f]].map((x,i)=>'<option value="'+i+'" '+(i==v?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select>':'<input required maxlength="80" type="'+type+'" name="'+f+'" value="'+esc(v)+'" min="'+(f==='count'?1:0)+'">')+'</label>'
 }).join('')+'<p id="error"></p><button class="primary">Сохранить</button> <button type="button" data-act="close">Отмена</button></form>'
 modal.showModal()
 $('form').onsubmit=e=>{
  e.preventDefault();if(busy)return
  const r=Object.fromEntries(new FormData(e.target))
  for(let f of fields[k])r[f]=references[f]||['price','count'].includes(f)?Number(r[f]):r[f].trim()
  if(Object.values(r).includes(''))return $('#error').textContent='Заполните поля'
  if(k==='passes')Object.assign(r,{left:r.count,date:day(),frozen:false})
  if(k==='students'&&record.group!==undefined&&record.group!==r.group&&db.schedule.some(l=>Object.hasOwn(l.marks,id)))return $('#error').textContent='Сначала отмените отметки в прежней группе'
  if(k==='schedule'){
   if(record.marks&&Object.keys(record.marks).length&&r.group!==record.group)return $('#error').textContent='Сначала отмените отметки'
   if(db.schedule.some((l,i)=>i!=id&&l.date===r.date&&l.time===r.time&&['teacher','room'].some(f=>db.groups[l.group][f]===db.groups[r.group][f])))return $('#error').textContent='Зал или преподаватель уже заняты'
   r.marks=record.marks||{}
  }
  db[k][id??db[k].length]=r;save()
 }
}
document.addEventListener('click',e=>{
 if(e.target.closest('aside a'))document.body.classList.remove('show')
 if(busy)return
 const [a,b,c]=(e.target.dataset.act||'').split(':')
 if(a==='close')modal.close()
 if(a==='edit')edit(b,c)
 if(a==='sell')edit('passes',undefined,b)
 if(a==='print')window.print()
 if(['today','prev','next'].includes(a)){week=a==='today'?0:week+(a==='next'?1:-1);render()}
 if(a==='freeze'){db.passes[b].frozen=!db.passes[b].frozen;save()}
 if(a==='done'){db.reminders.splice(b,1);save()}
 if(a==='convert'){db.students.push({...db.leads.splice(b,1)[0],phone:''});save()}
 if(a==='mark'){
  const marks=db.schedule[b].marks
  if(c in marks){db.passes[marks[c]].left++;delete marks[c]}
  else{
   const idx=db.passes.findIndex(p=>p.student==c&&!p.frozen&&p.left>0)
   if(idx<0)return notice('Нет доступных посещений')
   db.passes[idx].left--;marks[c]=idx
  }
  save()
 }
})
$('#menu').onclick=()=>document.body.classList.toggle('show')
$('#reset').onclick=()=>{if(!busy&&confirm('Заменить все изменения студии тестовыми данными?')){db=seed();save()}}
window.onhashchange=()=>{modal.close();render();window.scrollTo(0,0)}
render()
