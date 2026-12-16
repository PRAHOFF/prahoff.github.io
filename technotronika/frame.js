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
