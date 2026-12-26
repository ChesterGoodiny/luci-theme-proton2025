"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const dir = path.join(root, "htdocs/luci-static/proton2025/i18n");
const makefile = fs.readFileSync(path.join(root, "Makefile"), "utf8");
const packs = [...makefile.matchAll(/^PROTON_DICT_[\w-]+:=(\S+)/gm)].map(m => m[1] + ".js");
const keys = object => Object.keys(object).sort();
const placeholders = text => (text.match(/%(?:\d+\$)?[sdfi]/g) || []).sort();

function load(file) {
  const source = fs.readFileSync(path.join(dir, file), "utf8");
  const window = {};
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const ui = source.split("};")[0];
  const entries = ui.match(/^\s*(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[\w$]+)\s*:/gm);
  assert.equal(entries.length, keys(window.ProtonTranslations).length, file + " duplicate UI key");
  return window;
}

test("all optional dictionaries match the package list", () => {
  assert.deepEqual(fs.readdirSync(dir).filter(f => f.endsWith(".js")).sort(),
    ["EN-en.js", ...packs].sort());
});

const reference = load("RU-ru.js");
for (const file of packs) {
  test(file + " covers UI, search routes and quick actions", () => {
    const dict = load(file);
    for (const section of ["ProtonTranslations", "ProtonSearchLocale", "ProtonActionKeywords"])
      assert.deepEqual(keys(dict[section]), keys(reference[section]), section);
    for (const [key, value] of Object.entries(dict.ProtonTranslations)) {
      assert.ok(typeof value === "string" && value.trim(), key);
      assert.deepEqual(placeholders(value), placeholders(key), key);
    }
    for (const route of Object.values(dict.ProtonSearchLocale))
      assert.ok(route.title && route.category && route.description && route.keywords.length);
    for (const words of Object.values(dict.ProtonActionKeywords))
      assert.ok(Array.isArray(words) && words.length && words.every(w => w.trim()));
  });
}
