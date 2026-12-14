"use strict";
const el=s=>document.querySelector(s);
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const base="https://fotkaidetka.insales.site/product/";
const offers={
 s:[[30,"2 500","Короткая съёмка для одного или двоих.","fotosessiya-30-minut"],[60,"4 000","До 8 человек включено. С 9-го по 13-го гостя — по 500 ₽.","fotosessiya-60-minut"],[90,"6 000","До 8 человек включено. С 9-го по 13-го гостя — по 500 ₽.","semka-90-minut"],[120,"7 200","До 10 человек включено. С 11-го по 15-го гостя — по 500 ₽.","fotosessiya-120-minut"]],
 g:[[30,"2 500","Подарок на получасовую съёмку в студии.","sertifikat-na-30-minut"],[60,"4 000","Час съёмки в подарок.","sertifikat-na-60-minut"]]
};
// Probor-style arc, with the seam beyond the visible labels for sessions.
let mode="s",selected=0,pos=0,rateTarget=0,arcFrame=0,nudge=0,drag=null,noClickUntil=0;
const arc=el("#slots"),phoneArc=matchMedia("(max-width:760px)");
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const mod=(x,n)=>((x%n)+n)%n;
const around=(x,n)=>mod(x+n/2,n)-n/2;
function drawArc(value){
 pos=value;const mobile=phoneArc.matches;
 [...arc.children].forEach((b,i)=>{
  const d=mode==="s"?around(i-value,offers.s.length):i-value,a=d*.49;
  const f=clamp((Math.abs(d)-1.21)/.68,0,1);
  const opacity=(1+Math.cos(f*Math.PI))/2;
  b.style.setProperty("--x",((Math.cos(a)-1)*(mobile?42:88)).toFixed(2)+"px");
  b.style.setProperty("--y",(d*(mobile?44:56)).toFixed(2)+"px");
  b.style.setProperty("--turn",(d*3.15).toFixed(2)+"deg");
  b.style.setProperty("--s",(1-Math.min(Math.abs(d),2)*.09).toFixed(3));
  b.style.setProperty("--visibility",String(opacity));
  b.style.visibility=opacity<.06?"hidden":"visible";
 });
}
function settleArc(next,done){
 cancelAnimationFrame(arcFrame);
 if(reduced.matches||Math.abs(pos-next)<.004){drawArc(next);done?.();return}
 const from=pos,at=performance.now(),ms=Math.min(465,300+45*Math.abs(from-next));
 const tick=t=>{const p=clamp((t-at)/ms,0,1);drawArc(from+(next-from)*(1-(1-p)**3));if(p<1)arcFrame=requestAnimationFrame(tick);else done?.()};
 arcFrame=requestAnimationFrame(tick);
}
const rateCard=el(".rate-card");
let rateHeightMotion=null;
function display(){
 const before=rateCard.getBoundingClientRect().height;
 const animate=rateCard.dataset.initialized==="yes"&&!reduced.matches;
 rateHeightMotion?.cancel();
 const oldTime=el("#rate-title").textContent,oldPrice=el("#rate-price").textContent;
 const [time,price,desc,path]=offers[mode][selected];
 el("#rate-kind").textContent=mode==="s"?"Фотосессия":"Подарочный сертификат";
 el("#rate-title").textContent=time+" минут";
 el("#rate-amount").textContent=price;
 el("#rate-desc").textContent=desc;
 const cta=el("#rate-link"),action=mode==="s"?"Заказать съёмку":"Купить сертификат";
 cta.href=base+path;
 const labels=cta.querySelectorAll(".reveal-front");
 if(labels.length)labels.forEach(label=>{label.textContent=action});
 else cta.textContent=action;
 [...arc.children].forEach((b,i)=>{b.setAttribute("aria-pressed",String(i===selected));b.tabIndex=i===selected?0:-1});
 el("#rate-prev").disabled=mode!=="s"&&selected===0;
 el("#rate-next").disabled=mode!=="s"&&selected===offers[mode].length-1;
 el("#arc-count").textContent=String(selected+1).padStart(2,"0")+" / "+String(offers[mode].length).padStart(2,"0");
 const after=rateCard.getBoundingClientRect().height;
 if(animate&&Math.abs(after-before)>1){
  rateHeightMotion=rateCard.animate([{height:before+"px"},{height:after+"px"}],
   {duration:440,easing:"cubic-bezier(.23,.72,.25,1)"});
 }
 if(animate&&(oldTime!==el("#rate-title").textContent||oldPrice!==el("#rate-price").textContent)){
  for(const sel of ["#rate-price","#rate-title","#rate-desc"]){
   const target=el(sel);
   target.getAnimations().forEach(a=>a.cancel());
   target.animate([{opacity:.78},{opacity:1}],{duration:220,easing:"ease-out"});
  }
 }
 rateCard.dataset.initialized="yes";
}
function choose(i,focus=false,heading=0){
 const n=offers[mode].length;
 selected=mode==="s"?mod(i,n):clamp(i,0,n-1);
 rateTarget=mode==="s"?rateTarget+(heading||around(selected-rateTarget,n)):selected;
 display();
 const b=arc.children[selected];
 if(focus&&b.style.visibility!=="hidden"){b.focus({preventScroll:true});settleArc(rateTarget)}
 else settleArc(rateTarget,focus?()=>b.focus({preventScroll:true}):undefined);
}
function advance(direction,focus=false){choose(selected+direction,focus,direction)}
function render(){
 cancelAnimationFrame(arcFrame);
 document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===mode)));
 arc.replaceChildren(...offers[mode].map(([n,p],i)=>{
  const b=document.createElement("button");b.type="button";
  b.innerHTML='<span>'+n+' мин</span><small>'+p+' ₽</small>';
  b.addEventListener("click",()=>{if(performance.now()>=noClickUntil)choose(i)});
  b.addEventListener("keydown",e=>{const k={ArrowUp:selected-1,ArrowLeft:selected-1,ArrowDown:selected+1,ArrowRight:selected+1,Home:0,End:offers[mode].length-1};if(!Object.hasOwn(k,e.key))return;e.preventDefault();e.key.startsWith("Arrow")?advance(k[e.key]-selected,true):choose(k[e.key],true)});
  return b;
 }));
 rateTarget=selected;display();drawArc(rateTarget);
}
document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{if(mode===b.dataset.mode)return;mode=b.dataset.mode;selected=0;render()}));
el("#rate-prev").onclick=()=>advance(-1);
el("#rate-next").onclick=()=>advance(1);
phoneArc.addEventListener("change",()=>drawArc(pos));
arc.addEventListener("wheel",e=>{
 if(Math.abs(e.deltaY)<7||e.ctrlKey)return;
 const step=Math.sign(e.deltaY);
 if(mode!=="s"&&(selected+step<0||selected+step>=offers[mode].length))return;
 e.preventDefault();
 if(performance.now()<nudge)return;
 nudge=performance.now()+260;advance(step);
},{passive:false});
arc.addEventListener("pointerdown",e=>{
 if(!e.isPrimary||e.button!==0)return;
 drag={id:e.pointerId,y:e.clientY,origin:pos,listIndex:selected,active:false};
});
arc.addEventListener("pointermove",e=>{
 if(drag?.id!==e.pointerId)return;
 const dy=e.clientY-drag.y;
 if(!drag.active){if(Math.abs(dy)<8)return;drag.active=true;cancelAnimationFrame(arcFrame);drag.origin=pos;arc.setPointerCapture(e.pointerId)}
 if(!reduced.matches){const next=drag.origin-clamp(dy/75,-1.3,1.3);drawArc(mode==="s"?next:clamp(next,-.13,offers[mode].length-.87))}
});
function rateEnd(e){
 if(drag?.id!==e.pointerId)return;
 const d=drag;drag=null;
 if(!d.active)return;
 noClickUntil=performance.now()+300;
 const y=e.clientY-d.y;
 if(e.type==="pointerup"&&Math.abs(y)>30)advance(-Math.sign(y));else settleArc(rateTarget);
}
arc.addEventListener("pointerup",rateEnd);arc.addEventListener("pointercancel",rateEnd);
arc.addEventListener("pointerleave",e=>{if(drag?.id===e.pointerId&&!drag.active)drag=null});
render();
const reel=el("#reel"),dlg=el("#viewer"),toggle=el("#loop-toggle");
let active=0,suppress=0,start=null,held=false,paused=reduced.matches,freezeUntil=0;
let cycle=0,track=0,lastTick=0,frame=0,inView=false;
const sources=[1,2,3,4,5,6,7,8].map(n=>"shot"+n+".webp");
const wrap=(value,width)=>width+(((value-width)%width)+width)%width;
function show(i){active=(i+sources.length)%sources.length;el("#full").src=sources[active];el("#counter").textContent=(active+1)+" / "+sources.length}
const slides=document.createDocumentFragment();
for(let pass=0;pass<3;pass++) sources.forEach((src,i)=>{
 const b=document.createElement("button");b.type="button";b.className="slide";b.setAttribute("aria-label","Открыть фото "+(i+1));
 if(pass!==1){b.setAttribute("aria-hidden","true");b.tabIndex=-1}
 b.style.setProperty("--reflection","url("+src+")");
 b.innerHTML='<img decoding="async" draggable="false" src="'+src+'" alt=""><span>КАДР '+String(i+1).padStart(2,"0")+'</span>';
 b.addEventListener("click",()=>{
  if(performance.now()<suppress)return;
  show(i);dlg.showModal();el("#close").focus();
 });
 slides.append(b);
});
reel.append(slides);
function measure(){
 const first=reel.children[0],middle=reel.children[sources.length];
 if(!first||!middle)return;
 const w=middle.offsetLeft-first.offsetLeft;
 if(w<=0)return;
 const fraction=cycle?((wrap(reel.scrollLeft,cycle)-cycle)/cycle):0;
 cycle=w;track=cycle+fraction*cycle;reel.scrollLeft=track;
}
function refreshToggle(){
 toggle.innerHTML=paused?'<svg aria-hidden="true" viewBox="0 0 18 18" width="18" height="18"><path d="m6 4 8 5-8 5z" fill="currentColor"/></svg>':'<svg aria-hidden="true" viewBox="0 0 18 18" width="18" height="18"><path d="M6 4v10m6-10v10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
 installReveal(toggle);
 toggle.title=paused?"Включить автоматическое движение":"Пауза";
 toggle.setAttribute("aria-label",paused?"Включить автоматическое движение":"Поставить движение на паузу");
}
function tick(now){
 frame=0;
 if(!inView||document.hidden||paused){lastTick=0;return}
 const delta=Math.min(35,lastTick?now-lastTick:0);lastTick=now;
 const keyFocus=reel.matches(":focus-within")&&document.activeElement?.matches(":focus-visible");
 if(cycle&&delta&&!held&&!start&&!dlg.open&&!keyFocus&&now>freezeUntil){
  if(Math.abs(reel.scrollLeft-track)>2)track=reel.scrollLeft;
  track=wrap(track+delta*.034,cycle);reel.scrollLeft=track;
 }else track=reel.scrollLeft;
 frame=requestAnimationFrame(tick);
}
function run(){if(inView&&!paused&&!document.hidden&&!frame){lastTick=0;frame=requestAnimationFrame(tick)}}
function installReveal(btn){
 const face=document.createElement("span");
 face.className="reveal-front";
 face.append(...btn.childNodes);
 const fill=document.createElement("span");
 fill.className="reveal-fill";
 fill.setAttribute("aria-hidden","true");
 fill.append(face.cloneNode(true));
 const response=document.createElement("span");
 response.className="reveal-touch";response.setAttribute("aria-hidden","true");
 btn.append(face,fill,response);
 if(btn.classList.contains("has-reveal"))return;
 btn.classList.add("has-reveal");
 let leaveAt=-Infinity, release;
 function origin(e,prefix){
  const r=btn.getBoundingClientRect();
  const x=clamp(e.clientX-r.left,0,r.width),y=clamp(e.clientY-r.top,0,r.height);
  btn.style.setProperty(prefix+"-x",x+"px");btn.style.setProperty(prefix+"-y",y+"px");
  btn.style.setProperty(prefix+"-max",Math.ceil(Math.hypot(Math.max(x,r.width-x),Math.max(y,r.height-y)/.48))+46+"px");
 }
 btn.addEventListener("pointerenter",e=>{
  if(e.pointerType==="touch"||btn.disabled)return;
  // Reverse an unfinished exit without moving an already visible front.
  if(performance.now()-leaveAt>260)origin(e,"--r");
  btn.classList.add("reveal-on");
 });
 btn.addEventListener("pointerleave",()=>{
  if(!btn.classList.contains("reveal-on"))return;
  leaveAt=performance.now();btn.classList.remove("reveal-on");
 });
 btn.addEventListener("pointerdown",e=>{
  if(e.button!==0||btn.disabled)return;
  origin(e,"--tap");
  if(e.pointerType==="touch"){
   origin(e,"--r");btn.classList.add("reveal-pressed");clearTimeout(release);
   release=setTimeout(()=>btn.classList.remove("reveal-pressed"),620);
  }
  if(reduced.matches)return;
  const pulse=btn.querySelector(".reveal-touch");
  pulse.getAnimations().forEach(a=>a.cancel());
  pulse.animate([
    {"--wave-progress":"0",opacity:0},
    {"--wave-progress":".56",opacity:.22,offset:.42},
    {"--wave-progress":"1",opacity:0}
  ],{duration:560,easing:"cubic-bezier(.22,.66,.3,1)"});
 });
 btn.addEventListener("pointercancel",()=>{
  clearTimeout(release);btn.classList.remove("reveal-on","reveal-pressed");
 });
 btn.addEventListener("focus",()=>{
  if(!btn.matches(":focus-visible")||btn.classList.contains("reveal-on"))return;
  for(const name of ["--r-x","--r-y","--r-max"])btn.style.removeProperty(name);
 });
}
document.querySelectorAll(".button,.arrow:not(#loop-toggle),.arc-step,.switch button").forEach(installReveal);
refreshToggle();measure();
new ResizeObserver(measure).observe(reel);
new IntersectionObserver(([e])=>{inView=e.isIntersecting;run()}).observe(reel);
document.addEventListener("visibilitychange",run);
toggle.onclick=()=>{paused=!paused;refreshToggle();run()};
reduced.addEventListener("change",e=>{if(e.matches){paused=true;refreshToggle()}});
function step(n){
 if(!cycle)return;
 const l=reel.scrollLeft;if(l<cycle||l>=cycle*2)reel.scrollLeft=wrap(l,cycle);
 freezeUntil=performance.now()+680;
 reel.scrollBy({left:n*(reel.firstElementChild.getBoundingClientRect().width+14),behavior:reduced.matches?"instant":"smooth"});
}
el("#prev").onclick=()=>step(-1);el("#next").onclick=()=>step(1);
reel.addEventListener("wheel",()=>{freezeUntil=performance.now()+700},{passive:true});
reel.addEventListener("pointerdown",e=>{
 held=true;
 if(e.pointerType==="mouse"&&e.button===0)start={x:e.clientX,left:reel.scrollLeft,id:e.pointerId,drag:false};
});
reel.addEventListener("pointermove",e=>{
 if(!start)return;const d=e.clientX-start.x;
 if(!start.drag&&Math.abs(d)<7)return;
 if(!start.drag){start.drag=true;reel.classList.add("dragging");reel.setPointerCapture(start.id)}
 reel.scrollLeft=start.left-d;
});
function end(){
 const dragging=start?.drag;const wasHeld=held;
 if(dragging){suppress=performance.now()+300;reel.classList.remove("dragging")}
 if(wasHeld||start)freezeUntil=performance.now()+850;
 held=false;start=null;
}
reel.addEventListener("pointerleave",()=>{if(!start?.drag)end()});
window.addEventListener("pointerup",end);
reel.addEventListener("pointercancel",end);
el("#close").onclick=()=>dlg.close();el("#fullprev").onclick=()=>show(active-1);el("#fullnext").onclick=()=>show(active+1);
dlg.addEventListener("click",e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
dlg.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();show(active+(e.key==="ArrowLeft"?-1:1))}});

