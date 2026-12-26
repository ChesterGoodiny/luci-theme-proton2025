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
    window: {},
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

test("search uses the active dictionary and falls back to English offline", () => {
  const root = path.join(__dirname, "../htdocs/luci-static/proton2025");
  const runtime = fs.readFileSync(path.join(root, "js/translations-search.js"), "utf8");
  const files = fs.readdirSync(path.join(root, "i18n")).filter((f) => f.endsWith(".js"));
  assert.equal(files.length, 11);
  for (const file of files) {
    const lang = file.slice(0, 2).toLowerCase();
    const window = { protonGetLang: () => lang };
    vm.runInNewContext(fs.readFileSync(path.join(root, "i18n", file), "utf8"), { window });
    vm.runInNewContext(runtime, { window });
    const { base, locale } = window.protonGetSemanticTranslations();
    assert.equal(base["status-overview"].title, "Status › Overview");
    if (lang === "en") assert.deepEqual(Object.keys(locale), []);
    else assert.ok(locale["status-overview"].title, file);
    if (file === "ZH-tw.js") assert.match(locale["status-overview"].title, /總覽/);
    if (lang === "ru") {
      assert.ok(window.ProtonActionKeywords["reboot-router"].includes("перезагрузка"));
    } else if (lang === "en") {
      assert.equal(window.ProtonActionKeywords, undefined);
    }
  }
  const window = { protonGetLang: () => "ru" };
  vm.runInNewContext(runtime, { window });
  assert.equal(window.protonGetSemanticTranslations().lang, "en");
  assert.equal(Object.keys(window.protonGetSemanticTranslations().locale).length, 0);
});
