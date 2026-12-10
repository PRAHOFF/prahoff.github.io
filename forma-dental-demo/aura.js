(() => {
  "use strict";

  const hero = document.querySelector("#hero");
  const stage = hero.querySelector(".aura-stage");
  const toolLayer = hero.querySelector(".aura-tools");
  const tools = [...toolLayer.querySelectorAll(".instrument")];
  const heading = hero.querySelector(".aura-heading");
  const meter = hero.querySelector(".aura-progress > span");
  const motionToggle = hero.querySelector(".motion-toggle");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const horizontalSteps = window.matchMedia("(min-width: 621px)");
  const revealed = [...document.querySelectorAll("[data-reveal]")];
  const visit = document.querySelector(".visit-steps");
  const nativeScroll = CSS.supports("animation-timeline: view()") &&
    CSS.supports("animation-range: contain 0% contain 100%") &&
    CSS.supports("view-timeline: --hero-scroll block");
  let steps = [...visit.querySelectorAll("[data-step]")];
  let highlightedStep;
  let visitVisible = false;
  document.addEventListener("forma:steps", () => {
    highlightStep(null);
    steps = [...visit.querySelectorAll("[data-step]")];
    if (visitVisible) schedule();
  });
  const reveals = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("revealed");
      reveals.unobserve(entry.target);
    }
  }, { threshold: .07 });
  const toolVisibility = new IntersectionObserver((entries) => {
    for (const entry of entries) entry.target.classList.toggle("in-view", entry.isIntersecting);
  });
  for (const tool of tools) toolVisibility.observe(tool);
  const visitVisibility = new IntersectionObserver(([entry]) => {
    visitVisible = entry.isIntersecting;
    schedule();
  });
  visitVisibility.observe(visit);

  let frame = 0;
  let slideGeometry;
  let progress = -1;
  let pointerX = 0;
  let pointerY = 0;
  let angleX = 0;
  let angleY = 0;
  let lastFrame;
  let paused = false;

  function easeBetween(value, start = 0, end = 1) {
    const fraction = Math.min(1, Math.max(0, (value - start) / (end - start)));
    return fraction * fraction * (3 - 2 * fraction);
  }

  function measureSlide() {
    return {
      start: hero.getBoundingClientRect().top + scrollY,
      distance: Math.max(1, hero.offsetHeight - stage.offsetHeight),
      ranges: tools.map((tool) => {
        const style = getComputedStyle(tool);
        return ["--start", "--end"].map((name) => parseFloat(style.getPropertyValue(name)) / 100);
      }),
    };
  }

  function positionScene(next) {
    const eased = easeBetween(next);
    heading.style.transform = `translateY(${-7.2 * eased}svh) scale(${1 - .06 * eased})`;
    meter.style.transform = `scaleX(${next})`;
    tools.forEach((tool, index) => {
      const shift = easeBetween(next, ...slideGeometry.ranges[index]).toFixed(4);
      tool.style.transform = `translate(calc(-50% + var(--drift, 0px) * ${shift}), calc(-50% + var(--lift) * ${shift})) rotate(calc(var(--tilt) + var(--turn) * ${shift}))`;
    });
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function update(now) {
    frame = 0;
    if (motion.matches) return;
    const active = visitVisible ? activeVisitStep() : null;
    if (!nativeScroll) {
      slideGeometry ??= measureSlide();
      const next = Math.min(1, Math.max(0, (scrollY - slideGeometry.start) / slideGeometry.distance));
      if (next !== progress) positionScene(next);
      progress = next;
    }
    highlightStep(active);

    const blend = 1 - Math.exp(-Math.min(now - (lastFrame ?? now - 16), 32) / 110);
    const currentX = Math.abs(pointerX - angleX) < .02 ? pointerX : angleX + (pointerX - angleX) * blend;
    const currentY = Math.abs(pointerY - angleY) < .02 ? pointerY : angleY + (pointerY - angleY) * blend;
    if (angleX !== currentX || angleY !== currentY) {
      angleX = currentX;
      angleY = currentY;
      toolLayer.style.transform = angleX || angleY
        ? `perspective(1120px) rotateX(${angleX.toFixed(2)}deg) rotateY(${angleY.toFixed(2)}deg)`
        : "";
    }
    if (angleX !== pointerX || angleY !== pointerY) {
      lastFrame = now;
      schedule();
    } else {
      lastFrame = undefined;
    }
  }

  function highlightStep(active) {
    if (active === highlightedStep) return;
    highlightedStep?.classList.remove("active-step");
    active?.classList.add("active-step");
    highlightedStep = active;
  }

  function activeVisitStep() {
    if (!steps.length) return null;
    if (horizontalSteps.matches) {
      const row = visit.getBoundingClientRect();
      if (row.bottom < 0 || row.top > innerHeight) return null;
      const progress = (innerHeight * .84 - row.top) / (innerHeight * .55);
      const index = Math.max(0, Math.min(steps.length - 1, Math.floor(progress * steps.length)));
      return steps[index];
    }

    let active = null;
    let closest = Infinity;
    const point = innerHeight * .55;
    for (const step of steps) {
      const row = step.getBoundingClientRect();
      if (row.bottom < 0 || row.top > innerHeight) continue;
      const distance = Math.abs(row.top + row.height / 2 - point);
      if (distance < closest) {
        active = step;
        closest = distance;
      }
    }
    return active;
  }

  stage.addEventListener("pointermove", (event) => {
    if (!finePointer.matches || motion.matches || event.pointerType !== "mouse") return;
    const frame = stage.getBoundingClientRect();
    pointerX = 5 * (.5 - (event.clientY - frame.top) / frame.height);
    pointerY = 7 * ((event.clientX - frame.left) / frame.width - .5);
    schedule();
  }, { passive: true });
  stage.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
    schedule();
  }, { passive: true });

  motionToggle.addEventListener("click", () => {
    paused = !paused;
    hero.classList.toggle("aura-paused", paused);
    motionToggle.setAttribute("aria-pressed", String(!paused));
  });

  function syncMotion() {
    document.documentElement.classList.toggle("motion-enabled", !motion.matches);
    motionToggle.hidden = motion.matches;
    reveals.disconnect();
    if (!motion.matches) {
      for (const block of revealed) {
        if (!block.classList.contains("revealed")) reveals.observe(block);
      }
    } else {
      pointerX = pointerY = angleX = angleY = 0;
      toolLayer.style.transform = "";
      highlightStep(null);
      if (!nativeScroll) {
        for (const node of [heading, meter, ...tools]) node.style.transform = "";
      }
    }
    invalidateSlide();
  }

  function invalidateSlide() {
    slideGeometry = undefined;
    progress = -1;
    schedule();
  }

  motion.addEventListener("change", syncMotion);
  window.addEventListener("scroll", () => {
    if (motion.matches) return;
    const slideMoves = !nativeScroll && (!slideGeometry || progress < 1 ||
      scrollY < slideGeometry.start + slideGeometry.distance);
    if (slideMoves || visitVisible) schedule();
  }, { passive: true });
  window.addEventListener("resize", invalidateSlide, { passive: true });
  if (!nativeScroll) {
    const resize = new ResizeObserver(invalidateSlide);
    resize.observe(hero);
    resize.observe(stage);
  }
  syncMotion();
})();
