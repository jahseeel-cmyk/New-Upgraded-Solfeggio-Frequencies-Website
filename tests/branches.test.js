import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import { branches, evidenceTypes, filterBranches, themes } from "../branches-data.js";

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");

test("branch search combines terms, theme and evidence and accepts pi notation", () => {
  assert.deepEqual(filterBranches({ query: "PI-111 111", theme: "harmonics", evidence: "calculated" })
    .map(({ id }) => id), ["pi-111"]);
  assert.deepEqual(filterBranches({ query: "π–111", theme: "space" }), []);
  assert.deepEqual(filterBranches({ query: "timing bias", evidence: "simulated" })
    .map(({ id }) => id), ["validation"]);
});

test("catalog branches link to public records, existing instruments and connected map nodes", () => {
  const context = vm.createContext({ window: {} });
  for (const file of ["atlas-data.js", "tree-data.js", "research-additions.js", "frequency-notes.js", "research-expansion.js", "knowledge-graph.js"]) {
    vm.runInContext(read(file), context);
  }
  const { GENESIS_DATA: atlas, GENESIS_GRAPH: graph } = context.window;
  const ids = new Set(branches.map(({ id }) => id));
  assert.equal(ids.size, branches.length);
  for (const branch of branches) {
    assert.ok(Object.hasOwn(themes, branch.theme), branch.id);
    assert.ok(branch.evidence.length && branch.evidence.every((id) => Object.hasOwn(evidenceTypes, id)), branch.id);
    assert.ok(branch.related.every((id) => id !== branch.id && ids.has(id)), branch.id);
    const mapLink = new URL(branch.map, "https://example.test");
    assert.ok(graph.nodes.has(mapLink.searchParams.get("focus")), branch.map);
    for (const [, href] of [branch.explore, branch.reading]) {
      const link = new URL(href, "https://example.test");
      const path = link.pathname.slice(1);
      const html = read(path);
      if (link.hash) {
        assert.ok(html.includes(`id="${link.hash.slice(1)}"`), href);
      }
      if (link.searchParams.has("record")) {
        assert.ok(atlas.records.some((record) => record.path === link.searchParams.get("record") && record.local), href);
      }
      if (link.searchParams.has("track")) {
        assert.ok(atlas.entries.some((entry) => entry.id === link.searchParams.get("track")), href);
      }
      if (link.searchParams.has("chapter")) {
        assert.ok(atlas.chapters[Number(link.searchParams.get("chapter")) - 1], href);
      }
    }
  }
});
