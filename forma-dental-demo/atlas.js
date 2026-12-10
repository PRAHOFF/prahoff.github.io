(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const desktop = matchMedia("(min-width: 801px)");
  const menu = $("#menu-toggle");
  const navigation = $("#site-nav");
  function setMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    navigation.classList.toggle("is-open", open);
    navigation.hidden = !desktop.matches && !open;
  }
  menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
  navigation.addEventListener("click", (event) => { if (event.target.closest("a")) setMenu(false); });
  desktop.addEventListener("change", () => setMenu(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      menu.focus();
    }
  });
  setMenu(false);

  const booking = $("#booking");
  const form = $("#booking-form");
  const status = $("#booking-status");
  const serviceField = $("#appointment-service");
  const name = $("#patient-name");
  const phone = $("#patient-phone");
  const consent = $("#booking-consent");
  const submit = form.querySelector('button[type="submit"]');
  let bookingReady = false;
  let lastPayload = "";
  let requestId = "";
  const apiBase = window.formaApiBase;

  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-book]");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if ([...serviceField.options].some((option) => option.value === link.dataset.book)) serviceField.value = link.dataset.book;
    if (location.hash !== "#booking") history.pushState(null, "", "#booking");
    booking.scrollIntoView({ behavior: motion.matches ? "instant" : "smooth" });
    name.focus({ preventScroll: true });
  });

  function fieldError(field, errorId, message) {
    $("#" + errorId).textContent = message;
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }

  function validate() {
    const fields = [
      [name, "name-error", /\p{L}/u.test(name.value.trim()) ? "" : "Укажите имя."],
      [phone, "phone-error", /^\+?[\d\s()-]+$/.test(phone.value.trim()) && /^[78]000\d{7}$/.test(phone.value.replace(/\D/g, "")) ? "" : "Используйте тестовый номер +7 000 000-00-01."],
      [consent, "consent-error", consent.checked ? "" : "Подтвердите, что используете вымышленные данные."],
    ];
    for (const [field, errorId, message] of fields) fieldError(field, errorId, message);
    return fields.find(([, , message]) => message)?.[0];
  }
  form.addEventListener("input", () => {
    if (form.querySelector('[aria-invalid="true"]')) validate();
    if (!submit.disabled) status.textContent = "";
  });
  $("#demo-fill").addEventListener("click", () => {
    name.value = "Анна";
    phone.value = "+7 000 000-00-01";
    consent.checked = true;
    status.textContent = "";
    validate();
    submit.focus();
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    status.textContent = "";
    const invalid = validate();
    if (invalid) { invalid.focus(); return; }
    if (!bookingReady) { status.textContent = "Подключаем учебные заявки. Если сообщение не исчезнет, обновите страницу."; return; }
    const data = () => ({ name: name.value.trim(), phone: phone.value.trim(), serviceId: serviceField.value, consent: consent.checked });
    const payload = data();
    const signature = JSON.stringify(payload);
    if (signature !== lastPayload) {
      lastPayload = signature;
      requestId = crypto.randomUUID();
    }
    submit.disabled = true;
    status.textContent = "Отправляем учебную заявку…";
    try {
      const response = await fetch(apiBase + "/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, id: requestId }),
        credentials: "omit",
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        status.textContent = result.message || "Заявка не дошла. Нажмите «Отправить» ещё раз.";
        return;
      }
      if (JSON.stringify(data()) === signature) form.reset();
      lastPayload = "";
      status.textContent = "Учебная заявка отправлена. Откройте раздел «Заявки» в админке.";
      window.formaLive.notify("applications");
    } catch {
      status.textContent = "Ответ сервера не получен. Нажмите «Отправить» ещё раз.";
    } finally {
      submit.disabled = false;
    }
  });

  const selector = $(".specimen-selector");
  const panel = $("#specimen-view");
  const controls = $(".specimen-controls");
  const image = $("#specimen-image");
  const art = image.parentElement;
  const serviceLinks = [...document.querySelectorAll('a[href="#services"]')];
  const money = new Intl.NumberFormat("ru-RU");
  const rendered = new Map();
  let services = [];
  let active = -1;
  let imageRequest = 0;
  let departing;
  let animation;
  let touchStart;

  function create(tag, value) {
    const el = document.createElement(tag);
    if (value !== undefined) el.textContent = value;
    return el;
  }

  async function show(index, direction = index < active ? -1 : 1) {
    const current = services[index];
    if (!current || index === active) return;
    const initial = active === -1;
    const request = ++imageRequest;
    active = index;
    [...selector.children].forEach((item, position) => item.setAttribute("aria-pressed", String(position === index)));
    $("#specimen-title").textContent = current.title;
    $("#specimen-copy").textContent = current.description;
    $("#specimen-price").textContent = current.price === null ? "По запросу" : "от " + money.format(current.price) + " ₽";
    $("#specimen-price-for").textContent = current.priceFor;
    $("#specimen-book").dataset.book = current.id;
    $("#specimen-index").textContent = String(index + 1).padStart(2, "0");
    panel.dataset.specimenKey = current.illustration;
    const path = "assets/atlas/" + current.illustration + ".webp";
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
    if (focus) selector.children[index].focus();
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
    selector.children[destination].focus();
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

  function textWithLines(heading, value) {
    const parts = value.split("\n");
    heading.replaceChildren(document.createTextNode(parts.shift()));
    if (parts.length) heading.append(create("br"), create("em", parts.join(" ")));
  }

  function changed(section, value) {
    const signature = JSON.stringify(value);
    if (rendered.get(section) === signature) return false;
    rendered.set(section, signature);
    return true;
  }

  function configure({ site, services: list, steps, faq, clinic }) {
    document.title = site.name + " — демо сайта стоматологии";
    document.querySelectorAll("[data-copy]").forEach((node) => {
      node.textContent = site[node.dataset.copy];
      if (node.id === "prices-note") node.hidden = !node.textContent;
    });
    $(".wordmark span").textContent = site.name.toLocaleLowerCase("ru-RU");
    $(".wordmark").setAttribute("aria-label", site.name + ", на главную");
    $(".aura-heading > p").textContent = site.heroLabel;
    const title = $("#hero-title");
    title.firstChild.textContent = site.heroTitle;
    title.classList.toggle("long-title", site.heroTitle.length > 6);
    title.style.setProperty("--title-length", site.heroTitle.length);
    $(".header-book").textContent = site.bookingButton;
    $("#specimen-book").textContent = site.bookingButton;
    textWithLines($("#visit-title"), site.visitTitle);
    textWithLines($("#booking-title"), site.bookingTitle);
    $("#booking-help").textContent = site.bookingDescription;
    $("#footer-clinic").textContent = site.footerText + " «" + site.name + "»";
    [[$("#footer-phone"), site.phone], [$("#footer-address"), site.address], [$("#footer-hours"), site.hours]].forEach(([node, value]) => {
      node.hidden = !value;
      node.textContent = value;
    });
    if (site.phone) $("#footer-phone").href = "tel:" + site.phone.replace(/[^\d+]/g, "");
    if (changed("clinic", [clinic, site.phone, site.address, site.hours])) {
      document.dispatchEvent(new CustomEvent("forma:clinic", { detail: { clinic, site } }));
    }
    const policy = $("#booking-policy");
    policy.hidden = !site.privacyUrl;
    if (site.privacyUrl) policy.href = site.privacyUrl;
    const brand = $(".footer-brand");
    brand.firstChild.textContent = site.name.toLocaleLowerCase("ru-RU");

    if (changed("steps", steps)) {
      $(".visit-steps").replaceChildren(...steps.map((step, index) => {
        const item = create("li");
        item.dataset.step = "";
        const number = create("span", String(index + 1).padStart(2, "0"));
        number.setAttribute("aria-hidden", "true");
        const copy = create("div");
        copy.append(create("h3", step.title), create("p", step.description));
        item.append(number, copy);
        return item;
      }));
      document.dispatchEvent(new Event("forma:steps"));
    }
    $("#visit").hidden = !steps.length;
    if (changed("faq", faq)) {
      const faqList = $(".faq");
      const openQuestions = new Set([...faqList.querySelectorAll("details[open] summary")].map((item) => item.textContent));
      faqList.replaceChildren(...faq.map(({ question, answer }) => {
        const item = create("details");
        item.open = openQuestions.has(question);
        const heading = create("summary", question);
        const symbol = $("#plus").ownerSVGElement;
        const svg = document.createElementNS(symbol.namespaceURI, "svg");
        const use = document.createElementNS(symbol.namespaceURI, "use");
        svg.setAttribute("class", "icon");
        svg.setAttribute("aria-hidden", "true");
        use.setAttribute("href", "#plus");
        svg.append(use);
        heading.append(svg);
        item.append(heading, create("p", answer));
        return item;
      }));
    }
    $("#questions").hidden = !faq.length;

    document.querySelectorAll('a[href="#visit"]').forEach((link) => { link.hidden = !steps.length; });
    document.querySelectorAll('a[href="#questions"]').forEach((link) => { link.hidden = !faq.length; });
    if (!changed("services", [list, site.consultationLabel])) return;

    const displayedService = services[active]?.id;
    const selectedService = serviceField.value;
    const focusedService = selector.contains(document.activeElement) ? document.activeElement.dataset.specimen : null;
    services = list;
    $("#services").hidden = !services.length;
    serviceLinks.forEach((link) => { link.href = services.length ? "#services" : "#booking"; });
    const firstOption = new Option(site.consultationLabel, "consultation");
    serviceField.replaceChildren(firstOption, ...services.map((item) => new Option(item.title, item.id)));
    if (services.some((item) => item.id === selectedService)) serviceField.value = selectedService;
    selector.replaceChildren(...services.map((item, index) => {
      const button = create("button");
      button.type = "button";
      button.className = "specimen-row";
      button.dataset.specimen = item.id;
      button.dataset.position = index;
      const marker = create("i");
      marker.setAttribute("aria-hidden", "true");
      button.append(create("strong", item.title), marker);
      button.addEventListener("click", () => show(index));
      return button;
    }));
    $("#specimen-total").textContent = String(services.length).padStart(2, "0");
    controls.hidden = services.length < 2;
    imageRequest++;
    active = -1;
    show(Math.max(0, services.findIndex((item) => item.id === displayedService)));
    if (focusedService) [...selector.children].find((item) => item.dataset.specimen === focusedService)?.focus({ preventScroll: true });
  }

  configure(window.formaDemoContent);
  window.formaLive.watch("/api/live/content", {
    topic: "content",
    onChange(content) {
      configure(content);
      if (!bookingReady) {
        bookingReady = true;
        submit.disabled = false;
        status.textContent = "";
      }
    },
    onUnavailable() {
      if (!bookingReady) status.textContent = "Подключаем учебные заявки…";
    },
  });
})();
