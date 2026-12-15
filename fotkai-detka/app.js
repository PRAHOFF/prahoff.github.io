const desktop = matchMedia('(hover:hover) and (pointer:fine)');
for (const card of document.querySelectorAll('.story-card')) {
  const stage = card.querySelector('.stage');
  const btn = card.querySelector('.turn');
  const details = document.getElementById(btn.getAttribute('aria-controls'));
  function setExpand(open) {
    card.classList.toggle('is-open',open);
    btn.setAttribute('aria-expanded',String(open));
    btn.setAttribute('aria-label',(open?'Закрыть: ':'Подробнее: ')+btn.dataset.title);
    details.hidden = !open;
  }
  stage.addEventListener('pointerenter', () => {
    if(desktop.matches && !card.classList.contains('force-front')) setExpand(true);
  });
  stage.addEventListener('pointerleave', () => {
    if(desktop.matches) {card.classList.remove('force-front');setExpand(false);}
  });
  btn.addEventListener('click', () => {
    const open=btn.getAttribute('aria-expanded')!=='true';
    card.classList.toggle('force-front',!open && desktop.matches);
    setExpand(open);
  });
  btn.addEventListener('keydown', event=>{
    if(event.key==='Escape'){card.classList.add('force-front');setExpand(false);}
  });
}
const dialog=document.querySelector('.lightbox');
const large=dialog.querySelector('img');
for(const button of document.querySelectorAll('.photo-open')){
 button.addEventListener('click',()=>{
  const photo=button.querySelector('img');
  large.src=photo.currentSrc||photo.src;large.alt=photo.alt;
  dialog.showModal();
 });
}
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});

const booking = document.getElementById('booking');
const bookingFrame = document.getElementById('booking-form');
const bookingBody = booking.querySelector('.booking-body');
const bookingStatus = booking.querySelector('.booking-loading');
let bookingInit = false;
let bookingOpener = null;
bookingFrame.addEventListener('load',()=>{
  if(!bookingInit)return;
  bookingBody.classList.add('is-ready');
  bookingStatus.hidden = true;
});
for (const trigger of document.querySelectorAll('[data-booking]')) {
  trigger.addEventListener('click',()=>{
    bookingOpener = trigger;
    booking.showModal();
    if (!bookingInit) {
      bookingInit = true;
      bookingFrame.src = bookingFrame.dataset.src;
    }
  });
}
booking.addEventListener('click', event=>{ if(event.target===booking) booking.close(); });
booking.addEventListener('close',()=>bookingOpener?.focus({preventScroll:true}));

// Keep the existing portfolio link to the booking view working.
if (new URLSearchParams(location.search).get('view') === 'booking') {
  document.querySelector('[data-booking]')?.click();
}
