const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const intro=document.querySelector('#intro');
const opening=!document.querySelector(".launch")&&!reduced&&!document.referrer.startsWith(location.origin+'/');
if(!opening)intro.remove();
else {
 const since=performance.now()
 function count(t){
  if(!intro.isConnected)return
  const percent=Math.min(100,Math.round((t-since)/15))
  intro.querySelector('output').textContent=percent+'%'
  if(percent<100)requestAnimationFrame(count)
 }
 requestAnimationFrame(count)
 intro.onanimationend=e=>{if(e.target===intro)intro.remove()}
 setTimeout(()=>intro.remove(),3200)
}
const privacy=document.querySelector('#privacy')
document.querySelector('#choices').onclick=()=>{privacy.hidden=false;privacy.querySelector('button').focus()}
privacy.querySelector('.settings').onclick=e=>{const info=document.querySelector('#explain');info.hidden=!info.hidden;e.currentTarget.setAttribute('aria-expanded',!info.hidden)}
{
 if(document.documentElement.dataset.mode&&!localStorage.getItem('frame-choice'))
 privacy.hidden=false
 privacy.querySelectorAll('.btn').forEach((button,i)=>button.onclick=()=>{
  localStorage.setItem('frame-choice',i?'necessary':'all')
  privacy.hidden=true
 })
}
if(!reduced){
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   if(performance.now()>3100)entry.target.style.setProperty('--delay','0s');entry.target.classList.add('in');observer.unobserve(entry.target);
  }
 },{rootMargin:'0px 0px -3%'});
 document.querySelectorAll('header,.stage>*,.company [data-reveal],.cover h1>*,.heading>*,.cards article,.links,.features-grid a,.strip,footer,.product,.section:not(:has(dialog,.features-grid,.cards,.board))').forEach((el,i)=>{
  el.classList.add('reveal');
  const first=el.getBoundingClientRect().top<innerHeight*.94;
  el.style.setProperty('--delay',((first&&opening?Math.max(0,2150-intro.getAnimations()[0]?.currentTime || 0):0)+(first?Math.min(i,6)*78:i%2*75))+'ms');
  observer.observe(el);
 });
}
const header=document.querySelector('header');
addEventListener('scroll',()=>header.classList.toggle('pinned',scrollY>10),{passive:true});
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const pointer={x:-500,y:-500};
let cells=[],pending=false,box;
function request(){if(!pending){pending=true;requestAnimationFrame(draw)}}
function size(){
 const d=Math.min(devicePixelRatio,2);
 canvas.width=innerWidth*d;canvas.height=innerHeight*d;
 canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.scale(d,d);
 cells=[];
 for(let x=0;x<innerWidth+90;x+=111)for(let y=0;y<innerHeight+90;y+=111){
  const a=x+Math.random()*102-51,b=y+Math.random()*102-51;
  cells.push({a,b,x:a,y:b,t:0,speed:.08+Math.random()*.12});
 }
 request();
}
function snap(x,y,r,radius){
 const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n))
 const cx=clamp(x,r.left+radius,r.right-radius),cy=clamp(y,r.top+radius,r.bottom-radius)
 const d=Math.hypot(x-cx,y-cy)
 if(d)return [cx+(x-cx)*radius/d,cy+(y-cy)*radius/d]
 const nearest=Math.min(x-r.left,r.right-x,y-r.top,r.bottom-y)
 if(nearest===x-r.left)return [r.left,y]
 if(nearest===r.right-x)return [r.right,y]
 return [x,nearest===y-r.top?r.top:r.bottom]
}
function draw(){
 pending=false;
 ctx.clearRect(0,0,innerWidth,innerHeight);
 const rect=box?.getBoundingClientRect()
 const radius=rect?Math.min(parseFloat(getComputedStyle(box).borderRadius)||0,rect.height/2,rect.width/2):0
 for(const p of cells){
  const dx=p.a-pointer.x,dy=p.b-pointer.y;
  const t=Math.max(0,1-Math.hypot(dx,dy)/240);
  p.t+=(t-p.t)*p.speed;
  let x=pointer.x+dx*.09,y=pointer.y+dy*.09;
  if(rect)[x,y]=snap(x+dx*.36,y+dy*.36,rect,radius)
  const k=Math.min(1,t*2.6);
  p.x+=(p.a+(x-p.a)*k-p.x)*p.speed;
  p.y+=(p.b+(y-p.b)*k-p.y)*p.speed;
  if(Math.abs(t-p.t)>.003||Math.abs(p.x-p.a-(x-p.a)*k)>.12||Math.abs(p.y-p.b-(y-p.b)*k)>.12)request();
  ctx.fillStyle='rgba(245,160,60,'+(.24+p.t*.6)+')';
  ctx.beginPath();ctx.arc(p.x,p.y,1+p.t,0,7);ctx.fill();
 }
 ctx.lineWidth=.85;
 for(let i=0;i<cells.length;i++){
  const p=cells[i];
  for(let j=i+1;j<cells.length;j++){
   const q=cells[j];if(q.a-p.a>150)break;
   if((p.a-q.a)**2+(p.b-q.b)**2>148**2)continue;
   ctx.strokeStyle='rgba(245,160,60,'+(.039+(p.t+q.t)*.26)+')';
   ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
  }
 }
}
size();addEventListener('resize',size);
if(!reduced){
 const reset=()=>{pointer.x=pointer.y=-500;box=null;request()};
 document.addEventListener('pointerleave',reset);
 addEventListener('scroll',reset,{passive:true});
 addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return;
  pointer.x=e.clientX;pointer.y=e.clientY;
  box=e.target.closest('.btn,.features-grid a,article');request();
 });
}
