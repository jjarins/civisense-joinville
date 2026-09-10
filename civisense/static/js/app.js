(() => {
  const root = document.querySelector("[data-dashboard]");
  if (!root) return;

  const API = window.CiviSenseAPI;
  const filterForm = document.querySelector("#filter-form");
  const list = document.querySelector("#occurrence-list");
  const resultCount = document.querySelector("#result-count");
  const exportLink = document.querySelector("#export-link");
  const detailDialog = document.querySelector("#detail-dialog");
  const detailContent = document.querySelector("#detail-content");
  let occurrences = [];
  let requestController = null;
  let debounceId = null;

  const map = window.L?.map("occurrence-map", { scrollWheelZoom: false }).setView([-26.3044, -48.8464], 12);
  if (map) window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  }).addTo(map);
  const markerLayer = map ? window.L.layerGroup().addTo(map) : null;
  if (!map) document.querySelector("#occurrence-map").textContent = "Mapa indisponível. Consulte as ocorrências na lista abaixo.";

  const createDialog = document.querySelector("#create-dialog");
  const createForm = document.querySelector("#create-form");
  const createError = document.querySelector("#create-error");
  let pickerMap = null;
  let pickerMarker = null;

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function filtersAsParams() {
    const params = new URLSearchParams();
    new FormData(filterForm).forEach((value, key) => {
      const normalized = String(value).trim();
      if (normalized && normalized !== "all") params.set(key, normalized);
    });
    return params;
  }

  function updateExportLink() {
    const params = filtersAsParams();
    exportLink.href = `/export/occurrences.html${params.size ? `?${params}` : ""}`;
  }

  async function loadOccurrences() {
    requestController?.abort();
    requestController = new AbortController();
    const controller = requestController;
    list.setAttribute("aria-busy", "true");
    list.replaceChildren(createElement("p", "loading-state", "Atualizando ocorrências…"));
    const params = filtersAsParams();
    updateExportLink();
    try {
      const data = await API.request(`/api/occurrences${params.size ? `?${params}` : ""}`, {
        signal: controller.signal,
      });
      occurrences = data.occurrences;
      renderSummary(data.summary);
      renderRankings(data.summary);
      renderMap(occurrences);
      renderList(occurrences);
      resultCount.textContent = `${occurrences.length} ocorrência${occurrences.length === 1 ? "" : "s"}`;
    } catch (error) {
      if (error.name === "AbortError") return;
      markerLayer?.clearLayers();
      document.querySelectorAll("[data-summary]").forEach((element) => { element.textContent = "—"; });
      document.querySelector("#neighborhood-ranking").replaceChildren();
      document.querySelector("#category-ranking").replaceChildren();
      list.replaceChildren(createElement("p", "empty-state", error.message));
      resultCount.textContent = "Falha ao consultar";
    } finally {
      if (controller === requestController) {
        list.setAttribute("aria-busy", "false");
        document.querySelector("#summary-grid")?.setAttribute("aria-busy", "false");
      }
    }
  }

  function renderSummary(summary) {
    document.querySelectorAll("[data-summary]").forEach((element) => {
      element.textContent = String(summary[element.dataset.summary] ?? 0);
    });
    document.querySelector("#summary-grid")?.setAttribute("aria-busy", "false");
  }

  function renderRankings(summary) {
    const neighborhoods = document.querySelector("#neighborhood-ranking");
    neighborhoods.replaceChildren();
    summary.neighborhoods.forEach((item) => {
      const row = createElement("li");
      row.append(createElement("span", "", item.label), createElement("strong", "", String(item.count)));
      neighborhoods.append(row);
    });
    if (!summary.neighborhoods.length) neighborhoods.append(createElement("li", "", "Sem resultados"));

    const categories = document.querySelector("#category-ranking");
    categories.replaceChildren();
    const maximum = Math.max(1, ...summary.categories.map((item) => item.count));
    summary.categories.slice(0, 6).forEach((item) => {
      const wrapper = createElement("div", "category-bar");
      const heading = createElement("div", "category-bar-header");
      heading.append(createElement("span", "", item.label), createElement("strong", "", String(item.count)));
      const track = createElement("div", "category-bar-track");
      const fill = createElement("div", "category-bar-fill");
      fill.style.width = `${Math.max(8, (item.count / maximum) * 100)}%`;
      track.append(fill);
      wrapper.append(heading, track);
      categories.append(wrapper);
    });
  }

  function renderMap(items) {
    if (!map) return;
    markerLayer.clearLayers();
    const bounds = [];
    items.forEach((item) => {
      const marker = window.L.circleMarker([item.latitude, item.longitude], {
        radius: 9,
        color: "#ffffff",
        weight: 2,
        fillColor: item.category_color,
        fillOpacity: 0.94,
      });
      marker.bindTooltip(createElement("span", "", `${item.title} — ${item.neighborhood}`));
      marker.on("click", () => openDetail(item.id));
      marker.addTo(markerLayer);
      bounds.push([item.latitude, item.longitude]);
    });
    if (bounds.length > 1) map.fitBounds(bounds, { padding: [28, 28], maxZoom: 14 });
    if (bounds.length === 1) map.setView(bounds[0], 15);
  }

  function renderList(items) {
    list.replaceChildren();
    if (!items.length) {
      list.append(createElement("p", "empty-state", "Nenhuma ocorrência corresponde aos filtros."));
      return;
    }
    items.forEach((item) => {
      const button = createElement("button", "occurrence-item");
      button.type = "button";
      button.addEventListener("click", () => openDetail(item.id));

      const mark = createElement("span", "category-mark", item.category_name.slice(0, 2).toUpperCase());
      mark.style.backgroundColor = item.category_color;
      mark.setAttribute("aria-hidden", "true");

      const main = createElement("span", "occurrence-main");
      main.append(
        createElement("span", "eyebrow", item.category_name),
        createElement("span", "occurrence-title", item.title),
        createElement("span", "occurrence-description", item.description),
      );

      const meta = createElement("span", "occurrence-meta");
      meta.append(
        createElement("span", "", `${item.neighborhood} · ${item.address}`),
        createElement("span", "", `Observada em ${API.formatDate(item.happened_at)}`),
      );

      const action = createElement("span", "occurrence-action");
      action.append(
        createElement("span", `badge badge-${item.status}`, API.statusLabel(item.status)),
        createElement("span", `badge badge-${item.severity}`, API.severityLabel(item.severity)),
        createElement("strong", "", "Ver histórico →"),
      );
      button.append(mark, main, meta, action);
      list.append(button);
    });
  }

  async function openDetail(id) {
    detailContent.replaceChildren(createElement("p", "loading-state", "Carregando detalhes…"));
    detailDialog.showModal();
    try {
      const item = await API.request(`/api/occurrences/${encodeURIComponent(id)}`);
      const badges = createElement("div", "hero-actions");
      badges.append(
        createElement("span", `badge badge-${item.status}`, API.statusLabel(item.status)),
        createElement("span", `badge badge-${item.severity}`, API.severityLabel(item.severity)),
        createElement("span", "badge", item.category_name),
      );
      const title = createElement("h3", "detail-title", item.title);
      const description = createElement("p", "detail-description", item.description);
      const details = createElement("dl", "detail-grid");
      [
        ["Local", `${item.neighborhood} · ${item.address}`],
        ["Observada em", API.formatDate(item.happened_at)],
        ["Relato", item.reporter_name],
        ["Coordenadas", `${item.latitude.toFixed(5)}, ${item.longitude.toFixed(5)}`],
      ].forEach(([label, value]) => {
        const block = createElement("div");
        block.append(createElement("dt", "", label), createElement("dd", "", value));
        details.append(block);
      });
      const historyTitle = createElement("h3", "", "Histórico");
      const history = createElement("ol", "history-list");
      item.history.forEach((entry) => {
        const row = createElement("li");
        row.append(
          createElement("strong", "", API.statusLabel(entry.status)),
          createElement("p", "", entry.note),
          createElement("time", "", `${API.formatDate(entry.created_at)} · ${entry.changed_by}`),
        );
        history.append(row);
      });
      detailContent.replaceChildren(badges, title, description, details, historyTitle, history);
    } catch (error) {
      detailContent.replaceChildren(createElement("p", "form-error", error.message));
    }
  }

  function initializePicker() {
    if (!createDialog || pickerMap || !window.L) return;
    pickerMap = window.L.map("picker-map", { scrollWheelZoom: false }).setView([-26.3044, -48.8464], 13);
    window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(pickerMap);
    pickerMap.on("click", (event) => setLocation(event.latlng.lat, event.latlng.lng));
    window.setTimeout(() => pickerMap.invalidateSize(), 80);
  }

  function setLocation(latitude, longitude) {
    createForm.elements.latitude.value = latitude.toFixed(5);
    createForm.elements.longitude.value = longitude.toFixed(5);
    if (pickerMap) {
      if (pickerMarker) pickerMarker.setLatLng([latitude, longitude]);
      else pickerMarker = window.L.marker([latitude, longitude]).addTo(pickerMap);
    }
  }

  function openCreateDialog() {
    createError.hidden = true;
    if (!createForm.elements.happened_at.value) {
      createForm.elements.happened_at.value = API.dateTimeInput(new Date().toISOString());
    }
    createDialog.showModal();
    initializePicker();
    window.requestAnimationFrame(() => pickerMap?.invalidateSize());
  }

  async function submitOccurrence(event) {
    event.preventDefault();
    if (!createForm.reportValidity()) return;
    if (!createForm.elements.latitude.value || !createForm.elements.longitude.value) {
      createError.textContent = "Marque o ponto no mapa ou informe as coordenadas.";
      createError.hidden = false;
      return;
    }
    const submitButton = createForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    createError.hidden = true;
    const payload = Object.fromEntries(new FormData(createForm));
    payload.latitude = Number(payload.latitude);
    payload.longitude = Number(payload.longitude);
    payload.status = "open";
    payload.happened_at += ":00-03:00";
    try {
      const created = await API.request("/api/occurrences", { method: "POST", body: JSON.stringify(payload) });
      createDialog.close();
      createForm.reset();
      pickerMarker?.remove();
      pickerMarker = null;
      API.showToast("Ocorrência registrada e incluída no histórico.");
      await loadOccurrences();
      await openDetail(created.id);
    } catch (error) {
      createError.textContent = Object.values(error.fields ?? {}).join(" ") || error.message;
      const firstField = Object.keys(error.fields ?? {})[0];
      if (firstField && createForm.elements[firstField]) createForm.elements[firstField].focus();
      createError.hidden = false;
    } finally {
      submitButton.disabled = false;
    }
  }

  async function loadWeather() {
    const container = document.querySelector("#weather-content");
    try {
      const weather = await API.request("/api/weather");
      const current = createElement("div", "weather-current");
      current.append(
        createElement("strong", "weather-temperature", `${Math.round(weather.temperature)}°`),
        createElement("strong", "", weather.description),
        createElement("span", "", `Atualizado às ${weather.observed_at.slice(11, 16)}`),
      );
      const metrics = createElement("div", "weather-metrics");
      [
        ["Umidade", `${weather.humidity}%`],
        ["Chuva", `${weather.precipitation} mm`],
        ["Vento", `${weather.wind_speed} km/h`],
      ].forEach(([label, value]) => {
        const metric = createElement("span", "", label);
        metric.prepend(createElement("strong", "", value));
        metrics.append(metric);
      });
      container.replaceChildren(current, metrics);
    } catch (error) {
      container.replaceChildren(createElement("p", "", "Dados climáticos temporariamente indisponíveis."));
    } finally {
      container.setAttribute("aria-busy", "false");
    }
  }

  filterForm.addEventListener("input", (event) => {
    window.clearTimeout(debounceId);
    debounceId = window.setTimeout(loadOccurrences, event.target.type === "search" ? 280 : 0);
  });
  filterForm.addEventListener("reset", () => window.setTimeout(loadOccurrences, 0));
  document.querySelectorAll("[data-open-create]").forEach((button) => button.addEventListener("click", openCreateDialog));
  document.querySelectorAll("[data-close-dialog]").forEach((button) => button.addEventListener("click", () => button.closest("dialog")?.close()));
  createForm?.addEventListener("submit", submitOccurrence);
  document.querySelector("#use-location")?.addEventListener("click", () => {
    if (!navigator.geolocation) {
      createError.textContent = "Geolocalização não disponível neste navegador.";
      createError.hidden = false;
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation(position.coords.latitude, position.coords.longitude);
        pickerMap?.setView([position.coords.latitude, position.coords.longitude], 16);
      },
      () => {
        createError.textContent = "Não foi possível obter sua localização. Marque o ponto no mapa.";
        createError.hidden = false;
      },
      { enableHighAccuracy: true, timeout: 7000 },
    );
  });

  loadOccurrences();
  loadWeather();
})();
