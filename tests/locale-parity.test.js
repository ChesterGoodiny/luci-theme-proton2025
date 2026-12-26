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

test("optional packages require consent even with cached clients", () => {
  const source = file => fs.readFileSync(path.join(root, file), "utf8");
  const rpc = source("root/usr/share/rpcd/ucode/luci.proton-settings");
  const method = rpc.slice(rpc.indexOf("syncLocale: {"), rpc.indexOf("installUpdate: {"));
  const guard = method.indexOf("req.args?.confirmed !== true");
  assert.ok(guard >= 0 && guard < method.indexOf("runCommand("));
  assert.match(method, /proton2025-locale --confirmed /);
  assert.doesNotMatch(source("install.sh"), /proton2025-locale|luci-i18n-proton2025/);
  assert.doesNotMatch(source("tests/install-preview.sh"), /luci\.main\.lang/);
});

test("every optional language has a complete consent dialog before installation", () => {
  const window = {};
  const source = fs.readFileSync(path.join(dir, "../js/locale-prompt.js"), "utf8");
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const locales = makefile.match(/^PROTON_LOCALES:=(.+)$/m)[1].trim().split(/\s+/);
  assert.deepEqual(keys(window.protonLocalePrompts), locales.sort());
  for (const [locale, strings] of Object.entries(window.protonLocalePrompts)) {
    assert.equal(strings.length, 10, locale);
    assert.ok(strings.every(text => typeof text === "string" && text.trim()), locale);
    assert.match(strings[1], /GitHub/, locale);
  }
  const header = fs.readFileSync(path.join(root, "ucode/template/themes/proton2025/header.ut"), "utf8");
  assert.match(header, /js\/locale-prompt\.js[^]*js\/settings-sync\.js/);
});

test("opening, dismissing and reopening the language offer never install a package", async () => {
  const js = fs.readFileSync(path.join(dir, "../js/settings-sync.js"), "utf8");
  const offer = js.slice(js.indexOf("let localeOffered"), js.indexOf("async function syncFromUci"));
  const calls = [];
  const buttons = new Map();
  const storage = () => {
    const saved = new Map();
    return { getItem: k => saved.get(k), setItem: (k, v) => saved.set(k, v) };
  };
  const element = () => ({
    append(el) { if (el.type === "button") buttons.set(el.textContent, el); },
    showModal() {}, close() {}, focus() {}, setAttribute() {}, replaceChildren() {}
  });
  const context = {
    window: {}, localStorage: storage(), sessionStorage: storage(),
    document: {
      body: { dataset: { protonMissingLocale: "ru" }, append() {} },
      getElementById: () => null, createElement: element
    },
    callSettingsRpc: async (method, args) => {
      calls.push([method, args.locale, args.confirmed]);
      return { result: [0, { state: "installed" }] };
    }
  };
  const open = manual => vm.runInNewContext(offer + "offerLocale(" + manual + ")", { ...context });
  for (const action of ["Later", "Don't ask again"]) {
    open(true);
    buttons.get(action).onclick();
    buttons.clear();
    open(false);
    assert.equal(buttons.size, 0);
    context.sessionStorage = storage();
  }
  open(true);
  assert.deepEqual(calls, []);
  await buttons.get("Install").onclick();
  assert.deepEqual(calls, [["syncLocale", "ru", true]]);
});
