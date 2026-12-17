import './cases.js';
import './lib/menu.js';import './motion.js';const gallery=document.querySelector('#gallery');
const slides=[...document.querySelectorAll('.zoom')];
let index=0;
function showSlide(n){
 index=(n+slides.length)%slides.length;
 gallery.querySelector('.slide').replaceChildren(slides[index].firstElementChild.cloneNode(true));
 const label=gallery.querySelector('.bar span');
 if(label)label.textContent=(index+1)+' / '+slides.length+' · '+slides[index].innerText;
}
slides.forEach((b,i)=>b.addEventListener('click',()=>{showSlide(i);gallery.showModal()}));
gallery?.querySelectorAll('.bar button').forEach((b,i)=>b.addEventListener('click',()=>showSlide(index+(i?1:-1))));
gallery?.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')showSlide(index-1);if(e.key==='ArrowRight')showSlide(index+1)});
gallery?.querySelector('button').addEventListener('click',()=>gallery.close());
const filters=document.querySelectorAll('.filters button');
filters.forEach((button,i)=>button.onclick=()=>{
 filters.forEach(b=>b.setAttribute('aria-pressed',b===button));
 document.querySelectorAll('article').forEach((a,j)=>a.hidden=i>0&&i!==j+1);
});

if(document.querySelector('.launch')){
 const q=s=>document.querySelector('.launch '+s),tabs=[...document.querySelectorAll('.sector button')];
 const sets=[
 [['Диагностика','BMW X5','09:00 – 10:00','Бокс 1'],['Замена масла','Audi A6','10:00 – 11:00','Бокс 2'],['Шиномонтаж','Kia Rio','11:00 – 12:00','Бокс 1'],['Полировка','Volvo XC60','09:30 – 11:00','Бокс 3']],
 [['Пилатес','8 из 10 мест','09:00 – 10:00','Зал 1'],['Йога','6 из 12 мест','10:00 – 11:00','Зал 2'],['Стретчинг','9 из 10 мест','11:00 – 12:00','Зал 1'],['Балет','5 из 8 мест','09:30 – 11:00','Зал 3']]];
 function select(i){
 tabs.forEach((t,j)=>t.setAttribute('aria-pressed',j===i));
 q('h1 span').textContent=i?'студии':'автосервиса';
 q('.pitch p').textContent=i?'Планируйте занятия, отмечайте посещения и следите за абонементами учеников.':'Принимайте заявки, распределяйте заказы по боксам и следите за оплатой.';
 q('.try a').href=i?'/technotronika/studio/':'/technotronika/admin/';
 const rows=sets[i], grid=q('.diary');
 grid.innerHTML='<i></i>'+[1,2,3].map(n=>'<i>'+(i?'Зал ':'Бокс ')+n+'</i>').join('')+['09','10','11','12'].map(h=>'<time>'+h+':00</time><i></i><i></i><i></i>').join('');
 rows.forEach(([title,sub,time,place],j)=>{
 const btn=document.createElement('button');btn.innerHTML=`<b>${title}</b>${sub}`;grid.append(btn);
 btn.onclick=()=>{
 grid.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn));
 const d=q('.docket');d.innerHTML=`<div><strong>${title}</strong><span>${sub}</span></div><div><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${time}<span>${place}</span></div>`;
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)d.animate([{opacity:.5,translate:'0 5px'},{}],{duration:300})
 };if(j===1)btn.click()
 })
 }
 tabs.forEach((t,i)=>t.onclick=()=>select(i));select(0)
}
