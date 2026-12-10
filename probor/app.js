const gallery = document.querySelector('.work-grid');
const lightbox = document.querySelector('.lightbox');
const orbit = document.querySelector('[data-orbit]');
const wrapIndex = (index, length) => ((index % length) + length) % length;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function installOrbit(root, slides) {
  const stage = root.querySelector('.orbit-stage');
  const controls = root.querySelector('.orbit-controls');
  const title = controls.querySelector('[data-orbit-title]');
  const count = controls.querySelector('[data-orbit-count]');
  const length = slides.length;
  const links = slides.map(slide => slide.querySelector('[data-look]'));
  const labels = slides.map(slide => slide.querySelector('strong').textContent);
  const stepRadians = 29 * Math.PI / 180;
  let active = 0;
  let destination = 0;
  let position = 0;
  let frame = 0;
  let gesture;
  let ignoreClickUntil = 0;

  function draw(value) {
    position = value;
    slides.forEach((slide, position) => {
      const offset = wrapIndex(position - value + length / 2, length) - length / 2;
      const distance = Math.abs(offset);
      slide.style.setProperty('--orbit-slot', offset);
      const edge = clamp((distance - 1.37) / 1.49, 0, 1);
      slide.style.setProperty('--orbit-opacity', 1 - edge * edge * (3 - 2 * edge));
      slide.style.zIndex = String(Math.round(100 - distance * 10));
    });
  }

  function commit(value, focusSlide) {
    active = wrapIndex(value, length);
    destination = active;
    draw(active);
    slides.forEach((slide, index) => {
      const offset = wrapIndex(index - active + 2, length) - 2;
      slide.dataset.offset = offset;
      slide.inert = Math.abs(offset) > 2;
      links[index].tabIndex = offset === 0 ? 0 : -1;
      links[index].setAttribute('aria-label', 'Увеличить фото: ' + labels[index]);
    });
    title.textContent = labels[active];
    count.textContent = `${active + 1} / ${length}`;
    if (focusSlide) links[active].focus({ preventScroll: true });
  }

  function settle(value, focusSlide = false) {
    cancelAnimationFrame(frame);
    destination = value;
    const start = position;
    const distance = value - start;
    if (reducedMotion.matches || Math.abs(distance) < 0.02) {
      frame = 0;
      commit(value, focusSlide);
      return;
    }
    const duration = Math.min(540, 320 + Math.abs(distance) * 80);
    const startTime = performance.now();
    const animate = time => {
      const phase = clamp((time - startTime) / duration, 0, 1);
      draw(start + distance * (1 - (1 - phase) ** 4));
      if (phase < 1) {
        frame = requestAnimationFrame(animate);
      } else {
        frame = 0;
        commit(value, focusSlide);
      }
    };
    frame = requestAnimationFrame(animate);
  }

  controls.querySelectorAll('[data-orbit-step]').forEach(button => {
    button.addEventListener('click', () => settle(destination + Number(button.dataset.orbitStep)));
  });
  root.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const step = event.key === 'ArrowLeft' ? -1 : 1;
    settle(destination + step, stage.contains(event.target));
  });
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    gesture = {
      id: event.pointerId, x: event.clientX, y: event.clientY, anchor: position,
      radius: Math.min(stage.clientWidth * .51, 690),
      lastPosition: position, lastTime: event.timeStamp, velocity: 0, dragging: false,
    };
  });
  stage.addEventListener('pointermove', event => {
    if (event.pointerId !== gesture?.id) return;
    const x = event.clientX - gesture.x;
    const y = event.clientY - gesture.y;
    if (!gesture.dragging) {
      if (Math.abs(y) > 10 && Math.abs(y) > Math.abs(x)) { gesture = undefined; return; }
      if (Math.abs(x) < 7) return;
      cancelAnimationFrame(frame);
      frame = 0;
      gesture.anchor = position;
      gesture.lastPosition = position;
      gesture.dragging = true;
      stage.setPointerCapture(event.pointerId);
      root.dataset.dragging = '';
    }
    const delta = Math.asin(clamp(x / gesture.radius, -.96, .96)) / stepRadians;
    const next = gesture.anchor - delta;
    const elapsed = Math.max(8, event.timeStamp - gesture.lastTime);
    gesture.velocity = .4 * gesture.velocity + .6 * (next - gesture.lastPosition) / elapsed;
    gesture.lastTime = event.timeStamp;
    gesture.lastPosition = next;
    if (!reducedMotion.matches) draw(next);
  });
  stage.addEventListener('dragstart', event => event.preventDefault());
  function release(event, cancelled = false) {
    if (event.pointerId !== gesture?.id) return;
    const drag = gesture;
    gesture = undefined;
    if (!drag.dragging) return;
    delete root.dataset.dragging;
    if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    const velocity = cancelled || event.timeStamp - drag.lastTime > 85 ? 0 : drag.velocity;
    const momentum = clamp(velocity * 110, -.85, .85);
    const target = Math.round(drag.lastPosition + momentum);
    ignoreClickUntil = performance.now() + 260;
    settle(target, stage.contains(document.activeElement));
  }
  stage.addEventListener('pointerup', event => release(event));
  stage.addEventListener('pointercancel', event => release(event, true));
  stage.addEventListener('lostpointercapture', event => { if (event.target === stage) release(event, true); });
  stage.addEventListener('pointerleave', event => {
    if (gesture && !gesture.dragging && event.pointerId === gesture.id) gesture = undefined;
  });
  commit(0);
  root.dataset.ready = '';
  controls.hidden = false;

  return function openOrCenter(index) {
    if (performance.now() < ignoreClickUntil) return false;
    if (index === active && !frame) return true;
    const offset = wrapIndex(index - position + length / 2, length) - length / 2;
    settle(Math.round(position + offset));
    return true;
  };
}

