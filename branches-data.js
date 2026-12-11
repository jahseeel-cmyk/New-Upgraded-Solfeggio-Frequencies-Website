export const themes = {
  harmonics: "Harmonics",
  form: "Geometry & symbols",
  space: "Space & measurement",
  practice: "Research practice",
};

export const evidenceTypes = {
  calculated: "Calculated",
  synthesized: "Synthesized",
  simulated: "Simulated",
  proposed: "Proposed",
  symbolic: "Symbolic context",
};

const studio = (id) => `/frequency.html?track=${encodeURIComponent(id)}`;
const map = (id) => `/map.html?focus=${encodeURIComponent(id)}`;
const archive = (path) => `/research.html?record=${encodeURIComponent(path)}#reader`;

export const branches = [
  {
    id: "genesis",
    title: "Genesis & proportional triads",
    theme: "harmonics",
    evidence: ["calculated", "synthesized"],
    summary: "Follow one exact additive relationship through nine scale choices.",
    study: "The original 318.310, 341.500 and 659.810 Hz triad defines the ratios 1, 34150/31831 and 65981/31831. The nine Solfeggio anchors multiply the same ratio vector by different positive scales.",
    activity: "Compare the original triad with 528 Hz Integration. Change the time window in each live visualizer and see how rescaling time affects the trace.",
    limit: "The decimal identity is exact for the stated inputs. The listening studio synthesizes those inputs, so it does not establish a physical coupling or health effect.",
    explore: ["Study the 528 Hz triad", studio("g528")],
    reading: ["Read the Solfeggio synthesis", archive("research/pi_solfeggio_v01/README.md")],
    map: map("family:Genesis"),
    related: ["pi-111", "phase", "sandalphon"],
    keywords: ["Solfeggio", "additive closure", "scaling", "Genesis triad"],
  },
  {
    id: "phase",
    title: "Phase & inverse design",
    theme: "harmonics",
    evidence: ["calculated", "synthesized", "proposed"],
    summary: "Study how changing relative phase reshapes a signal at fixed pitches.",
    study: "Additive closure concerns the frequencies. Phase closure concerns their starting phases modulo a full turn. The Living Geometry model uses the relative phase of a 1:2:3 triad to vary a projected Cayley curve.",
    activity: "Rotate the phase slider in Living Geometry, then open the 528 Hz phase control and compare its waveform while the three frequencies stay fixed.",
    limit: "A calculated phase pattern or optimized candidate does not demonstrate nonlinear interaction. Testing a physical system requires synchronized measurements and controls.",
    explore: ["Rotate the Living Geometry model", "/labs.html#arbor-phase"],
    reading: ["Read Inverse Harmonic Design", archive("research/pi_inverse_v01/README.md")],
    map: map("lab:phase"),
    related: ["genesis", "geometry", "validation"],
    keywords: ["waveform", "Cayley", "phase closure", "design", "bicoherence"],
  },
  {
    id: "pi-111",
    title: "π–111 & the difference lattice",
    theme: "harmonics",
    evidence: ["calculated", "synthesized"],
    summary: "Compare gaps between the nine Genesis anchors and trace repeated differences.",
    study: "The public exact audit finds 17 distinct positive differences in 36 unordered pairs. Six pairs yield 111 Hz. Each gap can be used as an anchor for the same proportional triad.",
    activity: "Find multiple anchor pairs with the same gap and compare their associated triads. Listen to π–111 to hear the three explicitly synthesized components.",
    limit: "An arithmetic difference can describe an envelope in a linear sum. It does not establish a new spectral line at that difference frequency.",
    explore: ["Explore the difference lattice", "/labs.html#difference-explorer"],
    reading: ["Read the exact π–111 audit", archive("research/pi_111_family/README.md")],
    map: map("family:Difference lattice"),
    related: ["genesis", "phase"],
    keywords: ["111", "recurrence", "pair differences", "beat", "detuning", "YESH"],
  },
  {
    id: "sandalphon",
    title: "Sandalphon & the Vesica Heart",
    theme: "form",
    evidence: ["calculated", "synthesized", "symbolic"],
    summary: "Connect the perimeter of a two-circle lens to a periodic-loop model.",
    study: "The Vesica Heart model derives an ideal loop length from circle radius and separation, then divides the assigned wave speed by that perimeter. Selected integer orders give additive triads.",
    activity: "Change circle separation in the Geometry page, read the new perimeter, then send its predicted triad to the listening studio.",
    limit: "The geometry, speed and boundary conditions are model inputs. The numbers are calculations and sonifications of that model, rather than measured modes of an object.",
    explore: ["Adjust the two-circle lens", "/geometry.html#geometry"],
    reading: ["Read the Vesica Heart model", archive("research/vesica_heart_v51/README.md")],
    map: map("frequency:heart3"),
    related: ["geometry", "genesis", "symbolic"],
    keywords: ["Vesica Piscis", "loop", "Flower of Life", "perimeter", "heart"],
  },
  {
    id: "geometry",
    title: "Metatron & harmonic graphs",
    theme: "form",
    evidence: ["calculated", "simulated", "symbolic"],
    summary: "Follow graph structure, edge lengths and phase constraints through idealized modes.",
    study: "The published Metatron–Sandalphon study groups edges by commensurate lengths and analyzes model modes with vertex and flux constraints. Other studies examine ideal graph symmetry and how phase perturbations change model results.",
    activity: "Compare the Flower of Life lattice with the published metric-graph study. Identify which features come from symmetry and which depend on the assigned scale or boundary conditions.",
    limit: "Model mode counts can include degeneracy, and changing lengths changes frequency. A symbolic name does not supply physical boundary conditions or validate a frequency assignment.",
    explore: ["Explore circle and lattice geometry", "/geometry.html#geometry"],
    reading: ["Read the Metatron–Sandalphon bridge", archive("research/pi_3d_v38/README.md")],
    map: map("domain-3"),
    related: ["sandalphon", "phase", "symbolic", "tree"],
    keywords: ["metric graph", "Metatron", "eigenmodes", "symmetry", "flower", "3D"],
  },
  {
    id: "symbolic",
    title: "Symbolic forms & Hebrew geometry",
    theme: "form",
    evidence: ["calculated", "synthesized", "symbolic"],
    summary: "Browse documented glyphs and compare how a chosen model turns shape into sound.",
    study: "The published π–22 work models glyphs as ideal optical apertures and discrete membranes. The catalog makes the documented forms and their audible model output available side by side.",
    activity: "Choose two forms in the Symbol Catalog. Compare component counts, relative frequencies and notes on how font shape and model calibration affect the output.",
    limit: "Interpretation supplies context. The measured properties of a material object, historical encodings and healing claims are outside the evidence provided by these model frequencies.",
    explore: ["Open the Symbol Catalog", "/symbols.html"],
    reading: ["Read the π–22 model", archive("research/pi22_photonic_sonification/README.md")],
    map: map("family:Hebrew geometry"),
    related: ["geometry", "tree", "sandalphon"],
    keywords: ["Hebrew", "glyph", "aperture", "membrane", "diffraction", "sonification", "symbol"],
  },
  {
    id: "tree",
    title: "Arbor Lucis & path operators",
    theme: "practice",
    evidence: ["calculated", "simulated", "symbolic"],
    summary: "Trace ten research domains and ask how the order of two paths affects a model.",
    study: "The Tree of Light organizes domains, connecting paths and research gates. The path-pair study treats each path as an operator and classifies the 231 pairs by their relationships.",
    activity: "Choose two paths in the 231 path pairs tool. Compare a commuting pair with an open or closed wedge, then follow the corresponding branches on the Tree.",
    limit: "The Tree is a modern research overlay. Its domain choices and visual links organize work, while operator results apply to the specified graph.",
    explore: ["Try the 231 path pairs tool", "/labs.html#arbor-pairs"],
    reading: ["Read the Arbor Lucis architecture", archive("docs/ARBOR_LUCIS_2026-12-06.md")],
    map: map("gate-3"),
    related: ["geometry", "symbolic", "spatial", "validation"],
    keywords: ["Tree of Light", "Qabalah", "231 gates", "path pair", "operators", "commutator"],
  },
  {
    id: "spatial",
    title: "Spatial formation & echo geometry",
    theme: "space",
    evidence: ["calculated", "simulated"],
    summary: "Investigate what an idealized source or receiver layout can resolve.",
    study: "Flos Lucis models a sixfold source layout. Speculum and Oculus study how echo paths and receiver geometry affect the ability to distinguish candidate source locations.",
    activity: "Change receiver geometry in the Oculus lab and compare the resulting candidate separation. Then switch phase modes in Flos Lucis to compare the predicted interference patterns.",
    limit: "Simulated ranges and fields assume a specific geometry and error model. Speaker response, reflections and placement errors must be calibrated in physical experiments.",
    explore: ["Adjust receiver geometry in Oculus", "/labs.html#arbor-oculus"],
    reading: ["Read the Oculus research summary", archive("research/oculus.py")],
    map: map("gate-11"),
    related: ["validation", "geometry", "tree"],
    keywords: ["echo", "Oculus", "Flos Lucis", "Speculum", "acoustics", "receiver", "mirror ambiguity"],
  },
  {
    id: "validation",
    title: "Calibration & experimental validation",
    theme: "space",
    evidence: ["calculated", "simulated", "proposed"],
    summary: "Separate reconstruction, uncertainty, and controlled measurement.",
    study: "The public reference and verification studies simulate timing bias, common reference faults and range/bearing errors. The inverse design companion outlines synchronized measurement and comparison with an inert-object control.",
    activity: "Read a synthetic verification case and identify the assumed errors and withheld results. Use the responsible experimentation lesson to plan independent checks before collecting any data.",
    limit: "Success within a designed synthetic data set does not establish a calibrated probability or measured hardware performance. Physical replication and controls remain separate work.",
    explore: ["Open the responsible experimentation lesson", "/learn.html?chapter=8"],
    reading: ["Read the Veritas Lucis verification study", archive("docs/PI_VERITAS_LUCIS_2026-12-06.md")],
    map: map("gate-14"),
    related: ["spatial", "phase", "community"],
    keywords: ["calibration", "instrumentation", "hardware", "reference fault", "repeatability", "controls", "verification"],
  },
  {
    id: "community",
    title: "Open research & community practice",
    theme: "practice",
    evidence: ["proposed"],
    summary: "Start a record, document provenance, and distinguish findings from proposals.",
    study: "The Research Commons collects independent contributions. Its contribution form asks for a type, evidence and a clear context, while the indexed founder research remains separate.",
    activity: "Choose a documented branch, identify one reproducible question and write down the comparison, assumptions and what evidence would change your conclusion.",
    limit: "A discussion or proposed protocol is an invitation to examine evidence. Publication and moderation do not validate a scientific result.",
    explore: ["Browse the Research Commons", "/community.html#commonsFeed"],
    reading: ["Read participation standards", "/about.html#participation"],
    map: map("page:community"),
    related: ["validation", "tree"],
    keywords: ["community", "contribution", "provenance", "moderation", "replication", "research record"],
  },
  ...[{"id":"update-arcana","title":"Arcana Resonantia","theme":"harmonics","evidence":["calculated","synthesized"],"summary":"Four distinct mathematical constructions","study":"Four constructions: a four-arc graph, two golden-ratio loops, glyph-mode differences and a coupled-network perturbation.","activity":"Open the series and follow its listening studios, source summaries and related map nodes.","limit":"Calculated models and synthetic references; original archives and physical validation remain separate.","explore":["Open research series","/research-arcana.html"],"reading":["Read the curated summary","/research.html?record=docs%2FARCANA_RESONANTIA_VISUALIZERS_2026-12-11.md#reader"],"map":"/map.html?focus=page%3Aresearch-arcana","related":["genesis"],"keywords":["arcana","Arcana Resonantia"]},{"id":"update-medu","title":"Medu Neter & Hekau","theme":"form","evidence":["calculated","synthesized"],"summary":"Glyph contour models, resonator networks and invariants","study":"Coupled membrane–cavity candidate fits: Sa 111, Wedjat 106, Djed 191, Ra 193 Hz.","activity":"Open the series and follow its listening studios, source summaries and related map nodes.","limit":"Calculated models and synthetic references; original archives and physical validation remain separate.","explore":["Open research series","/research-medu.html"],"reading":["Read the curated summary","/research.html?record=docs%2FMEDU_NETER_ARCHITECTURA_SONICA_V4_2026-12-10.md#reader"],"map":"/map.html?focus=page%3Aresearch-medu","related":["symbolic"],"keywords":["medu","Medu Neter & Hekau"]},{"id":"update-sandalphon","title":"Sandalphon & Sophia","theme":"harmonics","evidence":["calculated","synthesized"],"summary":"Protected modes, harmonic families and verification","study":"Connected circle shells preserve selected local modes while collective eigenfrequencies emerge.","activity":"Open the series and follow its listening studios, source summaries and related map nodes.","limit":"Calculated models and synthetic references; original archives and physical validation remain separate.","explore":["Open research series","/research-sandalphon.html"],"reading":["Read the curated summary","/research.html?record=docs%2FMEDU_NETER_HEKAU_HARMONIA_FRACTALIS_XXI_2026-12-11.md#reader"],"map":"/map.html?focus=page%3Aresearch-sandalphon","related":["sandalphon"],"keywords":["sandalphon","Sandalphon & Sophia"]},{"id":"update-angels","title":"Angelic harmonic atlas","theme":"form","evidence":["calculated","proposed","symbolic"],"summary":"Independent geometry-first models and historical provenance","study":"Recovered December 5 baseline for five metric-graph models; Metatron spectrum and variants need reconciliation.","activity":"Open the series and follow its listening studios, source summaries and related map nodes.","limit":"Calculated models and synthetic references; original archives and physical validation remain separate.","explore":["Open research series","/research-angels.html"],"reading":["Read the curated summary","/research.html?record=docs%2FANGEL_SIGIL_CYMATIC_REGISTRY_2026-12-09.md#reader"],"map":"/map.html?focus=page%3Aresearch-angels","related":["symbolic"],"keywords":["angels","Angelic harmonic atlas"]},{"id":"update-auset","title":"Auset & complementary observation","theme":"space","evidence":["calculated","synthesized"],"summary":"Independent glyph spectra and observable modal identities","study":"Third off-axis observer improves modeled discrimination of two sources; Tyet carriers used.","activity":"Open the series and follow its listening studios, source summaries and related map nodes.","limit":"Calculated models and synthetic references; original archives and physical validation remain separate.","explore":["Open research series","/research-auset.html"],"reading":["Read the curated summary","/research.html?record=docs%2FAUSET_XVII_TERTIUM_TESTIS_2026-12-07.md#reader"],"map":"/map.html?focus=page%3Aresearch-auset","related":["validation"],"keywords":["auset","Auset & complementary observation"]}],
];

function normalize(value) {
  return value.toLowerCase().replaceAll("π", "pi").replace(/[\u2010-\u2015]/g, "-");
}

export function filterBranches({ query = "", theme = "", evidence = "" } = {}) {
  const words = normalize(query).match(/[^\s]+/g) ?? [];
  return branches.filter((branch) => {
    if (theme && branch.theme !== theme) return false;
    if (evidence && !branch.evidence.includes(evidence)) return false;
    const searchable = normalize([
      branch.title, branch.summary, branch.study, themes[branch.theme], ...branch.keywords,
      ...branch.evidence.map((type) => evidenceTypes[type]),
    ].join(" "));
    return words.every((word) => searchable.includes(word));
  });
}
