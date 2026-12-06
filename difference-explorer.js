const denominator = 31831;
const ratioNumerators = [denominator, 34150, 65981];

// The public π–111 audit applies one Genesis ratio to every anchor.
export function differenceTriad(delta) {
  if (!Number.isSafeInteger(delta) || delta <= 0 || delta > Number.MAX_SAFE_INTEGER / ratioNumerators[2]) {
    throw new RangeError('Use a positive integer anchor difference.');
  }
  return {
    numerators: ratioNumerators.map(numerator => numerator * delta),
    denominator,
    periodSeconds: denominator / delta,
  };
}

export function buildDifferenceFamilies(entries) {
  const anchors = entries
    .filter(entry => entry.group === 'Genesis' && Number.isInteger(entry.tones[0]))
    .map(entry => ({ id: entry.id, name: entry.name, hz: entry.tones[0] }))
    .sort((a, b) => a.hz - b.hz);
  const studios = new Map(entries
    .filter(entry => entry.group === 'Difference lattice' || entry.id === 'pi111')
    .map(entry => [entry.tones[0], entry.id]));
  const byDifference = new Map();
  for (const [index, lower] of anchors.entries()) {
    for (const upper of anchors.slice(index + 1)) {
      const hz = upper.hz - lower.hz;
      if (!byDifference.has(hz)) byDifference.set(hz, { hz, pairs: [], studioId: studios.get(hz) });
      byDifference.get(hz).pairs.push([lower, upper]);
    }
  }
  return { anchors, families: [...byDifference.values()].sort((a, b) => a.hz - b.hz) };
}

function activateExplorer(root, entries) {
  const { anchors, families } = buildDifferenceFamilies(entries);
  if (anchors.length < 2 || !families.length) return;

  const get = id => root.querySelector(`#${id}`);
  const first = get('differenceAnchorA');
  const second = get('differenceAnchorB');
  const options = anchors.map(anchor => new Option(anchor.name, String(anchor.hz)));
  first.replaceChildren(...options);
  second.replaceChildren(...options.map(option => option.cloneNode(true)));

  const format = new Intl.NumberFormat('en', { maximumFractionDigits: 6, useGrouping: false });
  const anchorByValue = new Map(anchors.map(anchor => [String(anchor.hz), anchor]));
  const familyByHz = new Map(families.map(family => [family.hz, family]));
  const params = new URLSearchParams(location.search);
  const selectedA = anchorByValue.get(params.get('a')) ?? anchors[0];
  const selectedB = anchorByValue.get(params.get('b')) ?? anchors[1];
  const minHz = anchors[0].hz;
  const maxHz = anchors.at(-1).hz;
  const position = hz => 100 * (hz - minHz) / (maxHz - minHz);

  const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
  get('differenceFamilySummary').textContent = `${families.length} positive differences across ${families.reduce((count, family) => count + family.pairs.length, 0)} unordered pairs. The differences have a greatest common divisor of ${families.reduce((divisor, family) => gcd(divisor, family.hz), 0)} Hz.`;
  get('differenceScaleMin').textContent = `${minHz} Hz`;
  get('differenceScaleMax').textContent = `${maxHz} Hz`;

  const familyButtons = new Map();
  for (const family of families) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'secondary';
    button.textContent = `${family.hz} Hz`;
    button.setAttribute('aria-label', `${family.hz} Hz difference, ${family.pairs.length} ${family.pairs.length === 1 ? 'pair' : 'pairs'}`);
    button.addEventListener('click', () => {
      if (Math.abs(Number(first.value) - Number(second.value)) !== family.hz) selectPair(...family.pairs[0], true);
    });
    familyButtons.set(family.hz, button);
    get('differenceFamilies').append(button);
  }

  let renderedFamily;
  let pairButtons = [];

  function selectPair(a, b, updateURL = false) {
    const [lower, upper] = a.hz < b.hz ? [a, b] : [b, a];
    const delta = upper.hz - lower.hz;
    const family = familyByHz.get(delta);
    const triad = differenceTriad(delta);

    first.value = String(a.hz);
    second.value = String(b.hz);
    for (const option of first.options) option.disabled = option.value === second.value;
    for (const option of second.options) option.disabled = option.value === first.value;

    get('differenceEquation').textContent = `${upper.hz} − ${lower.hz} = ${delta} Hz`;
    get('differenceScaleBar').style.setProperty('--pair-start', `${position(lower.hz)}%`);
    get('differenceScaleBar').style.setProperty('--pair-length', `${position(upper.hz) - position(lower.hz)}%`);
    const rows = triad.numerators.map((numerator, index) => {
      const row = document.createElement('tr');
      const tone = document.createElement('th');
      tone.scope = 'row';
      tone.textContent = ['First parent', 'Second parent', 'Sum tone'][index];
      const exact = document.createElement('td');
      exact.textContent = index === 0 ? String(delta) : `${numerator}/${triad.denominator}`;
      const approximate = document.createElement('td');
      approximate.textContent = format.format(numerator / triad.denominator);
      row.append(tone, exact, approximate);
      return row;
    });
    get('differenceTones').replaceChildren(...rows);
    get('differencePeriod').textContent = `Exact shared cycle: ${denominator}/${delta} s (about ${format.format(triad.periodSeconds)} s).`;

    const studioLink = get('differenceStudioLink');
    studioLink.hidden = !family.studioId;
    if (family.studioId) {
      studioLink.href = `/frequency.html?track=${encodeURIComponent(family.studioId)}`;
      studioLink.textContent = `Listen to the ${delta} Hz family`;
    }
    for (const [id, anchor] of [['differenceAnchorALink', a], ['differenceAnchorBLink', b]]) {
      const link = get(id);
      link.href = `/frequency.html?track=${encodeURIComponent(anchor.id)}`;
      link.textContent = `${anchor.hz} Hz anchor studio`;
    }

    for (const [hz, button] of familyButtons) button.setAttribute('aria-pressed', String(hz === delta));
    if (renderedFamily !== family) {
      renderedFamily = family;
      pairButtons = family.pairs.map(pair => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'secondary';
        button.textContent = `${pair[0].hz} & ${pair[1].hz}`;
        button.setAttribute('aria-label', `Select ${pair[0].hz} and ${pair[1].hz} Hz anchors`);
        button.addEventListener('click', () => selectPair(...pair, true));
        return button;
      });
      get('differencePairs').replaceChildren(...pairButtons);
    }
    for (const [index, pair] of family.pairs.entries()) {
      pairButtons[index].setAttribute('aria-pressed', String(pair[0] === lower && pair[1] === upper));
    }
    const count = family.pairs.length;
    get('differencePairHeading').textContent = count === 1 ? 'Only this pair produces the selected difference' : `${count} pairs produce ${delta} Hz`;

    if (updateURL) {
      const url = new URL(location.href);
      url.searchParams.set('a', a.hz);
      url.searchParams.set('b', b.hz);
      url.hash = root.id;
      history.replaceState(history.state, '', url);
    }
  }

  const changePair = () => selectPair(anchorByValue.get(first.value), anchorByValue.get(second.value), true);
  first.addEventListener('change', changePair);
  second.addEventListener('change', changePair);
  first.disabled = false;
  second.disabled = false;
  selectPair(selectedA, selectedA !== selectedB ? selectedB : anchors.find(anchor => anchor !== selectedA));
  get('differenceLoading').hidden = true;
  get('differenceInterface').hidden = false;
}

if (typeof document !== 'undefined') {
  const explorer = document.getElementById('difference-explorer');
  if (explorer) activateExplorer(explorer, window.GENESIS_DATA?.entries ?? []);
}
