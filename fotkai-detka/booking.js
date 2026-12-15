(()=>{
const bookingDialog=el('#booking'), bookingForm=el('#booking-form');
const bookingPanel=el('.booking-panel'), bookingDock=el('.book-dock');
const bookingQuiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const calendar=el('#book-calendar'), monthLabel=el('#book-month'), timesBox=el('#book-times'), slotsHint=el('#book-slots-hint');
const INTERIORS={white:'Белая циклорама',graphite:'Графитовый зал',loft:'Лофт с окном'};
const DURATIONS={
 30:{price:2500,label:'30 мин',included:2,max:2,extra:0},
 60:{price:4000,label:'60 мин',included:8,max:13,extra:500},
 90:{price:6000,label:'90 мин',included:8,max:13,extra:500},
 120:{price:7200,label:'120 мин',included:10,max:15,extra:500}
};
const OPEN_MIN=600,CLOSE_MIN=1320,BUFFER_MIN=30;
const pad2=n=>String(n).padStart(2,'0');
const clock=m=>pad2(Math.floor(m/60))+':'+pad2(m%60);
const toMin=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};
const money=n=>new Intl.NumberFormat('ru-RU').format(Math.round(n)).replace(/\u00A0/g,' ')+' ₽';
const plural=(n,a,b,c)=>{const m10=n%10,m100=n%100;return m10===1&&m100!==11?a:m10>=2&&m10<=4&&(m100<12||m100>14)?b:c};
let chosenInterior='white',chosenDuration=30,chosenDate='',chosenTime='',guests=1,bookingSent=false;
let calendarMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);
const dateKey=d=>[d.getFullYear(),pad2(d.getMonth()+1),pad2(d.getDate())].join('-');
const parseKey=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};