const scene = document.querySelector('[data-hero]');
if (scene) {
  const stage = scene.querySelector('[data-hero-stage]');
  const pause = scene.querySelector('[data-hero-pause]');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const between = (value, from, to) => {
    const t = clamp((value - from) / (to - from), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const approach = (at, goal, ratio) => Math.abs(at - goal) < .001 ? goal : at + (goal - at) * ratio;
  let frame = 0;
  let progress;
  let x = 0;
  let y = 0;
  let pointerX = 0;
  let pointerY = 0;

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function update() {
    frame = 0;
    const box = scene.getBoundingClientRect();
    const measured = clamp((8 - box.top) / Math.max(1, box.height - stage.clientHeight), 0, 1);
    const goal = reducedMotion.matches ? 0 : measured;
    const before = progress;
    progress = progress === undefined || reducedMotion.matches ? goal : approach(progress, goal, .20);
    if (before !== progress) {
      scene.style.setProperty('--pass', progress.toFixed(4));
      scene.style.setProperty('--travel-top', between(progress, .035, .66).toFixed(4));
      scene.style.setProperty('--travel-side', between(progress, .09, .83).toFixed(4));
      scene.style.setProperty('--travel-low', between(progress, .205, .91).toFixed(4));
      scene.style.setProperty('--brand-lift', between(progress, .085, .68).toFixed(4));
      scene.style.setProperty('--summary-rise', between(progress, .45, .76).toFixed(4));
      scene.toggleAttribute('data-summary-visible', progress > .50);
    }

    const visible = box.top < innerHeight && box.bottom > 0;
    const active = visible && !reducedMotion.matches && !scene.hasAttribute('data-paused');
    const targetX = active ? pointerX : 0;
    const targetY = active ? pointerY : 0;
    const nextX = approach(x, targetX, .14);
    const nextY = approach(y, targetY, .14);
    if (nextX !== x || nextY !== y) {
      x = nextX;
      y = nextY;
      scene.style.setProperty('--camera-x', x.toFixed(3));
      scene.style.setProperty('--camera-y', y.toFixed(3));
    }
    if (progress !== goal || x !== targetX || y !== targetY) schedule();
  }

  stage.addEventListener('pointermove', event => {
    if (!finePointer.matches || reducedMotion.matches || event.pointerType !== 'mouse') return;
    const rect = stage.getBoundingClientRect();
    pointerX = clamp((event.clientX - rect.left) / rect.width - .5, -.5, .5);
    pointerY = clamp((event.clientY - rect.top) / rect.height - .5, -.5, .5);
    schedule();
  }, { passive: true });
  stage.addEventListener('pointerleave', () => {
    pointerX = 0;
    pointerY = 0;
    schedule();
  });
  pause.addEventListener('click', () => {
    const paused = scene.toggleAttribute('data-paused');
    pause.setAttribute('aria-label', paused ? 'Возобновить левитацию' : 'Приостановить левитацию');
    pause.querySelector('[data-pause-icon]').hidden = paused;
    pause.querySelector('[data-play-icon]').hidden = !paused;
    schedule();
  });
  function syncMotion() {
    scene.toggleAttribute('data-motion', !reducedMotion.matches);
    pause.hidden = reducedMotion.matches;
    progress = undefined;
    schedule();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      scene.toggleAttribute('data-in-view', entry.isIntersecting);
    }).observe(stage);
  } else {
    scene.dataset.inView = '';
  }
  reducedMotion.addEventListener('change', syncMotion);
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  syncMotion();
}

