const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync(
  require.resolve("../htdocs/luci-static/resources/menu-search-index.js"),
  "utf8",
);
const context = { baseclass: { extend: (value) => value } };
const { protonMixin: menu } = vm.runInNewContext(
  `(function () { ${source} })()`,
  context,
);

test("activity stays English while notification units follow the theme", () => {
  const events = [];
  const ui = {
    ...menu,
    translateThemeText: (key) => "local-" + key,
    appendSearchIndexActivityEntry: (message) => events.push(message),
  };
  const running = { status: { inProgress: true, routeCount: 29 } };
  ui.maybeRecordSearchIndexActivity({}, running);
  assert.equal(events[0], "Index run started. Routes queued: 29");
  assert.equal(
    ui.buildSearchIndexActivitySummary(
      { status: { routeCount: 29, indexedRouteCount: 29 }, cachedEntryCount: 557 },
      { durationMs: 135000 },
    ),
    "Indexed routes: 29/29, Cached entries: 557, 2 min 15 s",
  );
  assert.equal(ui.formatSearchIndexDuration(135000), "2 local-min 15 local-s");
});