// Demo availability: deterministic "busy" 2-hour blocks per interior and date.
function seeded(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return ((h>>>0)%100000)/100000}
function busyFor(interior,iso){
 if(seeded(interior+'|'+iso)<.08)return [[OPEN_MIN,CLOSE_MIN]];
 const busy=[];
 for(let i=0;i<6;i++){const start=OPEN_MIN+i*120;if(seeded(interior+'|'+iso+'|'+i)<.52)busy.push([start,start+120])}
 return busy;
}
function freeSlots(interior,iso,dur){
 const busy=busyFor(interior,iso);
 const conflict=t=>busy.some(([s,e])=>t<e+BUFFER_MIN&&t+dur>s-BUFFER_MIN);
 const out=[];
 for(let t=OPEN_MIN;t+dur<=CLOSE_MIN;t+=60)if(!conflict(t))out.push(t);
 if(out.length>6){const picked=[];for(let i=0;i<6;i++)picked.push(out[Math.round(i*(out.length-1)/5)]);return [...new Set(picked)]}
 return out;
}
function pickDefaultDate(){
 const today=new Date();today.setHours(0,0,0,0);
 for(let i=0;i<120;i++){
  const d=new Date(today.getFullYear(),today.getMonth(),today.getDate()+i), key=dateKey(d);
  if(freeSlots(chosenInterior,key,chosenDuration).length){chosenDate=key;calendarMonth=new Date(d.getFullYear(),d.getMonth(),1);return}
 }
 chosenDate=dateKey(today);calendarMonth=new Date(today.getFullYear(),today.getMonth(),1);
}
function drawCalendar(){
 const today=new Date();today.setHours(0,0,0,0);
 monthLabel.textContent=calendarMonth.toLocaleDateString('ru-RU',{month:'long'})+' '+calendarMonth.getFullYear();
 const y=calendarMonth.getFullYear(), m=calendarMonth.getMonth();
 const start=(new Date(y,m,1).getDay()+6)%7;
 const days=new Date(y,m+1,0).getDate();
 calendar.replaceChildren();
 for(let i=0;i<start;i++)calendar.append(document.createElement('span'));
 for(let day=1;day<=days;day++){
  const date=new Date(y,m,day), key=dateKey(date), past=date<today, b=document.createElement('button');
  const free=past?0:freeSlots(chosenInterior,key,chosenDuration).length;
  b.type='button';b.disabled=past;b.dataset.date=key;b.className=key===chosenDate?'is-selected':'';
  b.innerHTML=String(day)+(free?'<span class="book-dot" aria-hidden="true"></span>':'');
  b.setAttribute('aria-label',date.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'})+(past?', прошло':free?', свободно '+free+' '+plural(free,'слот','слота','слотов'):', свободных слотов нет'));
  b.setAttribute('aria-pressed',String(key===chosenDate));
  b.onclick=()=>{chosenDate=key;chosenTime='';drawCalendar();drawTimes();updateTotal();calendar.querySelector('[data-date="'+key+'"]')?.focus({preventScroll:true})};
  calendar.append(b);
 }
 const current=new Date(today.getFullYear(),today.getMonth(),1);el('.book-month-prev').disabled=calendarMonth<=current;
}
function drawTimes(){
 timesBox.replaceChildren();
 if(!chosenDate){chosenTime='';slotsHint.textContent='Выбери дату съёмки.';return}
 const slots=freeSlots(chosenInterior,chosenDate,chosenDuration);
 const starts=slots.map(clock);
 if(!starts.includes(chosenTime))chosenTime='';
 el('#book-selected-date').textContent=parseKey(chosenDate).toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
 if(!slots.length){
  const msg=document.createElement('div');msg.className='book-times-empty';msg.textContent='Нет свободного времени';timesBox.append(msg);
  slotsHint.textContent='На эту дату свободного времени нет — выбери другой день, интерьер или длительность.';
  return;
 }
 slots.forEach(t=>{
  const start=clock(t), b=document.createElement('button');
  b.type='button';b.dataset.slot=start;b.textContent=start+'–'+clock(t+chosenDuration);
  b.className=start===chosenTime?'is-selected':'';b.setAttribute('aria-pressed',String(start===chosenTime));
  b.onclick=()=>{chosenTime=start;timesBox.querySelectorAll('button').forEach(x=>{const on=x.dataset.slot===chosenTime;x.classList.toggle('is-selected',on);x.setAttribute('aria-pressed',String(on))});updateTotal()};
  timesBox.append(b);
 });
 slotsHint.textContent='Свободно '+slots.length+' '+plural(slots.length,'слот','слота','слотов')+' · демо';
}
function updateTotal(){
 const rule=DURATIONS[chosenDuration];
 if(guests>rule.max)guests=rule.max;
 el('#book-guests-val').textContent=guests;
 el('#book-guests-minus').disabled=guests<=1;
 el('#book-guests-plus').disabled=guests>=rule.max;
 el('#book-guests-hint').textContent=rule.max===2?'До 2 человек включено.':'До '+rule.included+' человек включено, с '+(rule.included+1)+'-го по '+rule.max+'-го — '+rule.extra+' ₽ за гостя.';
 const fee=rule.extra?Math.max(0,guests-rule.included)*rule.extra:0;
 el('#book-recap-date').textContent=chosenDate?parseKey(chosenDate).toLocaleDateString('ru-RU',{day:'numeric',month:'long'}):'Не выбрана';
 el('#book-recap-time').textContent=chosenTime?chosenTime+'–'+clock(toMin(chosenTime)+chosenDuration):'Не выбрано';
 el('#book-recap-bg').textContent=INTERIORS[chosenInterior];
 el('#book-recap-guests').textContent=guests;
 el('#book-total-label').textContent='Съёмка · '+rule.label;
 el('#book-total-price').textContent=money(rule.price);
 el('#book-guest-row').hidden=fee<=0;
 el('#book-guest-label').textContent='Гости сверх '+rule.included;
 el('#book-guest-fee').textContent='+'+money(fee);
 el('#book-total-sum').textContent=el('#book-dock-price').textContent=money(rule.price+fee);
 return {rule,fee,total:rule.price+fee};
}
function showSuccess(){
 const {rule,fee,total}=updateTotal();
 const dateText=parseKey(chosenDate).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});
 const data=[
  ['Интерьер',INTERIORS[chosenInterior]],
  ['Дата',dateText],
  ['Время',chosenTime+'–'+clock(toMin(chosenTime)+chosenDuration)],
  ['Длительность',rule.label],
  ['Гости',guests+(fee?' (+'+money(fee)+')':'')],
  ['Итого',money(total)],
  ['Связь',bookingForm.elements.phone.value.trim()+' · '+bookingForm.elements.email.value.trim()]
 ];
 const box=el('#book-success-details');box.replaceChildren();
 data.forEach(([k,v])=>{const row=document.createElement('div'),a=document.createElement('span'),b=document.createElement('b');a.textContent=k;b.textContent=v;row.append(a,b);box.append(row)});
 bookingSent=true;bookingForm.hidden=true;el('#book-success').hidden=false;bookingDock.hidden=true;bookingPanel.scrollTop=0;el('#book-success h3').focus({preventScroll:true});
}
function showFormFresh(){
 bookingForm.reset();bookingForm.hidden=false;bookingDock.hidden=false;bookingPanel.scrollTop=0;el('#book-success').hidden=true;bookingSent=false;
 const fb=el('#book-feedback');fb.textContent='';fb.classList.remove('is-error');
 chosenInterior='white';chosenDuration=30;guests=1;chosenTime='';
 pickDefaultDate();drawCalendar();drawTimes();updateTotal();
}
let bookingScrollY=0;
function lockBookingScroll(){bookingScrollY=window.scrollY;document.body.style.top=`-${bookingScrollY}px`;document.body.classList.add('booking-scroll-lock')}
function unlockBookingScroll(){document.body.classList.remove('booking-scroll-lock');document.body.style.top='';window.scrollTo({top:bookingScrollY,behavior:'instant'})}
function openBooking(duration){
 if(duration){const option=bookingForm.querySelector(`input[name="duration"][value="${duration}"]`);if(option){option.checked=true;chosenDuration=Number(duration)}}
 if(bookingSent){bookingForm.hidden=false;bookingDock.hidden=false;el('#book-success').hidden=true;bookingSent=false}
 if(!chosenDate){pickDefaultDate()}
 drawCalendar();drawTimes();updateTotal();
 if(!bookingDialog.open){lockBookingScroll();bookingDialog.showModal();bookingPanel.scrollTop=0;bookingPanel.focus({preventScroll:true})}
}
document.querySelectorAll('[data-booking-open]').forEach(link=>link.addEventListener('click',e=>{e.preventDefault();openBooking()}));
function closeBooking(){
 if(!bookingDialog.open||bookingDialog.classList.contains('is-closing'))return;
 if(bookingQuiet()){bookingDialog.close();return;}
 bookingDialog.classList.add('is-closing');
 const finish=()=>{bookingDialog.classList.remove('is-closing');if(bookingDialog.open)bookingDialog.close();};
 const anim=bookingDialog.getAnimations().find(a=>a.animationName==='book-out');
 if(anim)anim.finished.then(finish,finish);else finish();
}
el('.booking-close').addEventListener('click',closeBooking);
bookingDialog.addEventListener('cancel',e=>{e.preventDefault();closeBooking()});
bookingDialog.addEventListener('close',unlockBookingScroll);
bookingDialog.addEventListener('click',e=>{if(e.target===bookingDialog)closeBooking()});
el('#book-to-confirm').addEventListener('click',()=>{
 const target=el('.book-contact-confirm');
 target.scrollIntoView({behavior:bookingQuiet()?'instant':'smooth',block:'nearest'});
 el('#book-consent-pd').focus({preventScroll:true});
});
bookingForm.addEventListener('input',()=>{el('#book-feedback').textContent=''});
bookingForm.querySelectorAll('input[name="duration"]').forEach(r=>r.addEventListener('change',()=>{if(!r.checked)return;chosenDuration=Number(r.value);chosenTime='';drawCalendar();drawTimes();updateTotal()}));
bookingForm.querySelectorAll('input[name="interior"]').forEach(r=>r.addEventListener('change',()=>{if(!r.checked)return;chosenInterior=r.value;chosenTime='';drawCalendar();drawTimes();updateTotal()}));
el('#book-guests-minus').addEventListener('click',()=>{guests=Math.max(1,guests-1);updateTotal()});
el('#book-guests-plus').addEventListener('click',()=>{guests=Math.min(DURATIONS[chosenDuration].max,guests+1);updateTotal()});
el('.book-month-prev').onclick=()=>{calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()-1,1);drawCalendar()};
el('.book-month-next').onclick=()=>{calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+1,1);drawCalendar()};
el('#book-again').addEventListener('click',showFormFresh);
bookingForm.addEventListener('submit',e=>{
 e.preventDefault();
 const fb=el('#book-feedback');
 const fail=(msg,field)=>{fb.textContent=msg;fb.classList.add('is-error');if(field)field.focus()};
 const name=bookingForm.elements.name.value.trim(), phone=bookingForm.elements.phone.value.trim(), email=bookingForm.elements.email.value.trim();
 if(!chosenDate)return fail('Выбери дату съёмки.');
 if(!chosenTime)return fail('Выбери время съёмки.', timesBox.querySelector('button') || calendar.querySelector('.is-selected'));
 if(name.length<2)return fail('Напиши, как к тебе обращаться.',bookingForm.elements.name);
 if(phone.replace(/\D/g,'').length<10)return fail('Укажи корректный телефон.',bookingForm.elements.phone);
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return fail('Укажи корректный email.',bookingForm.elements.email);
 if(!el('#book-consent-pd').checked)return fail('Нужно согласие на обработку персональных данных.',el('#book-consent-pd'));
 if(!el('#book-consent-rules').checked)return fail('Отметь согласие с правилами студии.',el('#book-consent-rules'));
 fb.textContent='';fb.classList.remove('is-error');showSuccess();
});
pickDefaultDate();drawCalendar();drawTimes();updateTotal();
el('#rate-link').addEventListener('click',e=>{if(mode==='s'){e.preventDefault();openBooking(offers.s[selected][0])}});

if(location.hash==='#booking'||new URLSearchParams(location.search).get('view')==='booking')openBooking();

})();
