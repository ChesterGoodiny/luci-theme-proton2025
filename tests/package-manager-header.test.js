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

function loadInternals() {
  const source = fs.readFileSync(scriptPath, "utf8");
  const marker = "\n})();";
  const index = source.lastIndexOf(marker);
  assert.notEqual(index, -1, "expected the script to end with an IIFE");

  const instrumented =
    source.slice(0, index) +
    "\n  globalThis.__internalsForTest = { updateDisk, patchFsCounter, TAB_COUNTS };" +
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
  return context.__internalsForTest;
}

function renderDiskTitle(title) {
  const { updateDisk } = loadInternals();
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

async function countTabs(available, installed) {
  const { patchFsCounter, TAB_COUNTS } = loadInternals();
  const replies = { "list-available": available, "list-installed": installed };
  const fsModule = { exec_direct: async (cmd, args) => replies[args[0]] };
  patchFsCounter(fsModule);

  await fsModule.exec_direct("/usr/libexec/package-manager-call", ["list-available"]);
  await fsModule.exec_direct("/usr/libexec/package-manager-call", ["list-installed"]);
  await new Promise(setImmediate);
  return { ...TAB_COUNTS };
}

test("counts packages from apk JSON lists", async () => {
  const available = [
    { name: "curl", version: "8.17.0-r1" },
    { name: "dnsmasq", version: "2.91-r3" },
    { name: "htop", version: "3.4.1-r1" },
    // LuCI compares numeric runs in the hash too: 1 is below 9.
    { name: "luci-base", version: "26.100.1~b1b1b1b" },
    { name: "luci-i18n-base-ru", version: "26.1" }
  ];
  const installed = [
    { name: "curl", version: "8.16.0-r2", status: ["installed"] },
    { name: "dnsmasq", version: "2.91-r3", status: ["installed"] },
    { name: "luci-base", version: "26.100.1~a9a9a9a", status: ["installed"] },
    { name: "removed", version: "1.0-r1", status: [] },
    { name: "luci-i18n-base-ru", version: "26.1", status: ["installed"] }
  ];

  assert.deepEqual(
    await countTabs(JSON.stringify(available, null, 2) + "\n", JSON.stringify(installed) + "\n"),
    { available: 4, installed: 3, updates: 1 }
  );
});

test("counts packages from opkg stanzas", async () => {
  const available = "Package: curl\nVersion: 8.12.1-r1\n\nPackage: htop\nVersion: 3.4.1-r1\n\n";
  const installed = "Package: curl\nVersion: 8.9.0-r1\nStatus: install user installed\n\n";

  assert.deepEqual(await countTabs(available, installed), { available: 2, installed: 1, updates: 1 });
});

test("shows zero counts for a broken apk JSON list", async () => {
  assert.deepEqual(await countTabs("[{", "[]"), { available: 0, installed: 0, updates: 0 });
});

test("matches LuCI 25.12 when the hash has larger numeric groups", async () => {
  const available = [{ name: "luci-base", version: "26.100.1~a9a9a9a" }];
  const installed = [{ name: "luci-base", version: "26.100.1~b1b1b1b", status: ["installed"] }];
  assert.equal((await countTabs(JSON.stringify(available), JSON.stringify(installed))).updates, 1);
});

test("handles a final opkg record without a blank line and CRLF", async () => {
  const available = "Package: curl\r\nVersion: 2\r\n\r\nPackage: htop\r\nVersion: 1";
  const installed = "Package: curl\nVersion: 1\nStatus: install ok installed";
  assert.deepEqual(await countTabs(available, installed), { available: 2, installed: 1, updates: 1 });
});

test("ignores unrelated commands and stale replies without changing the caller's promise", async () => {
  const { patchFsCounter, TAB_COUNTS } = loadInternals();
  let resolveFirst;
  const first = new Promise(resolve => { resolveFirst = resolve; });
  const replies = [first, Promise.resolve("[]"), Promise.resolve('[{"name":"curl","version":"2"}]'), Promise.resolve("[]")];
  const fs = { exec_direct() { assert.equal(this, fs); return replies.shift(); } };
  patchFsCounter(fs);
  const cmd = "/usr/libexec/package-manager-call";
  assert.equal(fs.exec_direct(cmd, ["list-available"]), first);
  await fs.exec_direct(cmd, ["list-installed"]);
  await fs.exec_direct(cmd, ["list-available"]);
  await fs.exec_direct("/other", ["list-available"]);
  resolveFirst("[]");
  await new Promise(setImmediate);
  assert.deepEqual({ ...TAB_COUNTS }, { available: 1, installed: 0, updates: 0 });
});

test("uses localized decimal commas in disk space", () => {
  const result = renderDiskTitle("75% (65,68 MiB / 86,91 MiB, 21,23 MiB)");
  assert.equal(result.label.innerHTML, "<b>21.23 MiB</b> free");
});