el("#gift-pick").onclick=()=>{mode="g";selected=0;render();el("[data-mode=g]").focus({preventScroll:true});el("#rates").scrollIntoView({behavior:reduced.matches?"auto":"smooth"})};

const scene=document.querySelector(".hero");
if(scene&&!reduced.matches){
 let busy=false;
 const place=()=>{const h=scene.getBoundingClientRect();const t=Math.max(0,Math.min(1,-h.top/(h.height*.83)));scene.style.setProperty("--travel",t.toFixed(4));busy=false};
 addEventListener("scroll",()=>{if(!busy){busy=true;requestAnimationFrame(place)}},{passive:true});
 place();
}


const mapTarget=el("#studio-map");
if(mapTarget){
 let mapStarted=false;
 const startMap=()=>{
  if(mapStarted)return;mapStarted=true;
  const css=document.createElement("link");
  css.rel="stylesheet";css.href="leaflet.css";
  const lib=document.createElement("script");
  lib.src="leaflet.js";
  css.addEventListener("load",()=>document.head.append(lib),{once:true});
  lib.addEventListener("load",()=>{
   const Leaflet=window.L;if(!Leaflet)return;
   const point=[54.7242444,20.5049548];
   const map=Leaflet.map(mapTarget,{scrollWheelZoom:false,minZoom:12,maxZoom:19}).setView(point,16);
   const tiles=Leaflet.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{
    maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
   });
   tiles.once("tileload",()=>{el("#studio-map-fallback").hidden=true});
   tiles.addTo(map);
   const icon=Leaflet.divIcon({className:"studio-map-pin",iconSize:[34,44],iconAnchor:[17,42],popupAnchor:[0,-35],html:'<svg aria-hidden="true" viewBox="0 0 34 44" width="34" height="44"><path d="M17 2C8.7 2 2 8.8 2 17.1 2 27 17 42 17 42s15-15 15-24.9C32 8.8 25.3 2 17 2Z" fill="currentColor" stroke="#fff" stroke-width="2"/><circle cx="17" cy="17" r="5" fill="#fff"/></svg>'});
   Leaflet.marker(point,{icon,title:"Фоткай Детка",alt:"Фоткай Детка, Гаражная, 2"}).addTo(map)
    .bindPopup("Фоткай Детка<br>Гаражная, 2 · корпус А");
  },{once:true});
  document.head.append(css);
 };
 const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){observer.disconnect();startMap()}},{rootMargin:"240px"});
 observer.observe(mapTarget);
}
