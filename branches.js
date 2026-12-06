import { branches, evidenceTypes, filterBranches, themes } from "./branches-data.js";

const get = (id) => document.getElementById(id);
const search = get("branch-search");
const theme = get("branch-theme");
const evidence = get("branch-evidence");
const title = get("branch-detail-title");

for (const [id, label] of Object.entries(themes)) theme.add(new Option(label, id));
for (const [id, label] of Object.entries(evidenceTypes)) evidence.add(new Option(label, id));

let selection;

function currentUrl(id) {
  const url = new URL(location.href);
  const values = { branch: id, q: search.value.trim(), theme: theme.value, evidence: evidence.value };
  for (const [key, value] of Object.entries(values)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  return url;
}

function branchLink(branch, { card = false, clearFilters = false } = {}) {
  const link = document.createElement("a");
  const url = clearFilters ? new URL(location.pathname, location.origin) : currentUrl(branch.id);
  url.searchParams.set("branch", branch.id);
  url.hash = "branch-detail";
  link.href = url.pathname + url.search + url.hash;
  link.dataset.branchId = branch.id;
  if (card) {
    const heading = document.createElement("strong");
    heading.textContent = branch.title;
    const summary = document.createElement("small");
    summary.textContent = branch.summary;
    link.append(heading, summary);
    if (branch.id === selection) link.setAttribute("aria-current", "true");
  } else {
    link.textContent = branch.title;
  }
  return link;
}

function updateLink(id, [label, href]) {
  const link = get(id);
  link.textContent = label;
  link.href = href;
}

function renderDetail(branch) {
  get("branch-detail").hidden = !branch;
  get("branch-jump").hidden = !branch;
  if (!branch) return;
  title.textContent = branch.title;
  get("branch-detail-theme").textContent = themes[branch.theme];
  get("branch-detail-study").textContent = branch.study;
  get("branch-detail-activity").textContent = branch.activity;
  get("branch-detail-limit").textContent = branch.limit;
  get("branch-detail-evidence").replaceChildren(...branch.evidence.map((type) => {
    const item = document.createElement("li");
    item.textContent = evidenceTypes[type];
    return item;
  }));
  updateLink("branch-explore", branch.explore);
  updateLink("branch-reading", branch.reading);
  get("branch-map").href = branch.map;
  const mapContext = get("pageMapContext");
  if (mapContext) mapContext.href = branch.map;
  get("branch-related").replaceChildren(...branch.related.map((id) =>
    branchLink(branches.find((item) => item.id === id), { clearFilters: true })));
}

function render() {
  const results = filterBranches({ query: search.value, theme: theme.value, evidence: evidence.value });
  const active = results.find((branch) => branch.id === selection) ?? results[0];
  selection = active?.id;
  const count = results.length;
  get("branch-count").textContent = count
    ? `${count} ${count === 1 ? "branch" : "branches"} shown`
    : "No branches match. Try another search or clear the filters.";
  get("branch-list").replaceChildren(...results.map((branch) => {
    const item = document.createElement("li");
    item.append(branchLink(branch, { card: true }));
    return item;
  }));
  renderDetail(active);
}

function readLocation() {
  const params = new URLSearchParams(location.search);
  search.value = params.get("q") ?? "";
  theme.value = Object.hasOwn(themes, params.get("theme")) ? params.get("theme") : "";
  evidence.value = Object.hasOwn(evidenceTypes, params.get("evidence")) ? params.get("evidence") : "";
  selection = params.get("branch");
  render();
}

function changeFilters() {
  render();
  const url = currentUrl(selection);
  if (!selection) url.hash = "";
  history.replaceState(null, "", url);
}

search.addEventListener("input", changeFilters);
theme.addEventListener("change", changeFilters);
evidence.addEventListener("change", changeFilters);
get("branch-clear").addEventListener("click", () => {
  search.value = "";
  theme.value = "";
  evidence.value = "";
  changeFilters();
  search.focus();
});
get("branch-jump").addEventListener("click", (event) => {
  event.preventDefault();
  title.focus();
});
get("branch-browser").addEventListener("click", (event) => {
  const link = event.target.closest("a[data-branch-id]");
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (location.href !== link.href) history.pushState(null, "", link.href);
  readLocation();
  title.focus();
});
window.addEventListener("popstate", readLocation);

readLocation();
get("branch-browser").hidden = false;
if (location.hash === "#branch-detail" && selection) title.scrollIntoView();
