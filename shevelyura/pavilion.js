(() => {
 const route=document.querySelector('.route'), sticky=route.querySelector('.sticky'), intro=route.querySelector('.intro'), replay=document.querySelector('#play');
 const menu=document.querySelector('#menu'), priceLink=intro.querySelector('a[href="#menu"]');
 const mobile=matchMedia('(max-width:640px)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const clamp=p=>Math.max(0,Math.min(1,p));
 const curve=(p,a,b)=>{const f=clamp((p-a)/(b-a));return f*f*(3-2*f)};
 let frame=0, replayId=0, last=-1, length=0, previousTime=0;
 if(scrollY<12&&!location.hash&&!reduced.matches)route.dataset.arrive='';
 document.documentElement.classList.add('motion-ready');
 function render(p){
   if(p===last)return;last=p;
   const isMobile=mobile.matches;
   const dive=curve(p,.035,.61), pass=curve(p,.12,.76), out=curve(p,.37,.79), into=curve(p,.27,.54), show=curve(p,.48,.89), fadeWords=curve(p,.17,.55), caption=curve(p,.045,.36);
   const css={
    'bg-s':1+dive*.53,'face-s':1+pass*(isMobile?.70:1.05),'ball-s':1+dive*(isMobile?.73:1.04)+pass*.23,
    'portal-y':(pass*(isMobile?-68:-98))+'px','ball-y':(dive*(isMobile?-29:-45))+'px','word-y':(-pass*110)+'px',
    'word-fade':1-fadeWords,'front-y':(pass*151)+'px','front-s':1+pass*.56,'mid-y':(pass*-58)+'px',
    'fade':1-out,'copy':1-caption,'next':into,'next-s':1.22-.22*show,'next-x':5*(1-show)+'%',
    'a-x':(pass*(isMobile?-65:-155))+'px','b-x':(pass*(isMobile?80:163))+'px','c-x':(pass*196)+'px',
    'beam':(dive*26)+'%','bridge':show,'progress':p
   };
   route.style.cssText=Object.entries(css).map(([k,v])=>'--'+k+':'+(typeof v==='number'?v.toFixed(4):v)).join(';');
   route.dataset.progress=p.toFixed(3);
   const hidden=caption>.95;intro.dataset.hidden=String(hidden);intro.inert=hidden;
 }
 function measure(){length=route.offsetHeight-sticky.offsetHeight;last=-1;queue();}
 function update(time){
   frame=0;
   const target=reduced.matches||length<=0?0:clamp(-route.getBoundingClientRect().top/length);
   const elapsed=Math.max(1,Math.min(50,time-(previousTime||time-16.7)));previousTime=time;
   const direct=last<0||target===0||target===1||replayId||Math.abs(last-target)>.28;
   const p=direct||Math.abs(last-target)<.001?target:last+(target-last)*(1-Math.exp(-elapsed/78));
   render(p);
   if(p!==target)queue();else previousTime=0;
 }
 function queue(){if(!frame)frame=requestAnimationFrame(update);}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',measure,{passive:true});reduced.addEventListener('change',()=>{halt();measure();});if('ResizeObserver'in window)new ResizeObserver(measure).observe(route);
 function halt(){if(replayId)cancelAnimationFrame(replayId);replayId=0;replay.querySelector('span').textContent='Смотреть переход';}
 for(const event of ['wheel','touchstart','pointerdown','keydown'])addEventListener(event,halt,{passive:true,capture:true});
 function playTransition(follow){
   halt();
   const start=scrollY,end=menu.getBoundingClientRect().top+start,t0=performance.now();
   replay.querySelector('span').textContent='Показ перехода';
   function tick(t){
     const q=clamp((t-t0)/4650), e=.5-.5*Math.cos(Math.PI*q);
     window.scrollTo({top:start+(end-start)*e,behavior:'instant'});
     if(q<1)replayId=requestAnimationFrame(tick);
     else {
       halt();
       if(follow){
         history.replaceState(history.state,'','#menu');
         const title=menu.querySelector('h2');
         title.tabIndex=-1;
         title.focus({preventScroll:true});
       }
     }
   }
   replayId=requestAnimationFrame(tick);
 }
 replay.onclick=()=>playTransition(false);
 priceLink.addEventListener('click',e=>{
   if(reduced.matches||e.button!==0||e.ctrlKey||e.altKey||e.shiftKey||e.metaKey)return;
   e.preventDefault();playTransition(true);
 });
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.target===sticky){sticky.classList.toggle('on-stage',e.isIntersecting);return;}if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target);}}),{threshold:.09});
 io.observe(sticky);document.querySelectorAll('.lift,.works-art').forEach(el=>io.observe(el));measure();
})();
