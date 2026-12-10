(() => {
  const section = document.querySelector('.bg-forma-services');
  if (!section) return;
  const $ = sel => section.querySelector(sel);
  const selector = $(".specimen-selector");
  const panel = $("#specimen-view");
  const controls = $(".specimen-controls");
  const image = $("#specimen-image");
  const art = image.parentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = -1, imageRequest = 0, departing, animation, touchStart;
  const services = [{"id": "color", "illustration": "color", "title": "Окрашивание", "description": "Один тон, тонирование и сложное окрашивание.", "price": "6 000 ₽", "priceFor": "Окрашивание или тонирование по акции"}, {"id": "cut", "illustration": "cut", "title": "Стрижки и укладки", "description": "Стрижки, повседневные и вечерние укладки.", "price": "2 500 ₽", "priceFor": "Стрижка по акции"}, {"id": "care", "illustration": "care", "title": "Уход за волосами", "description": "Экспресс-уход или стрижка с уходом.", "price": "3 000 ₽", "priceFor": "Стрижка с экспресс-уходом по акции"}, {"id": "nails", "illustration": "nails", "title": "Маникюр и педикюр", "description": "Маникюр, педикюр и услуга в четыре руки.", "price": "3 000 ₽", "priceFor": "Маникюр с гель-лаком"}, {"id": "brows", "illustration": "brows", "title": "Брови и макияж", "description": "Оформление бровей, дневной и вечерний макияж.", "price": "7 500 ₽", "priceFor": "Коррекция перманентного макияжа бровей"}];
  async function show(index, direction = index < active ? -1 : 1) {
    const current = services[index];
    if (!current || index === active) return;
    const initial = active === -1;
    const request = ++imageRequest;
    active = index;
    [...selector.children].forEach((item, position) => item.setAttribute("aria-pressed", String(position === index)));
    $("#specimen-title").textContent = current.title;
    $("#specimen-copy").textContent = current.description;
    $("#specimen-price").textContent = current.price;
    $("#specimen-price-for").textContent = current.priceFor;
    $("#specimen-index").textContent = String(index + 1).padStart(2, "0");
    panel.dataset.specimenKey = current.illustration;
    const path = "./assets/service-" + current.illustration + "-v3.webp";
    if (image.getAttribute("src") === path) return;
    if (initial) {
      image.src = path;
      return;
    }
    const incoming = new Image();
    incoming.src = path;
    try { await incoming.decode(); } catch { if (request === imageRequest) image.removeAttribute("src"); return; }
    if (request !== imageRequest) return;
    const shouldAnimate = !motion.matches;
    departing?.remove();
    animation?.cancel();
    if (shouldAnimate && image.naturalWidth) {
      const ghost = image.cloneNode();
      ghost.removeAttribute("id");
      ghost.className = "specimen-outgoing";
      image.before(ghost);
      departing = ghost;
      ghost.animate([{ opacity: 1 }, { opacity: 0, transform: `translateX(${-direction * 50}px) scale(.92)` }], { duration: 360, fill: "forwards" }).finished.catch(() => {}).finally(() => ghost.remove());
    }
    image.src = path;
    if (shouldAnimate) animation = image.animate(
      [{ opacity: 0, transform: `perspective(700px) translateX(${direction * 68}px) rotateY(${direction * 24}deg) scale(.9)` }, { opacity: 1, transform: "none" }],
      { duration: 540, easing: "cubic-bezier(.22, 1, .36, 1)" },
    );
  }

  function advance(delta, focus = false) {
    const count = services.length;
    if (!count) return;
    const index = (active + delta + count) % count;
    show(index, delta);
    if (focus) selector.children[index].focus({ preventScroll:true });
  }
  controls.querySelector("[data-specimen-prev]").addEventListener("click", () => advance(-1));
  controls.querySelector("[data-specimen-next]").addEventListener("click", () => advance(1));
  selector.addEventListener("keydown", (event) => {
    const button = event.target.closest("[data-specimen]");
    if (!button || !["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const count = services.length;
    const index = Number(button.dataset.position);
    const destination = event.key === "Home" ? 0 : event.key === "End" ? count - 1 :
      (index + (event.key === "ArrowUp" ? -1 : 1) + count) % count;
    show(destination);
    selector.children[destination].focus({ preventScroll:true });
  });
  art.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch" && event.isPrimary && !event.target.closest("button")) touchStart = event;
  });
  art.addEventListener("pointerup", (event) => {
    if (touchStart?.pointerId !== event.pointerId) return;
    const dx = event.clientX - touchStart.clientX;
    const dy = event.clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) advance(dx < 0 ? 1 : -1);
  });
  art.addEventListener("pointercancel", () => { touchStart = null; });


  [...selector.children].forEach((item, index) => {
    item.addEventListener('click', () => show(index));
  });
  const fromHash = () => {
    const index = services.findIndex(s => location.hash === '#service-' + s.id);
    if (index >= 0 || active < 0) show(Math.max(index, 0));
  };
  controls.hidden = services.length < 2;
  fromHash();
  addEventListener('hashchange', fromHash);
})();
