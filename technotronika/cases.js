const cases=[
 ['Denta',[
  ['Расписание врачей','В расписании видно, кто из врачей принимает пациентов и на какое время назначен визит.','schedule'],
  ['Карточка пациента','Из записи можно перейти к истории визитов, документам и плану лечения.','patient-card'],
  ['Отчёты','Показатели клиники собраны на одном экране, чтобы сравнивать результаты за разные периоды.','reports'],
  ['Сотрудники и роли','Для каждого сотрудника задаётся роль в системе.','users'],
  ['Настройки','Здесь администратор управляет параметрами клиники.','settings']]],
]

const card=document.querySelector('[data-case="0"]')
if(card){
 const frames=cases[0][1]
 const svg=body=>`<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
 const icons={
  prev:svg('<path d="M14.5 5 7.5 12l7 7"/>'),
  next:svg('<path d="m9.5 5 7 7-7 7"/>'),
  close:svg('<path d="M5.5 5.5l13 13m0-13-13 13"/>'),
  pause:svg('<rect x="5" y="4" width="5" height="16" rx="1.5" stroke="none" fill="currentColor"/><rect x="14" y="4" width="5" height="16" rx="1.5" stroke="none" fill="currentColor"/>'),
  play:svg('<path d="M6 4.5v15l13-7.5Z" fill="currentColor"/>'),
  repeat:svg('<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>')
 }
 const d=document.createElement('dialog')
 d.id='caseTour'
 d.setAttribute('aria-labelledby','caseName')
 d.innerHTML=`<div class="timerTrack" aria-hidden="true"><i></i></div>
 <div class="tourTop"><div><h2 id="caseName">Denta</h2><small>Экраны из портфолио Артура Шатравки</small></div>
 <a class="sourceLink" href="https://otlejal.github.io/portfolio/" target="_blank" rel="noopener noreferrer">Портфолио ↗</a>
 <button class="magnify" aria-pressed="false">Увеличить</button>
 <button data-closeTour aria-label="Закрыть" autofocus>${icons.close}</button></div>
 <div class="tourStage"><div class="slides"></div></div>
 <div class="tourBottom"><div class="tourText" aria-live="polite"><h3></h3><p></p></div>
 <div class="tourButtons"><button data-prev aria-label="Предыдущий экран">${icons.prev}</button><button data-pause></button><button data-next aria-label="Следующий экран">${icons.next}</button><span></span></div></div>`
 document.body.append(d)
 const q=s=>d.querySelector(s),stage=q('.tourStage'),zoom=q('.magnify'),pause=q('[data-pause]')
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 let n=0,running=false,timer,images,revision=0
 function controls(){
  const end=n===frames.length-1
  const label=running?'Пауза':end?'Сначала':'Продолжить'
  pause.innerHTML=running?icons.pause:end?icons.repeat:icons.play
  pause.title=label
  pause.setAttribute('aria-label',label)
 }
 function stop(){
  running=false
  timer?.pause()
  controls()
 }
 function resetZoom(on=false){
  if(on)stop()
  stage.classList.toggle('zoomed',on)
  zoom.setAttribute('aria-pressed',String(on))
  zoom.textContent=on?'Уместить':'Увеличить'
  stage.scrollTo(0,0)
 }
 function count(){
  timer?.cancel()
  timer= q('.timerTrack i').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:6000,fill:'forwards',easing:'linear'})
  timer.onfinish=()=>{if(d.open&&running)show(n+1)}
  if(!running)timer.pause()
 }
 async function show(index){
  const ticket=++revision
  const next=(index+frames.length)%frames.length
  await images[next].decode().catch(()=>{})
  if(!d.open||ticket!==revision)return
  n=next
  resetZoom()
  images.forEach((img,i)=>{
   img.classList.toggle('previous',i!==n&&img.classList.contains('current'))
   img.classList.toggle('current',i===n)
   img.setAttribute('aria-hidden',String(i!==n))
  })
  q('.tourText h3').textContent=frames[n][0]
  q('.tourText p').textContent=frames[n][1]
  q('.tourButtons span').textContent=(n+1)+' / '+frames.length
  if(n===frames.length-1)running=false
  controls()
  count()
 }
 function open(){
  if(!images)images=frames.map(([title,,name])=>{
   const img=new Image()
   img.alt=title
   img.src='/technotronika/cases/denta-'+name+'.webp'
   q('.slides').append(img)
   return img
  })
  d.showModal()
  running=!reduced.matches
  show(0)
 }
 function move(delta){stop();show(n+delta)}
 function toggle(){
  if(running)return stop()
  resetZoom()
  running=true
  if(n===frames.length-1)return show(0)
  timer?.play()
  controls()
 }
 card.onclick=open
 card.setAttribute('aria-label','Открыть 5 экранов Denta')
 card.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)open()}}
 stage.onclick=zoom.onclick=()=>resetZoom(!stage.classList.contains('zoomed'))
 pause.onclick=toggle
 q('[data-prev]').onclick=()=>move(-1)
 q('[data-next]').onclick=()=>move(1)
 q('[data-closeTour]').onclick=()=>d.close()
 d.onkeydown=e=>{
  if(e.key==='ArrowLeft')move(-1)
  if(e.key==='ArrowRight')move(1)
 }
 d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}
 d.onclose=()=>{revision++;timer?.cancel();running=false;images.forEach(img=>img.classList.remove('current','previous'))}
 document.addEventListener('visibilitychange',()=>{if(d.open&&running){if(document.hidden)timer?.pause();else timer?.play()}})
}
