import './cases.js'

const $ = selector => document.querySelector(selector)
const header = $('.hdr')
const menu = $('#menu')
const toggle = $('.burger')
const picker = $('.pick')
const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')]
const blocks = navLinks.map(a => $(a.hash))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function scrollState(){
  header.classList.toggle('is-scrolled',scrollY > 18)
  const current = blocks.findLastIndex(el => el.getBoundingClientRect().top < 130)
  navLinks.forEach((a,i) => {
    if(i === current) a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  })
}
scrollState()
window.addEventListener('scroll',scrollState,{passive:true})

toggle.onclick = () => {
  picker.open = false
  menu.showModal()
  toggle.setAttribute('aria-expanded','true')
}
menu.onclick = e => {
  if(e.target.closest('button,a')) menu.close()
}
menu.onclose = () => toggle.setAttribute('aria-expanded','false')
matchMedia('(min-width:901px)').addEventListener('change',() => menu.close())
document.addEventListener('click', e => {
  if(!picker.contains(e.target)||e.target.closest('a')) picker.open = false
})
picker.addEventListener('focusout',e => {
  if(!picker.contains(e.relatedTarget)) picker.open = false
})
document.addEventListener('keydown',e => {
  if(e.key==='Escape' && picker.open){
    picker.open = false
    picker.querySelector('summary').focus()
  }
})

if(!reduced.matches && 'IntersectionObserver' in window){
  document.documentElement.classList.add('js')
  const reveal = new IntersectionObserver(entries => {
    for(const entry of entries){
      if(!entry.isIntersecting) continue
      entry.target.classList.add('is-in')
      reveal.unobserve(entry.target)
    }
  },{threshold:0.06})
  document.querySelectorAll('[data-reveal]').forEach(el=>reveal.observe(el))
}

const hero = $('.hero')
if(matchMedia('(hover:hover) and (pointer:fine)').matches && !reduced.matches){
  const core = $('.core')
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect()
    core.style.translate = ((e.clientX/r.width-.5)*22)+'px '+(((e.clientY-r.top)/r.height-.5)*16)+'px'
  },{passive:true})
  hero.addEventListener('pointerleave',()=>core.style.translate = '0 0')
}