if (gallery && lightbox && typeof lightbox.showModal === 'function') {
  const works = [...gallery.querySelectorAll('.look')];
  const filters = document.querySelector('.filters');
  const title = lightbox.querySelector('#modal-title');
  const image = lightbox.querySelector('.modal-image');
  const modalCount = lightbox.querySelector('[data-modal-count]');
  const canTraceArc = CSS.supports('transform', 'translateX(calc(sin(1deg) * 1px))');
  const openOrCenter = orbit && canTraceArc && installOrbit(orbit, works);
  let visible = works;
  let current = 0;
  let opener;

  function showWork(index) {
    current = wrapIndex(index, visible.length);
    const work = visible[current];
    const photo = work.querySelector('img');
    title.textContent = work.querySelector('strong').textContent;
    image.alt = photo.alt;
    image.src = photo.getAttribute('src');
    modalCount.textContent = (current + 1) + ' / ' + visible.length;
  }

  works.forEach((work, index) => {
    const link = work.querySelector('[data-look]');
    link.addEventListener('click', event => {
      event.preventDefault();
      if (openOrCenter && !openOrCenter(index)) return;
      opener = link;
      showWork(visible.indexOf(work));
      lightbox.showModal();
    });
  });

  if (filters) {
    const buttons = [...filters.querySelectorAll('button')];
    filters.hidden = false;
    buttons.forEach(button => button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      works.forEach(work => { work.hidden = filter !== 'Все' && work.dataset.type !== filter; });
      visible = works.filter(work => !work.hidden);
    }));
  }

  lightbox.querySelector('[data-close]').addEventListener('click', () => lightbox.close());
  lightbox.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => showWork(current + Number(button.dataset.step)));
  });
  lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showWork(current - 1);
    if (event.key === 'ArrowRight') showWork(current + 1);
  });
  lightbox.addEventListener('close', () => opener?.focus({ preventScroll: true }));
}

