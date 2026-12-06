(function () {
  "use strict";

  const byId = id => document.getElementById(id);
  const entries = window.GENESIS_DATA?.entries;
  const cards = byId("cards");
  if (!entries || !cards) return;

  const notes = window.GENESIS_NOTES || {};
  const byTrack = new Map(entries.map(entry => [entry.id, entry]));
  const search = byId("search");
  const family = byId("group");
  const sort = byId("catalogSort");
  const slots = [byId("compareA"), byId("compareB")];
  const result = byId("compareResult");
  const status = byId("compareStatus");
  const families = [...new Set(entries.map(entry => entry.group))];
  const searchText = new Map(entries.map(entry => [entry.id, [
    entry.id, entry.name, entry.group, entry.theme, entry.formula, entry.evidence,
    ...entry.tones, notes[entry.id]?.overview, notes[entry.id]?.derivation
  ].join(" ").normalize("NFKC").toLocaleLowerCase()]));

  function element(tag, text, className) {
    const item = document.createElement(tag);
    if (text !== undefined) item.textContent = text;
    if (className) item.className = className;
    return item;
  }

  function link(text, href, className) {
    const item = element("a", text, className);
    item.href = href;
    return item;
  }

  function studioUrl(id) {
    return `/frequency.html?track=${encodeURIComponent(id)}`;
  }

  family.append(...families.map(name => new Option(name, name)));
  for (const slot of slots) {
    slot.append(...entries.map(entry => new Option(entry.name, entry.id)));
  }
  const params = new URLSearchParams(location.search);
  search.value = (params.get("q") || "").slice(0, 120);
  search.maxLength = 120;
  family.value = families.includes(params.get("group")) ? params.get("group") : "";
  sort.value = ["name", "frequency"].includes(params.get("sort")) ? params.get("sort") : "";
  for (const [index, key] of ["a", "b"].entries()) {
    const value = params.get(key);
    if (byTrack.has(value)) slots[index].value = value;
  }

  function saveState() {
    const url = new URL(location.href);
    const fields = { q: search.value.trim(), group: family.value, sort: sort.value, a: slots[0].value, b: slots[1].value };
    for (const [key, value] of Object.entries(fields)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== location.href) history.replaceState(null, "", url);
  }

  function syncButtons() {
    const selected = slots.map(slot => slot.value);
    for (const button of cards.querySelectorAll("button[data-compare]")) {
      const pressed = selected.includes(button.dataset.compare);
      button.setAttribute("aria-pressed", String(pressed));
      button.textContent = pressed ? "Selected" : "Compare";
    }
  }

  function choose(id) {
    const existing = slots.find(slot => slot.value === id);
    if (existing) existing.value = "";
    else {
      const available = slots.find(slot => !slot.value);
      if (!available) {
        status.textContent = "Two references selected. Clear one before choosing another.";
        return;
      }
      available.value = id;
    }
    renderComparison();
  }

  function makeCard(entry) {
    const card = element("article", undefined, "tile catalog-card");
    const actions = element("div", undefined, "actions");
    const pick = element("button", "Compare", "secondary");
    pick.type = "button";
    pick.dataset.compare = entry.id;
    pick.setAttribute("aria-label", `Compare ${entry.name}`);
    pick.addEventListener("click", () => choose(entry.id));
    actions.append(link("Open studio", studioUrl(entry.id), "primary"), pick);
    const tones = entry.tones.length <= 3
      ? `${entry.tones.map(tone => Number(tone.toFixed(6))).join(" · ")} Hz`
      : `${entry.tones.length} tones`;
    card.append(element("small", entry.group), element("h3", entry.name), element("p", tones, "mono"),
      element("p", entry.theme), element("small", entry.evidence), actions,
      link("Related branches", `/map.html?focus=${encodeURIComponent(`frequency:${entry.id}`)}`));
    return card;
  }

  function renderCards() {
    const words = search.value.normalize("NFKC").toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    const matching = entries.filter(entry => (!family.value || entry.group === family.value) &&
      words.every(word => searchText.get(entry.id).includes(word)));
    if (sort.value === "name") matching.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    if (sort.value === "frequency") matching.sort((a, b) => a.tones[0] - b.tones[0]);
    byId("count").textContent = `${matching.length} of ${entries.length} references`;
    cards.replaceChildren(...matching.map(makeCard));
    if (!matching.length) cards.append(element("p", "No references match. Try changing the search or family.", "muted"));
    syncButtons();
    saveState();
  }

  function comparisonRow(label, left, right) {
    const row = element("tr");
    const field = element("th", label);
    field.scope = "row";
    row.append(field, left, right);
    return row;
  }

  function toneCell(entry, index) {
    if (index >= entry.tones.length) return element("td", "—");
    const cell = element("td", `${entry.tones[index]} Hz`);
    cell.append(element("small", `${entry.phases[index]} rad`));
    return cell;
  }

  function comparisonTable(a, b) {
    const table = element("table");
    const head = element("thead");
    const header = element("tr");
    for (const value of ["Component", a.name, b.name]) {
      const item = element("th", value);
      item.scope = "col";
      header.append(item);
    }
    head.append(header);
    const body = element("tbody");
    for (const [label, field] of [["Family", "group"], ["Evidence", "evidence"]]) {
      body.append(comparisonRow(label, element("td", a[field]), element("td", b[field])));
    }
    for (let index = 0; index < Math.max(a.tones.length, b.tones.length); index++) {
      body.append(comparisonRow(`Tone ${index + 1}`, toneCell(a, index), toneCell(b, index)));
    }
    table.append(head, body);
    const viewport = element("div", undefined, "frequency-table-scroll");
    viewport.tabIndex = 0;
    viewport.setAttribute("role", "region");
    viewport.setAttribute("aria-label", "Frequency and phase comparison table");
    viewport.append(table);
    return viewport;
  }

  function renderComparison() {
    const [a, b] = slots.map(slot => byTrack.get(slot.value));
    result.replaceChildren();
    result.hidden = !a || !b || a === b;
    if (result.hidden) {
      if (a && a === b) status.textContent = "Choose two different references.";
      else if (a || b) status.textContent = "One reference selected. Choose another to compare.";
      else status.textContent = "Select two different references to compare.";
    } else {
      status.textContent = `Comparing ${a.name} and ${b.name}.`;
      const delta = Number(Math.abs(a.tones[0] - b.tones[0]).toPrecision(12));
      const tools = element("div", undefined, "actions");
      const share = new URL(location.href);
      share.hash = "comparison";
      share.search = new URLSearchParams({ a: a.id, b: b.id }).toString();
      tools.append(link(`Listen to ${a.name}`, studioUrl(a.id)), link(`Listen to ${b.name}`, studioUrl(b.id)),
        link("Link to this comparison", share.pathname + share.search + share.hash));
      result.className = "catalog-comparison";
      result.append(element("p", `The first listed tones are ${delta} Hz apart. This is a numerical difference between two references.`),
        comparisonTable(a, b), tools);
    }
    syncButtons();
    saveState();
  }

  search.addEventListener("input", renderCards);
  family.addEventListener("change", renderCards);
  sort.addEventListener("change", renderCards);
  for (const slot of slots) slot.addEventListener("change", renderComparison);
  renderCards();
  renderComparison();
})();
