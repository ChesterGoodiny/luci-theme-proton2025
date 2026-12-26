"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const source = fs.readFileSync(path.join(root, "htdocs/luci-static/proton2025/js/package-upload.js"), "utf8");
const command = "/usr/libexec/package-manager-call";
const tick = () => new Promise(resolve => setImmediate(resolve));

test("theme-only write access does not grant package upload or installation", () => {
  const acl = JSON.parse(fs.readFileSync(path.join(root, "root/usr/share/rpcd/acl.d/luci-theme-proton2025.json")));
  const theme = acl["luci-theme-proton2025"].write;
  assert.equal(theme.ubus["luci.proton-packages"], undefined);
  assert.ok(!JSON.stringify(theme.file || {}).includes("proton-upload"));
  const manager = acl["luci-app-package-manager"].write;
  assert.deepEqual(manager.ubus["luci.proton-packages"], ["probe", "begin", "installLocal", "cleanup"]);
  for (const file of Object.keys(manager.file)) {
    assert.match(file, /^\/tmp\/proton-upload-\?{32}\/[^/*]+\.(apk|ipk)$/);
    assert.deepEqual(manager.file[file], ["write"]);
  }
});

// Exercise the LuCI hook with fake DOM and RPC objects. No router or packages.
async function harness(ext, ready = true) {
  const calls = [], uploads = [];
  let nodes = [], seq = 0;
  function E(tag, attrs, children) {
    const node = {
      tag, ...attrs, children, focus() {}, appendChild() {}, setAttribute() {},
      firstElementChild: { style: {} },
      addEventListener(event, callback) { this[event] = callback; },
    };
    nodes.push(node);
    return node;
  }
  const stock = () => "stock";
  const ui = { uploadFile: stock, showModal() {}, hideModal() {}, addNotification() {} };
  const file = { exec_direct: stock, remove: stock };
  const rpc = {
    getSessionID() { return "test-session"; },
    declare({method}) {
      return async (...args) => {
        calls.push([method, ...args]);
        if (method === "probe") return {ready};
        if (method === "begin") return {batch: String(++seq).padStart(32, "0"), ext};
        return {code: 0};
      };
    },
  };
  const request = {
    async post(url, data) {
      uploads.push(data.filename);
      return {ok: true, json: () => ({size: 5})};
    },
  };
  const modules = { ui, fs: file, rpc, request };
  const context = {
    window: { addEventListener() {} },
    document: {
      body: { dataset: {page: "admin-system-package-manager"} },
      createTextNode(value) { return {value}; },
    },
    E, _: s => s,
    FormData: class { append(key, value) { this[key] = value; } },
    L: { env: {cgi_base: "/cgi-bin"}, require: key => modules[key], isObject: x => !!x && typeof x === "object" },
  };
  vm.runInNewContext(source, context, {timeout: 1000});
  await tick();
  const target = "/tmp/upload." + ext;
  async function upload(optIn = false) {
    nodes = [];
    const result = ui.uploadFile(target);
    const input = nodes.find(n => n.type === "file");
    const trust = nodes.find(n => n.type === "checkbox");
    assert.ok(!trust.checked);
    input.files = [{name: "first." + ext, size: 5}, {name: "second." + ext, size: 5}];
    input.change();
    trust.checked = optIn;
    nodes.find(n => n.tag === "button" && n.children[0] === "Upload").click();
    assert.equal((await result).size, 10);
  }
  return {file, ui, calls, uploads, target, upload};
}

test("unavailable RPC preserves stock upload and package commands", async () => {
  const {ui, file, target} = await harness("apk", false);
  assert.equal(ui.uploadFile(target), "stock");
  assert.equal(file.exec_direct(command, ["install", target]), "stock");
});

test("APK trust is per batch, cancellation cleans only that batch", async () => {
  const {file, calls, uploads, target, upload} = await harness("apk");
  for (const consent of [false, true, false]) {
    await upload(consent);
    assert.equal(file.exec_direct(command, ["list-available"]), "stock");
    await file.exec_direct(command, ["install", target]);
    await file.remove(target);
  }
  await upload();
  await file.remove(target);
  assert.equal(new Set(uploads).size, 8);
  assert.match(uploads[0], /^\/tmp\/proton-upload-[0-9a-f]{32}\/1\.apk$/);
  assert.deepEqual(calls.filter(c => c[0] === "installLocal").map(c => c.slice(2)),
    [[false, false], [false, true], [false, false]]);
  assert.equal(calls.at(-1)[0], "cleanup");
  assert.equal(calls.at(-1)[1], "4".padStart(32, "0"));
});

test("IPK never sends APK trust consent and keeps overwrite separate", async () => {
  const {file, calls, target, upload} = await harness("ipk");
  await upload(true);
  await file.exec_direct(command, ["install", "--force-overwrite", target]);
  assert.deepEqual(calls.find(c => c[0] === "installLocal").slice(2), [true, false]);
});