document.querySelectorAll('[data-service-arc]').forEach(arc => {
  const track = arc.querySelector('[role="tablist"]');
  const tabs = [...arc.querySelectorAll('[data-service-tab]')];
  const panels = [...arc.querySelectorAll('[data-service-panel]')];
  const length = tabs.length;
  const mobile = matchMedia('(max-width: 760px)');
  const number = arc.querySelector('[data-service-count]');
  let active;
  let position = 0;
  let target = 0;
  let animation = 0;
  let gesture;
  let suppressClickUntil = 0;

  // Move continuously around a ring. The wrap happens beyond the fully
  // transparent edge, so a label never visibly jumps between ends.
  function draw(value) {
    position = value;
    tabs.forEach((tab, index) => {
      const offset = wrapIndex(index - value + length / 2, length) - length / 2;
      const fadeFrom = 1.04;
      const fadeTo = Math.min(2.22, length / 2 - .16);
      const t = clamp((Math.abs(offset) - fadeFrom) / (fadeTo - fadeFrom), 0, 1);
      const alpha = (1 + Math.cos(t * Math.PI)) / 2;
      tab.style.setProperty('--slot', offset);
      tab.style.setProperty('--arc-alpha', alpha);
      tab.style.pointerEvents = alpha < .13 ? 'none' : '';
    });
  }
  function settle(next) {
    cancelAnimationFrame(animation);
    target = next;
    if (reducedMotion.matches || Math.abs(target - position) < .001) { draw(target); return; }
    const from = position;
    const began = performance.now();
    const duration = Math.min(540, 360 + Math.abs(target - from) * 55);
    const tick = time => {
      const progress = clamp((time - began) / duration, 0, 1);
      draw(from + (next - from) * (1 - (1 - progress) ** 3));
      if (progress < 1) animation = requestAnimationFrame(tick);
    };
    animation = requestAnimationFrame(tick);
  }
  function choose(index, moveFocus = false, direction = 0) {
    const next = wrapIndex(index, length);
    const initial = active === undefined;
    const delta = initial ? 0 : direction ||
      (wrapIndex(next - wrapIndex(target, length) + length / 2, length) - length / 2);
    tabs.forEach((tab, i) => {
      const selected = i === next;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
      panels[i].inert = !selected;
    });
    active = next;
    number.textContent = `${String(active + 1).padStart(2, '0')} / ${String(length).padStart(2, '0')}`;
    if (initial) { target = next; draw(next); }
    else settle(target + delta);
    if (moveFocus) tabs[active].focus({ preventScroll: true });
  }

  function openFromHash() {
    const index = tabs.findIndex(tab => '#service-' + tab.dataset.serviceTab === location.hash);
    if (index < 0) return false;
    choose(index);
    arc.scrollIntoView({ block: 'start', behavior: 'instant' });
    return true;
  }

  function syncOrientation() {
    track.setAttribute('aria-orientation', mobile.matches ? 'horizontal' : 'vertical');
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => { if (performance.now() > suppressClickUntil) choose(index, true); });
    tab.addEventListener('keydown', event => {
      const back = mobile.matches ? 'ArrowLeft' : 'ArrowUp';
      const forward = mobile.matches ? 'ArrowRight' : 'ArrowDown';
      const action = { [back]: active - 1, [forward]: active + 1, Home: 0, End: length - 1 };
      if (!Object.hasOwn(action, event.key)) return;
      event.preventDefault();
      choose(action[event.key], true, event.key === back ? -1 : event.key === forward ? 1 : 0);
    });
  });
  arc.querySelectorAll('[data-service-step]').forEach(button => {
    button.addEventListener('click', () => { const step = Number(button.dataset.serviceStep); choose(active + step, false, step); });
  });
  track.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || (!mobile.matches && event.pointerType === 'touch')) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, amount: 0, moving: false, start: position };
  });
  track.addEventListener('pointermove', event => {
    if (event.pointerId !== gesture?.id) return;
    const x = event.clientX - gesture.x;
    const y = event.clientY - gesture.y;
    const distance = mobile.matches ? x : y;
    if (!gesture.moving && mobile.matches && Math.abs(y) > 8 && Math.abs(y) > Math.abs(x)) { gesture = undefined; return; }
    if (Math.abs(distance) < 8 && !gesture.moving) return;
    if (!gesture.moving) {
      gesture.moving = true;
      cancelAnimationFrame(animation);
      gesture.start = position;
      track.setPointerCapture(event.pointerId);
      track.dataset.dragging = '';
    }
    gesture.amount = distance;
    if (!reducedMotion.matches) {
      draw(gesture.start - clamp(distance / (mobile.matches ? 145 : 96), -1.35, 1.35));
    }
  });
  function endDrag(event, cancelled = false) {
    if (event.pointerId !== gesture?.id) return;
    const { moving, amount } = gesture;
    gesture = undefined;
    if (!moving) return;
    delete track.dataset.dragging;
    if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId);
    suppressClickUntil = performance.now() + 260;
    if (!cancelled && Math.abs(amount) > 34) { const step = amount < 0 ? 1 : -1; choose(active + step, false, step); }
    else settle(target);
  }
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', event => endDrag(event, true));
  track.addEventListener('lostpointercapture', event => { if (event.target === track) endDrag(event, true); });
  track.addEventListener('pointerleave', event => {
    if (gesture && !gesture.moving && event.pointerId === gesture.id) gesture = undefined;
  });
  arc.hidden = false;
  arc.parentElement.querySelector('[data-service-fallback]').hidden = true;
  if (!openFromHash()) choose(0);
  mobile.addEventListener('change', syncOrientation);
  addEventListener('hashchange', openFromHash);
  syncOrientation();
});

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('rise-in');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.18 });
  document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element));
}
