(function () {
  'use strict';

  const data = window.GENESIS_DATA;
  const catalog = window.GENESIS_SYMBOLS;
  const byId = id => document.getElementById(id);
  const status = byId('symbolStatus');
  if (!data || !catalog) {
    status.textContent = 'The symbol catalog could not load. Reload the page to try again.';
    return;
  }

  const symbols = catalog.build(data.entries);
  const glyphs = symbols.filter(symbol => symbol.code);
  const filters = byId('symbolFilters');
  const search = byId('symbolSearch');
  const family = byId('symbolFamily');
  const results = byId('symbolResults');
  const detail = byId('symbolDetail');
  const title = byId('symbolTitle');
  const compare = byId('symbolCompare');
  const pitch = byId('symbolPitch');
  let selected;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function link(href, label) {
    const anchor = element('a', label);
    anchor.href = href;
    return anchor;
  }

  function glyphMark(symbol) {
    const mark = element('bdi', symbol.mark, 'symbol-mark');
    if (symbol.code) mark.lang = 'he';
    mark.setAttribute('aria-hidden', 'true');
    return mark;
  }

  function urlFor(id) {
    const query = new URLSearchParams();
    if (family.value) query.set('type', family.value);
    if (search.value.trim()) query.set('q', search.value.trim());
    if (id) query.set('symbol', id);
    return '/symbols.html' + (query.size ? '?' + query.toString() : '');
  }

  function svgElement(tag, attributes) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    return node;
  }

  function geometricDiagram(kind) {
    const definitions = {
      metatron: ['Metatron K₁₃ complete graph', 'Thirteen vertices and seventy-eight edges. Outer ring radius is twice the inner radius.'],
      vesica: ['Standard vesica piscis', 'The centers of two equal circles are separated by one radius.'],
      flower: ['First expansion of the Flower of Life', 'Six surrounding centers are one radius from the central circle.']
    };
    const [label, caption] = definitions[kind];
    const svg = svgElement('svg', { viewBox: '0 0 220 180', role: 'img', 'aria-label': label });
    const ring = radius => Array.from({ length: 6 }, (_, i) => {
      const angle = i * Math.PI / 3;
      return [110 + radius * Math.cos(angle), 90 + radius * Math.sin(angle)];
    });

    if (kind === 'metatron') {
      const points = [[110, 90], ...ring(37), ...ring(74)];
      const edges = svgElement('g', {});
      points.forEach(([x1, y1], i) => {
        for (const [x2, y2] of points.slice(i + 1)) {
          edges.append(svgElement('line', { x1, y1, x2, y2, stroke: 'var(--mint)', 'stroke-opacity': '.55' }));
        }
      });
      svg.append(edges);
      for (const [cx, cy] of points) svg.append(svgElement('circle', { cx, cy, r: 2.5, fill: 'var(--gold)' }));

      const label = element('label', null, 'symbol-edges');
      const checkbox = element('input');
      checkbox.type = 'checkbox';
      checkbox.checked = true;
      label.append(checkbox, ' Show connecting edges');
      checkbox.addEventListener('change', () => {
        edges.toggleAttribute('hidden', !checkbox.checked);
        svg.setAttribute('aria-label', checkbox.checked ? definitions.metatron[0] : 'Metatron K₁₃ vertex layout');
      });
      return [svg, element('small', caption), label];
    } else {
      const radius = kind === 'flower' ? 39 : 56;
      const centers = kind === 'flower' ? [[110, 90], ...ring(radius)] : [[82, 90], [138, 90]];
      for (const [cx, cy] of centers) {
        svg.append(svgElement('circle', { cx, cy, r: radius, fill: 'none', stroke: 'var(--gold)', 'stroke-width': 1.3 }));
      }
    }
    return [svg, element('small', caption)];
  }

  function renderPitch() {
    if (!selected?.code) return;
    const second = glyphs.find(symbol => symbol.id === compare.value);
    const mode = pitch.value;
    const rows = [selected, second].filter(Boolean);
    const limit = Math.ceil(Math.max(...glyphs.map(glyph => glyph[mode] || 0)) / 50) * 50;
    const explanation = mode === 'contrast'
      ? 'Contrast pitches magnify intervals around Aleph for sonification. They are an artistic mapping.'
      : 'The discrete membrane calculation uses a virtual boundary and an assigned Aleph reference of 318.310 Hz.';
    byId('symbolPitchContext').textContent = `${explanation} Bars share a 0–${limit} Hz scale.`;
    byId('symbolPitchBars').replaceChildren(...rows.map(symbol => {
      const hz = symbol[mode];
      const row = element('li');
      const label = element('div', null, 'symbol-pitch-label');
      label.append(element('span', symbol.name), element('span', hz == null ? 'Unavailable' : `${hz.toFixed(3)} Hz`, 'mono'));
      row.append(label);
      if (hz != null) {
        const track = element('span', null, 'symbol-pitch-track');
        const bar = element('span', null, 'symbol-pitch-fill');
        track.setAttribute('aria-hidden', 'true');
        bar.style.width = `${hz / limit * 100}%`;
        track.append(bar);
        row.append(track);
      }
      return row;
    }));
    const gap = second?.[mode] == null || selected[mode] == null ? '' :
      `Difference between the published values: ${Math.abs(selected[mode] - second[mode]).toFixed(3)} Hz`;
    byId('symbolDifference').textContent = gap;
  }

  function renderDetail(symbol) {
    if (symbol === selected) return;
    selected = symbol;
    detail.hidden = !symbol;
    if (!symbol) return;
    byId('symbolKind').textContent = catalog.groups[symbol.group];
    title.textContent = symbol.name;

    const drawing = byId('symbolDrawing');
    drawing.replaceChildren();
    if (symbol.code) {
      drawing.append(glyphMark(symbol), element('small', `${symbol.code} · Display typeface may differ from the research font.`));
    } else if (symbol.diagram) {
      drawing.append(...geometricDiagram(symbol.diagram));
    }

    byId('symbolDescription').textContent = symbol.detail || (
      symbol.group === 'final'
        ? 'This letter has a distinct form at the end of a word. Compare it with the ordinary form or another glyph.'
        : 'The public π–22 study models this letter shape as an aperture and a virtual membrane. Compare its calculated fundamental with another form.'
    );
    byId('symbolEvidence').textContent = symbol.evidence || symbol.track?.evidence;
    const links = byId('symbolLinks');
    const record = data.records.find(item => item.path === symbol.source && item.local);
    links.replaceChildren();
    if (symbol.track) {
      links.append(link(`/frequency.html?track=${encodeURIComponent(symbol.id)}`, 'Open listening studio'));
      links.append(link(`/map.html?focus=${encodeURIComponent('frequency:' + symbol.id)}`, 'See related research on the map'));
    }
    if (record) links.append(link(`/research.html?record=${encodeURIComponent(record.path)}#reader`, 'Read public research summary'));
    if (symbol.local) links.append(link(symbol.local, 'Read public research summary'));
    if (symbol.tool) links.append(link(...symbol.tool));

    byId('symbolComparePanel').hidden = !symbol.code;
    if (symbol.code) {
      compare.replaceChildren(new Option('Choose a glyph', ''),
        ...glyphs.filter(other => other.id !== symbol.id).map(other => new Option(`${other.mark} · ${other.name}`, other.id)));
      if (symbol.group === 'final') {
        compare.value = glyphs.find(other => other.name === symbol.name.slice('Final '.length))?.id || '';
      }
      pitch.value = 'fundamental';
      renderPitch();
    }
  }

  function render(preferred) {
    const matches = catalog.filter(symbols, family.value, search.value);
    const current = matches.find(symbol => symbol.id === preferred) || matches[0];
    status.textContent = matches.length ? `${matches.length} ${matches.length === 1 ? 'symbol' : 'symbols'}` : 'No matching symbols. Change the search or reset the filters.';
    results.replaceChildren(...matches.map(symbol => {
      const row = element('li');
      const anchor = link(urlFor(symbol.id) + '#symbolDetail', '');
      anchor.className = 'symbol-card';
      anchor.dataset.symbol = symbol.id;
      if (symbol === current) anchor.setAttribute('aria-current', 'true');
      anchor.append(glyphMark(symbol), element('strong', symbol.name), element('small', catalog.groups[symbol.group]));
      row.append(anchor);
      return row;
    }));
    renderDetail(current);
    return current;
  }

  function restoreFromURL() {
    const params = new URLSearchParams(location.search);
    const type = params.get('type');
    family.value = Object.hasOwn(catalog.groups, type) ? type : '';
    search.value = params.get('q') || '';
    render(params.get('symbol'));
  }

  function filterChanged() {
    const current = render(selected?.id);
    history.replaceState(null, '', urlFor(current?.id));
  }

  results.addEventListener('click', event => {
    const anchor = event.target.closest('a[data-symbol]');
    if (!anchor || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    const id = anchor.dataset.symbol;
    const url = urlFor(id) + '#symbolDetail';
    if (location.pathname + location.search + location.hash !== url) history.pushState(null, '', url);
    render(id);
    title.focus({ preventScroll: true });
    detail.scrollIntoView({ block: 'nearest' });
  });
  filters.addEventListener('submit', event => event.preventDefault());
  filters.addEventListener('reset', event => {
    event.preventDefault();
    search.value = '';
    family.value = '';
    filterChanged();
  });
  search.addEventListener('input', filterChanged);
  family.addEventListener('change', filterChanged);
  compare.addEventListener('change', renderPitch);
  pitch.addEventListener('change', renderPitch);
  window.addEventListener('popstate', restoreFromURL);
  filters.hidden = false;
  restoreFromURL();
})();
