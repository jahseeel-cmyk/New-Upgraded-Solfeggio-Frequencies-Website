/* Editorial index built from the public frequency catalog and research summaries. */
(function (root) {
  'use strict';

  const groups = {
    letter: 'Hebrew letters',
    final: 'Hebrew final forms',
    seal: 'Seal-derived models',
    geometry: 'Symbolic geometry'
  };
  const models = [
    { id: 'arch0', group: 'seal', mark: 'M', detail: 'Stability is the project theme for this seal-derived metric graph.' },
    { id: 'arch1', group: 'seal', mark: 'U', detail: 'Illumination and spectral clarity are the project themes for this seal-derived metric graph.' },
    { id: 'arch2', group: 'seal', mark: 'G', detail: 'Communication and transfer are the project themes for this seal-derived metric graph.' },
    { id: 'arch3', group: 'seal', mark: 'R', detail: 'Restoration and recovery are the project themes for this seal-derived metric graph.' },
    {
      id: 'arch4', group: 'geometry', mark: 'K₁₃', diagram: 'metatron',
      detail: 'This modern Project π graph connects one center and two rings of six vertices. Every pair of vertices is joined. Crossings are separate edges rather than junctions.'
    },
    {
      id: 'heart3', group: 'geometry', mark: 'V', diagram: 'vesica',
      name: 'Vesica Piscis · Vesica Heart', tool: ['/geometry.html#geometry', 'Open the lens calculator'],
      detail: 'Two circles of equal radius meet at a center separation equal to that radius. The listening reference models the lens perimeter as a periodic loop.'
    },
    {
      id: 'flower-of-life', group: 'geometry', mark: 'F', diagram: 'flower', name: 'Flower of Life',
      source: 'research/pi_3d_v42/README.md', tool: ['/geometry.html#geometry', 'Change the number of rings'],
      detail: 'The circle centers follow a hexagonal lattice. The first expansion has one center circle and six surrounding circles. The geometry explorer extends this arrangement through six expansions.',
      evidence: 'Calculated circle arrangement and idealized graph model.'
    },
    {
      id: 'arbor-lucis', group: 'geometry', mark: '10', name: 'Arbor Lucis · Tree of Light',
      tool: ['/tree.html', 'Explore the Tree of Light'], local: '/research-library/arbor-lucis.md#domains',
      detail: 'Ten domains organize the project research. Their symbolic framework refers to the ten Sephiroth and twenty-two letters, with modern project-specific mappings to mathematical topics.',
      evidence: 'Symbolic research taxonomy and mathematical models with separate evidence classes.'
    }
  ];

  const codePoint = glyph => 'U+' + glyph.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');

  function build(entries) {
    const tracks = new Map(entries.map(track => [track.id, track]));
    const glyphs = entries.filter(track => track.group === 'Hebrew geometry').map(track => {
      const [glyph, name] = track.name.split(' · ');
      const contrast = track.formula.match(/contrast pitch ([\d.]+) Hz/)?.[1];
      return {
        id: track.id, name, mark: glyph, group: name.startsWith('Final ') ? 'final' : 'letter',
        track, source: track.source, code: codePoint(glyph),
        fundamental: track.tones[0], contrast: contrast == null ? null : Number(contrast)
      };
    });
    return [...glyphs, ...models.map(model => {
      const track = tracks.get(model.id);
      return { ...model, track, name: model.name || track.name, source: model.source || track?.source };
    })];
  }

  function filter(symbols, group, query) {
    const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase();
    const words = normalize(query).trim().split(/\s+/u).filter(Boolean);
    return symbols.filter(symbol => {
      if (group && group !== symbol.group) return false;
      const searchable = [symbol.id, symbol.name, symbol.mark, symbol.code, groups[symbol.group],
        symbol.detail, symbol.track?.theme, symbol.fundamental, symbol.contrast].map(normalize).join(' ');
      return words.every(word => searchable.includes(word));
    });
  }

  root.GENESIS_SYMBOLS = { build, filter, groups };
})(globalThis);
