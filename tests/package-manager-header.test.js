"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const scriptPath = path.join(
  __dirname,
  "..",
  "htdocs",
  "luci-static",
  "proton2025",
  "js",
  "package-manager-header.js"
);

function loadUpdateDisk() {
  const source = fs.readFileSync(scriptPath, "utf8");
  const marker = "\n})();";
  const index = source.lastIndexOf(marker);
  assert.notEqual(index, -1, "expected the script to end with an IIFE");

  const instrumented =
    source.slice(0, index) +
    "\n  globalThis.__updateDiskForTest = updateDisk;" +
    source.slice(index);

  const document = {
    readyState: "complete",
    body: { addEventListener() {}, getAttribute() { return null; } },
    querySelector() { return null; },
    getElementById() { return null; },
    addEventListener() {},
    createElement() { return {}; }
  };
  class MutationObserver {
    observe() {}
    disconnect() {}
  }
  const context = {
    document,
    window: { addEventListener() {} },
    MutationObserver,
    console,
    setTimeout,
    clearTimeout
  };
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(instrumented, context);
  return context.__updateDiskForTest;
}

function renderDiskTitle(title) {
  const updateDisk = loadUpdateDisk();
  const pill = {
    title: "",
    querySelector() { return null; }
  };
  const label = { innerHTML: "", textContent: "" };
  const pct = { textContent: "" };
  updateDisk(pill, label, pct, { title });
  return { pill, label, pct };
}

test("uses the free value from LuCI when units differ", () => {
  const title = "1% used (53.46 MiB used of 3.48 GiB, 3.43 GiB free)";
  const result = renderDiskTitle(title);

  assert.equal(result.label.innerHTML, "<b>3.43 GiB</b> free");
  assert.equal(result.pct.textContent, "1%");
  assert.equal(result.pill.title, title);
});

test("converts used and total units when the title has no free value", () => {
  const result = renderDiskTitle("used 53.46 MiB of 3.48 GiB");

  assert.equal(result.label.innerHTML, "<b>3.43 GiB</b> free");
  assert.equal(result.pct.textContent, "2%");
});

test("handles localized MiB and GiB units", () => {
  const result = renderDiskTitle(
    "1% использовано (53.46 МиБ использовано из 3.48 ГиБ, 3.43 ГиБ свободно)"
  );

  assert.equal(result.label.innerHTML, "<b>3.43 ГиБ</b> free");
  assert.equal(result.pct.textContent, "1%");
});

test("never renders negative free space", () => {
  const result = renderDiskTitle("used 2 GiB of 1 GiB");

  assert.equal(result.label.innerHTML, "<b>0.00 GiB</b> free");
  assert.equal(result.pct.textContent, "200%");
});