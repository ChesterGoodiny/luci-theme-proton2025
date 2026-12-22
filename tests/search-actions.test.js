"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

test("quick actions index all five commands using the search translator", () => {
  const source = fs.readFileSync(
    path.join(__dirname, "../htdocs/luci-static/proton2025/js/search-proton2025.js"),
    "utf8",
  );
  const start = source.indexOf("function getQuickActions()");
  const end = source.indexOf("function indexMenu(", start);
  assert.ok(start >= 0 && end > start);
  const items = [];
  vm.runInNewContext(source.slice(start, end) + "\ncollectQuickActions(items);", {
    items,
    translate: (text) => "translated " + text,
    dedupeStrings: (values) => [...new Set(values)],
    refreshDerivedFields() {},
  });
  assert.equal(new Set(items.map((item) => item.actionId)).size, 5);
  assert.ok(!items.some((item) => item.actionId === "toggle-density"));
  for (const item of items) {
    assert.match(item.text, /^translated /);
    assert.equal(item.semanticCategories[0], "translated Action");
    assert.equal(typeof item.actionHandler, "function");
  }
});
