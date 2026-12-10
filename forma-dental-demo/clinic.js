(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const node = (tag, className = "", copy = "") => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (copy) element.textContent = copy;
    return element;
  };
  const icon = (id) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS(svg.namespaceURI, "use");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", "#" + id);
    svg.append(use);
    return svg;
  };

  function heading(id, value) {
    const name = $(id);
    const words = value.replace(/\.$/, "");
    name.replaceChildren(document.createTextNode(words), node("span", "", "."));
  }
  function showText(id, value) {
    const element = $(id);
    element.textContent = value;
    element.hidden = !value;
  }

  function documentCard(item) {
    const article = node("article", "document-card");
    const cover = node("div", "document-cover");
    const sheet = node("div", "document-sheet");
    sheet.append(icon("file"), node("span", "", item.media ? "Файл доступен" : "Документ ещё не добавлен"));
    cover.append(sheet);
    const body = node("div", "document-meta");
    body.append(node("h3", "", item.title));
    if (item.description) body.append(node("p", "", item.description));
    if (item.media) {
      const link = node("a", "button button-line", "Открыть файл");
      link.href = window.formaApiBase + "/media/" + item.media;
      link.target = "_blank";
      link.rel = "noopener";
      link.setAttribute("aria-label", "Открыть файл: " + item.title);
      body.append(link);
    }
    article.append(cover, body);
    return article;
  }

  function teamCard(item) {
    const article = node("article", "team-card");
    const cover = node("div", "team-portrait");
    const fullName = [item.firstName, item.lastName].filter(Boolean).join(" ");
    if (item.media) {
      const image = node("img");
      image.src = window.formaApiBase + "/media/" + item.media;
      image.loading = "lazy";
      image.decoding = "async";
      image.alt = "";
      cover.append(image);
    } else {
      cover.append(icon("person"));
    }
    const details = node("div", "team-meta");
    details.append(node("h3", "", fullName || "Имя Фамилия"), node("p", "team-role", item.role || "Должность"));
    if (item.description) details.append(node("p", "team-description", item.description));
    article.append(cover, details);
    return article;
  }

  function configureLocation(clinic, site) {
    heading("#location-title", clinic.locationTitle);
    showText("#location-address", site.address || "Здесь будет адрес клиники");
    showText("#location-hours", site.hours);
    showText("#location-phone", site.phone);
    showText("#location-directions", clinic.directions);
    const phone = $("#location-phone");
    if (site.phone) phone.href = "tel:" + site.phone.replace(/[^\d+]/g, "");
    const link = $("#location-link");
    const markerExists = Number.isFinite(clinic.latitude) && Number.isFinite(clinic.longitude);
    const mapButton = $("#map-load");
    const mapStage = $("#map-stage");
    const openMap = mapStage.querySelector(".map-frame");
    const defaultMapLink = markerExists ? `https://www.openstreetmap.org/?mlat=${clinic.latitude}&mlon=${clinic.longitude}#map=17/${clinic.latitude}/${clinic.longitude}` : "";
    link.hidden = !clinic.mapUrl && !defaultMapLink;
    if (!link.hidden) link.href = clinic.mapUrl || defaultMapLink;
    else link.removeAttribute("href");
    const coordinates = `${clinic.latitude},${clinic.longitude}`;
    const mountMap = () => {
      const { latitude, longitude } = clinic;
      const lngRange = Math.min(.032, .0045 / Math.cos(latitude * Math.PI / 180));
      const points = [Math.max(-180, longitude - lngRange), Math.max(-85, latitude - .004), Math.min(180, longitude + lngRange), Math.min(85, latitude + .004)];
      const query = new URLSearchParams({ bbox: points.join(","), layer: "mapnik", marker: latitude + "," + longitude });
      const map = node("iframe", "map-frame");
      map.title = "Клиника на карте OpenStreetMap";
      map.dataset.coordinates = coordinates;
      map.src = "https://www.openstreetmap.org/export/embed.html?" + query;
      map.referrerPolicy = "no-referrer";
      mapStage.querySelector(".map-frame")?.remove();
      mapStage.append(map);
      mapButton.hidden = true;
      $("#map-caption").hidden = true;
    };
    mapButton.onclick = markerExists ? mountMap : null;
    if (openMap && markerExists) {
      if (openMap.dataset.coordinates !== coordinates) mountMap();
      return;
    }
    openMap?.remove();
    mapButton.hidden = !markerExists;
    showText("#map-caption", markerExists ? "Карта откроется по нажатию" : "Схема-заглушка");
  }

  function fillCards(grid, items, render, iconName, emptyText) {
    if (items.length) grid.replaceChildren(...items.map(render));
    else {
      const empty = node("p", "clinic-empty", emptyText);
      empty.prepend(icon(iconName));
      grid.replaceChildren(empty);
    }
  }

  const documentGrid = $("#documents-grid");
  const teamGrid = $("#team-grid");
  fillCards(documentGrid, ["Медицинская лицензия", "Реквизиты клиники", "Сертификаты и дипломы"].map((title) => ({ title })), documentCard, "file", "");
  fillCards(teamGrid, [{}, {}, {}], teamCard, "person", "");
  document.addEventListener("forma:clinic", ({ detail }) => {
    const { clinic, site } = detail;
    if (!clinic) return;
    heading("#documents-title", clinic.documentsTitle);
    showText("#documents-intro", clinic.documentsIntro);
    fillCards(documentGrid, clinic.documents, documentCard, "file", "Документы ещё не добавлены.");
    heading("#team-title", clinic.teamTitle);
    showText("#team-intro", clinic.teamIntro);
    fillCards(teamGrid, clinic.team, teamCard, "person", "Карточки специалистов ещё не добавлены.");
    configureLocation(clinic, site);
  });
})();
