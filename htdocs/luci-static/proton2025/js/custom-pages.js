/**
 * Proton2025 - Custom Pages Detection
 * Copyright 2025-2026 ChesterGoodiny
 * Licensed under the Apache License, Version 2.0
 * See LICENSE and NOTICE for details.
 * Применяет класс proton-custom-page для страниц сторонних пакетов
 * и динамически расширяет контейнер вправо если контент шире
 */

(function () {
  "use strict";

  const pages = {
    "admin-system-startup": [
      ["Start", "start"],
      ["Restart", "restart"],
      ["Reload", "reload"],
      ["Stop", "stop"],
    ],
    "admin-status-processes": [
      ["Hang Up", "restart", "SIGHUP"],
      ["Terminate", "stop", "SIGTERM"],
      ["Kill", "kill", "SIGKILL"],
    ],
  };

  const content = document.getElementById("maincontent");
  if (!content) return;

  let scheduled = false;
  function decorate() {
    scheduled = false;
    const actions = pages[document.body.dataset.page];
    if (!actions) return;

    const byLabel = new Map();
    for (const [key, action, signal] of actions) {
      const match = { action, signal };
      byLabel.set(key, match);
      if (window.L && typeof window.L.tr === "function")
        byLabel.set(window.L.tr(key), match);
      if (typeof window._ === "function") byLabel.set(window._(key), match);
      if (typeof window.protonT === "function") byLabel.set(window.protonT(key), match);
    }

    content
      .querySelectorAll("#view .table .tr button:not([data-proton-system-action])")
      .forEach((button) => {
        const label = button.textContent.trim();
        const match = byLabel.get(label);
        if (!match) return;
        button.dataset.protonSystemAction = match.action;
        if (!button.title) {
          button.title = match.signal ? `${label} (${match.signal})` : label;
        }
      });
  }

  const observer = new MutationObserver(() => {
    if (!pages[document.body.dataset.page] || scheduled) return;
    scheduled = true;
    requestAnimationFrame(decorate);
  });

  observer.observe(content, { childList: true, subtree: true });
  observer.observe(document.body, { attributes: true, attributeFilter: ["data-page"] });
  decorate();
})();

(function () {
  "use strict";

  try {
    if (typeof L !== "undefined" && L.env) {
      let canonical = null;

      if (L.env.nodespec && L.env.nodespec.action) {
        const action = L.env.nodespec.action;
        if (
          action.type === "template" &&
          action.path === "admin_status/index"
        ) {
          canonical = "admin-status-overview";
        }
      }

      if (
        !canonical &&
        Array.isArray(L.env.dispatchpath) &&
        L.env.dispatchpath.length
      ) {
        canonical = L.env.dispatchpath.join("-");
      }

      if (canonical && document.body.dataset.page !== canonical) {
        document.body.dataset.page = canonical;
      }
    }
  } catch (e) {}

  const standardPagePrefixes = [
    "admin-status",
    "admin-system",
    "admin-network-wireless",
    "admin-network-network",
    "admin-network-diagnostics",
  ];

  const forcedCustomPages = ["admin-system-leds"];
  const forcedCustomUrlPatterns = ["/admin/system/leds"];

  let adjustDebounceTimer = null;
  const DEBOUNCE_DELAY = 150;

  const PROTON_PAGE_MAX_WIDTH = 1200; // --proton-page-max-width
  const PROTON_PAGE_GUTTER = 20; // --proton-page-gutter
  const PROTON_GRID_GUTTER = 40;
  const PROTON_MOBILE_BREAKPOINT = 800;

  function debouncedAdjust() {
    clearTimeout(adjustDebounceTimer);
    adjustDebounceTimer = setTimeout(adjustContainerWidth, DEBOUNCE_DELAY);
  }

  function detectCustomPage() {
    const dataPage = document.body.dataset.page;

    const path = window.location.pathname;

    if (dataPage) {
      if (forcedCustomPages.includes(dataPage)) {
        return true;
      }

      const isStandard = standardPagePrefixes.some((prefix) =>
        dataPage.startsWith(prefix),
      );
      return !isStandard;
    }

    if (forcedCustomUrlPatterns.some((pattern) => path.includes(pattern))) {
      return true;
    }

    const standardUrlPatterns = [
      "/admin/status",
      "/admin/system",
      "/admin/network/wireless",
      "/admin/network/network",
      "/admin/network/diagnostics",
    ];

    const isStandardUrl = standardUrlPatterns.some((pattern) =>
      path.includes(pattern),
    );

    if (path.includes("/admin/") && !isStandardUrl) {
      return true;
    }

    return false;
  }

  function measureNaturalTableWidth(table) {
    const originalTableStyle = table.style.cssText;
    const originalCellStyles = [];
    const cells = table.querySelectorAll("th, td");

    cells.forEach((cell) => {
      originalCellStyles.push(cell.style.cssText);
    });

    table.style.tableLayout = "auto";
    table.style.width = "auto";
    table.style.maxWidth = "none";

    cells.forEach((cell) => {
      cell.style.overflow = "visible";
      cell.style.textOverflow = "clip";
      cell.style.whiteSpace = "nowrap";
      cell.style.maxWidth = "none";
    });

    void table.offsetWidth;

    const naturalWidth = table.scrollWidth;

    table.style.cssText = originalTableStyle;
    cells.forEach((cell, i) => {
      cell.style.cssText = originalCellStyles[i];
    });

    return naturalWidth;
  }

  function updateNativeNameColumns() {
    const tables = document.querySelectorAll(".cbi-section-table");
    tables.forEach((table) => {
      const hasNativeNameCell = !!table.querySelector(
        ".cbi-section-table-row > .td.cbi-section-table-titles",
      );
      table.classList.toggle("proton-native-name-col", hasNativeNameCell);
    });
  }

  let nameColDebounceTimer = null;
  function debouncedNameColUpdate() {
    clearTimeout(nameColDebounceTimer);
    nameColDebounceTimer = setTimeout(updateNativeNameColumns, DEBOUNCE_DELAY);
  }

  function updateTableSqueeze(maincontent) {
    const sections = maincontent.querySelectorAll(".cbi-tblsection");
    if (!sections.length) {
      return;
    }

    sections.forEach((section) => {
      section.classList.remove("proton-grid-squeeze");
    });

    const overflowing = [];
    sections.forEach((section) => {
      if (section.scrollWidth > section.clientWidth + 1) {
        overflowing.push(section);
      }
    });

    overflowing.forEach((section) => {
      section.classList.add("proton-grid-squeeze");
    });
  }

  function clearTableSqueeze(maincontent) {
    maincontent
      .querySelectorAll(".cbi-tblsection.proton-grid-squeeze")
      .forEach((section) => section.classList.remove("proton-grid-squeeze"));
  }

  function adjustContainerWidth() {
    const maincontent = document.getElementById("maincontent");
    if (!maincontent) {
      return;
    }

    if (window.innerWidth < PROTON_MOBILE_BREAKPOINT) {
      maincontent.style.maxWidth = "";
      maincontent.style.marginLeft = "";
      maincontent.style.marginRight = "";
      clearTableSqueeze(maincontent);
      return;
    }

    updateNativeNameColumns();
    maincontent.style.maxWidth = "";
    maincontent.style.marginLeft = "";
    maincontent.style.marginRight = "";
    clearTableSqueeze(maincontent);

    const rect = maincontent.getBoundingClientRect();
    const realLeftOffset = rect.left;

    const viewportWidth = window.innerWidth;

    let maxContentWidth = 0;

    const tables = maincontent.querySelectorAll("table, .table");
    tables.forEach((table) => {
      const naturalWidth = measureNaturalTableWidth(table);
      if (naturalWidth > maxContentWidth) {
        maxContentWidth = naturalWidth;
      }
    });

    const otherElements = maincontent.querySelectorAll(
      ".cbi-section, .cbi-tabmenu, #tabmenu",
    );
    otherElements.forEach((el) => {
      const w = el.scrollWidth;
      if (w > maxContentWidth) {
        maxContentWidth = w;
      }
    });

    const maincontentScroll = maincontent.scrollWidth;
    if (maincontentScroll > maxContentWidth) {
      maxContentWidth = maincontentScroll;
    }

    if (maxContentWidth > PROTON_PAGE_MAX_WIDTH) {
      const availableWidth =
        viewportWidth - realLeftOffset - PROTON_PAGE_GUTTER;

      if (maxContentWidth + PROTON_GRID_GUTTER <= availableWidth) {
        maincontent.style.maxWidth =
          maxContentWidth + PROTON_GRID_GUTTER + "px";
        maincontent.style.marginLeft = realLeftOffset + "px";
        maincontent.style.marginRight = "auto";
      }
    }

    updateTableSqueeze(maincontent);
  }

  function applyCustomPageClass() {
    const isCustom = detectCustomPage();
    const isMobile = window.innerWidth < PROTON_MOBILE_BREAKPOINT;

    if (isMobile) {
      document.body.classList.remove("proton-custom-page");
      const maincontent = document.getElementById("maincontent");
      if (maincontent) {
        maincontent.style.maxWidth = "";
        maincontent.style.marginLeft = "";
        maincontent.style.marginRight = "";
        clearTableSqueeze(maincontent);
      }
      return;
    }

    if (isCustom) {
      document.body.classList.add("proton-custom-page");
      debouncedAdjust();
    } else {
      document.body.classList.remove("proton-custom-page");
      const maincontent = document.getElementById("maincontent");
      if (maincontent) {
        maincontent.style.maxWidth = "";
        maincontent.style.marginLeft = "";
        maincontent.style.marginRight = "";
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyCustomPageClass);
  } else {
    applyCustomPageClass();
  }

  window.addEventListener("load", () => {
    debouncedNameColUpdate();
    if (detectCustomPage()) {
      debouncedAdjust();
    }
  });

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(applyCustomPageClass, DEBOUNCE_DELAY);
  });

  document.addEventListener("click", (e) => {
    const target = e.target;
    const link = target.closest("a");
    if (
      link &&
      link.href &&
      !link.href.endsWith("#") &&
      !link.href.includes("javascript:")
    ) {
      return;
    }
    if (
      target.matches(
        '.cbi-tab, .cbi-tab-descr, .tabs > li, [data-tab], [role="tab"]',
      ) ||
      target.closest(
        '.cbi-tab, .cbi-tab-descr, .tabs > li, [data-tab], [role="tab"]',
      )
    ) {
      if (detectCustomPage()) {
        debouncedAdjust();
      }
    }
  });

  const pageObserver = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (
        mutation.type === "attributes" &&
        mutation.attributeName === "data-page"
      ) {
        applyCustomPageClass();
      }
    });
  });

  pageObserver.observe(document.body, {
    attributes: true,
    attributeFilter: ["data-page"],
  });

  const contentObserver = new MutationObserver(() => {
    debouncedNameColUpdate();
    if (detectCustomPage()) {
      debouncedAdjust();
    }
  });

  function attachContentObserver() {
    const maincontent = document.getElementById("maincontent");
    if (maincontent) {
      contentObserver.observe(maincontent, {
        childList: true,
        subtree: true,
      });
      debouncedNameColUpdate();
      if (detectCustomPage()) {
        debouncedAdjust();
      }
      return true;
    }
    return false;
  }

  if (!attachContentObserver()) {
    const bodyObserver = new MutationObserver(() => {
      if (attachContentObserver()) {
        bodyObserver.disconnect();
      }
    });
    bodyObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  window.addEventListener(
    "pagehide",
    function () {
      pageObserver.disconnect();
      contentObserver.disconnect();
    },
    { once: true },
  );
})();

(function () {
  "use strict";

  var tr =
    window.protonT ||
    function (k) {
      return k;
    };

  function stripAnsi(text) {
    return text.replace(/\x1b\[[0-9;]*m|\[\d+(?:;\d+)*m/g, "");
  }

  var ESC_MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
  function escapeHtml(text) {
    return text.replace(/[&<>"]/g, function (c) {
      return ESC_MAP[c];
    });
  }

  function buildMasterRegex() {
    var parts = [
      /^([A-Z][a-z]{2}\s+[A-Z][a-z]{2}\s+\d{1,2}\s+\d{2}:\d{2}:\d{2}\s+\d{4}|\[\s*\d+\.\d+\])\s*/
        .source,
      /\b((?:daemon|kern|user|authpriv|cron|syslog|local\d)\.(?:emerg|alert|crit|err|warn|warning|notice|info|debug))\b/
        .source,
      /\b(\w[\w.-]*\[\d+\]:)/.source,
      /\b((?:[0-9a-fA-F]{2}:){5}[0-9a-fA-F]{2})\b/.source,
      /\b((?:\d{1,3}\.){3}\d{1,3}(?::\d+)?)\b/.source,
      buildKeywordPattern(),
    ];
    return new RegExp(parts.join("|"), "gi");
  }

  function buildKeywordPattern() {
    var allWords = [
      "EMERGENCY",
      "CRITICAL",
      "PANIC",
      "EMERG",
      "AP-STA-DISCONNECTED",
      "AP-STA-CONNECTED",
      "EAPOL-4WAY-HS-COMPLETED",
      "DEAUTHENTICATED",
      "DISASSOCIATED",
      "DISCONNECTED",
      "AUTHENTICATED",
      "ASSOCIATED",
      "CONNECTED",
      "COMPLETED",
      "SUCCESSFUL",
      "SUCCESSFULLY",
      "OBTAINED",
      "ACCEPTED",
      "SUCCESS",
      "FAILED",
      "FAILURE",
      "ERROR",
      "FAIL",
      "WARNING",
      "WARN",
      "NOTICE",
      "INFO",
      "DEBUG",
      "DENIED",
      "REJECTED",
      "STARTED",
      "ENABLED",
      "STARTING",
      "STOPPED",
      "DISABLED",
      "STOPPING",
    ];
    return "\\b(" + allWords.join("|") + ")\\b";
  }

  var SEVERITY_ORDER = {
    critical: 0,
    error: 1,
    warning: 2,
    denied: 3,
    disconnected: 4,
    notice: 5,
    info: 6,
    success: 7,
    started: 8,
    stopped: 9,
    debug: 10,
  };

  var KEYWORD_SEV_MAP = {};
  (function () {
    var defs = [
      [["EMERGENCY", "CRITICAL", "PANIC", "EMERG"], "critical"],
      [["ERROR", "FAILED", "FAILURE", "FAIL"], "error"],
      [["WARNING", "WARN"], "warning"],
      [["NOTICE"], "notice"],
      [["INFO"], "info"],
      [["DEBUG"], "debug"],
      [
        [
          "AP-STA-DISCONNECTED",
          "DISCONNECTED",
          "DISASSOCIATED",
          "DEAUTHENTICATED",
        ],
        "disconnected",
      ],
      [
        [
          "AP-STA-CONNECTED",
          "EAPOL-4WAY-HS-COMPLETED",
          "CONNECTED",
          "ASSOCIATED",
          "AUTHENTICATED",
          "COMPLETED",
          "SUCCESS",
          "SUCCESSFUL",
          "SUCCESSFULLY",
          "OBTAINED",
          "ACCEPTED",
        ],
        "success",
      ],
      [["DENIED", "REJECTED"], "denied"],
      [["STARTED", "ENABLED", "STARTING"], "started"],
      [["STOPPED", "DISABLED", "STOPPING"], "stopped"],
    ];
    for (var i = 0; i < defs.length; i++)
      for (var j = 0; j < defs[i][0].length; j++)
        KEYWORD_SEV_MAP[defs[i][0][j]] = defs[i][1];
  })();

  function classifyKeyword(word) {
    return KEYWORD_SEV_MAP[word.toUpperCase()] || null;
  }

  var LOG_LEVEL_SEV = {
    emerg: "critical",
    alert: "critical",
    crit: "critical",
    err: "error",
    warn: "warning",
    warning: "warning",
    notice: "notice",
    info: "info",
    debug: "debug",
  };
  var LOG_LEVEL_CSS = {
    emerg: "proton-log-level-emerg",
    alert: "proton-log-level-alert",
    crit: "proton-log-level-crit",
    err: "proton-log-level-err",
    warn: "proton-log-level-warn",
    warning: "proton-log-level-warn",
    notice: "proton-log-level-notice",
    info: "proton-log-level-info",
    debug: "proton-log-level-debug",
  };

  function classifyLogPrefix(prefix) {
    return LOG_LEVEL_SEV[prefix.split(".")[1]] || "info";
  }

  function prefixCssClass(prefix) {
    return LOG_LEVEL_CSS[prefix.split(".")[1]] || "proton-log-level-info";
  }

  var STRONG_KEYWORD_SEVERITIES = {
    critical: true,
    error: true,
    warning: true,
    denied: true,
    disconnected: true,
    success: true,
  };

  var masterRegex = buildMasterRegex();

  function parseLine(line) {
    if (!line.trim()) return null;
    line = stripAnsi(line);
    masterRegex.lastIndex = 0;

    var tokens = [];
    var severity = null; // highest severity found in line
    var lastIndex = 0;
    var match;

    while ((match = masterRegex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({
          type: "text",
          value: line.slice(lastIndex, match.index),
        });
      }

      if (match[1] !== undefined) {
        tokens.push({ type: "timestamp", value: match[1] });
      } else if (match[2] !== undefined) {
        var prefSev = classifyLogPrefix(match[2]);
        tokens.push({ type: "prefix", value: match[2], severity: prefSev });
        if (
          severity === null ||
          SEVERITY_ORDER[prefSev] < SEVERITY_ORDER[severity]
        ) {
          severity = prefSev;
        }
      } else if (match[3] !== undefined) {
        tokens.push({ type: "process", value: match[3] });
      } else if (match[4] !== undefined) {
        tokens.push({ type: "mac", value: match[4] });
      } else if (match[5] !== undefined) {
        tokens.push({ type: "ip", value: match[5] });
      } else if (match[6] !== undefined) {
        var kwSev = classifyKeyword(match[6]);
        tokens.push({ type: "keyword", value: match[6], severity: kwSev });
        if (
          kwSev &&
          STRONG_KEYWORD_SEVERITIES[kwSev] &&
          (severity === null ||
            SEVERITY_ORDER[kwSev] < SEVERITY_ORDER[severity])
        ) {
          severity = kwSev;
        }
      }
      lastIndex = masterRegex.lastIndex;
    }

    if (lastIndex < line.length) {
      tokens.push({ type: "text", value: line.slice(lastIndex) });
    }

    return { tokens: tokens, severity: severity };
  }

  function renderTokens(tokens) {
    var html = "";
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      var escaped = escapeHtml(t.value);
      switch (t.type) {
        case "timestamp":
          html += '<span class="proton-log-timestamp">' + escaped + "</span> ";
          break;
        case "prefix":
          html +=
            '<span class="proton-log-prefix ' +
            prefixCssClass(t.value) +
            '">' +
            escaped +
            "</span>";
          break;
        case "process":
          html += '<span class="proton-log-process">' + escaped + "</span>";
          break;
        case "mac":
          html += '<span class="proton-log-mac">' + escaped + "</span>";
          break;
        case "ip":
          html += '<span class="proton-log-ip">' + escaped + "</span>";
          break;
        case "keyword":
          var cls = t.severity ? "proton-log-keyword-" + t.severity : "";
          html += cls
            ? '<span class="' + cls + '">' + escaped + "</span>"
            : escaped;
          break;
        default:
          html += escaped;
      }
    }
    return html;
  }

  function parseLinesData(text) {
    var rawLines = text.split("\n");
    var parsed = [];
    var stats = {
      total: 0,
      critical: 0,
      error: 0,
      warning: 0,
      notice: 0,
      info: 0,
      debug: 0,
      success: 0,
      disconnected: 0,
      denied: 0,
    };

    for (var i = 0; i < rawLines.length; i++) {
      var p = parseLine(rawLines[i]);
      if (!p) continue;
      stats.total++;
      var sev = p.severity || "info";
      if (stats.hasOwnProperty(sev)) stats[sev]++;
      else stats.info++;
      parsed.push({ tokens: p.tokens, severity: sev });
    }

    return { parsed: parsed, stats: stats };
  }

  function renderParsedLines(parsed, startIdx, gutterWidth) {
    var parts = new Array(parsed.length);
    for (var i = 0; i < parsed.length; i++) {
      var num = String(startIdx + i + 1);
      while (num.length < gutterWidth) num = " " + num;
      parts[i] =
        '<div class="proton-log-line" data-severity="' +
        parsed[i].severity +
        '">' +
        '<span class="proton-log-gutter" aria-hidden="true">' +
        num +
        "</span>" +
        '<span class="proton-log-content">' +
        renderTokens(parsed[i].tokens) +
        "</span>" +
        "</div>";
    }
    return parts.join("");
  }

  function buildStatsHtml(stats) {
    var p = [];
    p.push(
      '<span class="proton-log-stat-total">' +
        stats.total +
        " " +
        tr("lines") +
        "</span>",
    );
    if (stats.critical > 0)
      p.push(
        '<span class="proton-log-stat proton-log-stat-critical" data-filter="critical" title="' +
          tr("Critical") +
          '">' +
          stats.critical +
          " " +
          tr("crit.") +
          "</span>",
      );
    if (stats.error > 0)
      p.push(
        '<span class="proton-log-stat proton-log-stat-error" data-filter="error" title="' +
          tr("Errors") +
          '">' +
          stats.error +
          " " +
          tr("err.") +
          "</span>",
      );
    if (stats.warning > 0)
      p.push(
        '<span class="proton-log-stat proton-log-stat-warning" data-filter="warning" title="' +
          tr("Warnings") +
          '">' +
          stats.warning +
          " " +
          tr("warn.") +
          "</span>",
      );
    if (stats.denied > 0)
      p.push(
        '<span class="proton-log-stat proton-log-stat-denied" data-filter="denied" title="' +
          tr("Denied") +
          '">' +
          stats.denied +
          " " +
          tr("den.") +
          "</span>",
      );
    if (stats.disconnected > 0)
      p.push(
        '<span class="proton-log-stat proton-log-stat-disconnected" data-filter="disconnected" title="' +
          tr("Disconnects") +
          '">' +
          stats.disconnected +
          " " +
          tr("disc.") +
          "</span>",
      );
    if (stats.success > 0)
      p.push(
        '<span class="proton-log-stat proton-log-stat-success" data-filter="success" title="' +
          tr("Successful") +
          '">' +
          stats.success +
          " " +
          tr("ok") +
          "</span>",
      );
    return p.join('<span class="proton-log-stat-sep">·</span>');
  }

  function buildToolbar(stats, wrapper) {
    var toolbar = document.createElement("div");
    toolbar.className = "proton-log-toolbar";

    var statsEl = document.createElement("div");
    statsEl.className = "proton-log-stats";

    statsEl.innerHTML = buildStatsHtml(stats);
    toolbar.appendChild(statsEl);

    var actions = document.createElement("div");
    actions.className = "proton-log-actions";

    var wrapBtn = document.createElement("button");
    wrapBtn.className = "proton-log-btn";
    wrapBtn.title = tr("Word Wrap") + " (W)";
    wrapBtn.innerHTML = "⏎";
    wrapBtn.setAttribute("aria-label", tr("Toggle word wrap"));
    actions.appendChild(wrapBtn);

    var tsBtn = document.createElement("button");
    tsBtn.className = "proton-log-btn";
    tsBtn.title = tr("Hide Timestamps") + " (T)";
    tsBtn.innerHTML = "🕐";
    tsBtn.setAttribute("aria-label", tr("Toggle timestamps"));
    actions.appendChild(tsBtn);

    var sep = document.createElement("span");
    sep.className = "proton-log-btn-sep";
    actions.appendChild(sep);

    var copyBtn = document.createElement("button");
    copyBtn.className = "proton-log-btn";
    copyBtn.title = tr("Copy Log") + " (Ctrl+C)";
    copyBtn.innerHTML = "📋";
    copyBtn.setAttribute("aria-label", tr("Copy log to clipboard"));
    actions.appendChild(copyBtn);

    var dlBtn = document.createElement("button");
    dlBtn.className = "proton-log-btn";
    dlBtn.title = tr("Download Log") + " (Ctrl+S)";
    dlBtn.innerHTML = "💾";
    dlBtn.setAttribute("aria-label", tr("Download log"));
    actions.appendChild(dlBtn);

    var sep2 = document.createElement("span");
    sep2.className = "proton-log-btn-sep";
    actions.appendChild(sep2);

    var topBtn = document.createElement("button");
    topBtn.className = "proton-log-btn";
    topBtn.title = tr("Scroll to Top") + " (Home)";
    topBtn.innerHTML = "↑";
    topBtn.setAttribute("aria-label", tr("Scroll to top"));
    actions.appendChild(topBtn);

    var bottomBtn = document.createElement("button");
    bottomBtn.className = "proton-log-btn";
    bottomBtn.title = tr("Scroll to Bottom") + " (End)";
    bottomBtn.innerHTML = "↓";
    bottomBtn.setAttribute("aria-label", tr("Scroll to bottom"));
    actions.appendChild(bottomBtn);

    var fsBtn = document.createElement("button");
    fsBtn.className = "proton-log-btn";
    fsBtn.title = tr("Fullscreen Mode") + " (F11)";
    fsBtn.innerHTML = "⛶";
    fsBtn.setAttribute("aria-label", tr("Toggle fullscreen"));
    actions.appendChild(fsBtn);

    toolbar.appendChild(actions);
    return {
      toolbar: toolbar,
      wrapBtn: wrapBtn,
      topBtn: topBtn,
      bottomBtn: bottomBtn,
      tsBtn: tsBtn,
      copyBtn: copyBtn,
      dlBtn: dlBtn,
      fsBtn: fsBtn,
    };
  }

  function attachFilterHandlers(statsEl, viewer) {
    if (!statsEl || statsEl._protonFilter) return;
    statsEl._protonFilter = true;
    var activeFilter = null;

    statsEl.addEventListener("click", function (e) {
      var badge = e.target;
      while (badge && badge !== statsEl) {
        if (badge.getAttribute && badge.getAttribute("data-filter")) break;
        badge = badge.parentNode;
      }
      if (!badge || badge === statsEl) return;

      var filter = badge.getAttribute("data-filter");

      if (activeFilter === filter) {
        activeFilter = null;
        viewer.removeAttribute("data-active-filter");
        badge.classList.remove("active");
        return;
      }

      var prev = statsEl.querySelector(".proton-log-stat.active");
      if (prev) prev.classList.remove("active");

      activeFilter = filter;
      viewer.setAttribute("data-active-filter", filter);
      badge.classList.add("active");

      var first = viewer.querySelector(
        '.proton-log-line[data-severity="' + filter + '"]',
      );
      if (first) first.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  }

  function captureNativeFilters(textarea, wrapper) {
    var parent = textarea.parentNode;
    if (!parent) return;

    var filterContainer = document.createElement("div");
    filterContainer.className = "proton-log-filters";
    var found = false;

    var filterSelector = [
      "#logFacilitySelect",
      "#logSeveritySelect",
      "#logTextFilter",
      "#scrollDownButton",
      "#scrollUpButton",
      "#invertLogFacilitySearch",
      "#invertLogSeveritySearch",
      "#invertLogTextSearch",
      "#invertLogRangeTime",
      "#logFromTime",
      "#logToTime",
      "#invertAscendingSort",
      "select.cbi-input-select",
      "input.cbi-input-text",
      "input.cbi-input-checkbox",
    ].join(", ");

    var sibling = textarea.previousElementSibling;
    var divsToMove = [];
    while (sibling) {
      var prev = sibling.previousElementSibling;
      if (sibling.tagName === "DIV" && sibling.querySelector(filterSelector)) {
        divsToMove.unshift(sibling); // prepend to keep order
        found = true;
      }
      sibling = prev;
    }

    if (!found) return;

    for (var i = 0; i < divsToMove.length; i++) {
      var div = divsToMove[i];

      var scrollBtnInDiv = div.querySelector(
        "#scrollDownButton, #scrollUpButton",
      );
      if (scrollBtnInDiv) {
        div.style.display = "none";
        continue;
      }

      div.removeAttribute("style");
      div.className = "proton-log-filter-row";

      var labels = div.querySelectorAll("label");
      for (var j = 0; j < labels.length; j++) {
        labels[j].removeAttribute("style");
        labels[j].classList.add("proton-log-filter-label");
      }

      var selects = div.querySelectorAll("select");
      for (var k = 0; k < selects.length; k++) {
        selects[k].removeAttribute("style");
        selects[k].classList.add("proton-log-filter-select");
      }

      var inputs = div.querySelectorAll("input");
      for (var m = 0; m < inputs.length; m++) {
        inputs[m].removeAttribute("style");
        if (inputs[m].type === "checkbox") {
          inputs[m].classList.add("proton-log-filter-checkbox");
        } else {
          inputs[m].classList.add("proton-log-filter-input");
        }
      }

      filterContainer.appendChild(div);
    }

    wrapper.insertBefore(filterContainer, wrapper.firstChild);
  }

  function processLogTextarea(textarea) {
    if (textarea.dataset.protonHighlighted === "done") return;
    var logContent = textarea.value;
    if (!logContent || !logContent.trim()) return;

    var wrapper = document.createElement("div");
    wrapper.className = "proton-log-wrapper";

    var result = parseLinesData(logContent);
    var gutterWidth = Math.max(String(result.parsed.length).length, 4);

    captureNativeFilters(textarea, wrapper);

    var tb = buildToolbar(result.stats, wrapper);
    wrapper.appendChild(tb.toolbar);

    var viewer = document.createElement("div");
    viewer.className = "proton-log-viewer";
    viewer.setAttribute("role", "log");
    viewer.setAttribute("aria-label", tr("Log viewer"));
    viewer.setAttribute("tabindex", "0");
    viewer.innerHTML = renderParsedLines(result.parsed, 0, gutterWidth);
    wrapper.appendChild(viewer);

    textarea.style.display = "none";
    textarea.style.visibility = "";
    textarea.style.height = "";
    textarea.style.overflow = "";
    textarea.dataset.protonHighlighted = "done";
    textarea.parentNode.insertBefore(wrapper, textarea.nextSibling);

    var nativeScrollBtns = ["scrollUpButton", "scrollDownButton"];
    for (var s = 0; s < nativeScrollBtns.length; s++) {
      var nBtn = document.getElementById(nativeScrollBtns[s]);
      if (nBtn && nBtn.parentNode && nBtn.parentNode !== wrapper) {
        nBtn.parentNode.style.display = "none";
      }
    }

    var wrapped = false;
    tb.wrapBtn.addEventListener("click", function () {
      wrapped = !wrapped;
      viewer.classList.toggle("proton-log-wrapped", wrapped);
      tb.wrapBtn.classList.toggle("active", wrapped);
    });

    var tsHidden = false;
    tb.tsBtn.addEventListener("click", function () {
      tsHidden = !tsHidden;
      viewer.classList.toggle("proton-log-hide-ts", tsHidden);
      tb.tsBtn.classList.toggle("active", tsHidden);
    });

    tb.copyBtn.addEventListener("click", function () {
      var text = textarea.value || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          showBtnFeedback(tb.copyBtn, "✓");
        });
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.cssText = "position:fixed;left:-9999px;top:-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        showBtnFeedback(tb.copyBtn, "✓");
      }
    });

    tb.dlBtn.addEventListener("click", function () {
      var text = textarea.value || "";
      var pageType = textarea.id === "syslog" ? "syslog" : "dmesg";
      var now = new Date();
      var dateStr =
        now.getFullYear() +
        String(now.getMonth() + 1).padStart(2, "0") +
        String(now.getDate()).padStart(2, "0") +
        "_" +
        String(now.getHours()).padStart(2, "0") +
        String(now.getMinutes()).padStart(2, "0");
      var filename = pageType + "_" + dateStr + ".txt";
      var blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showBtnFeedback(tb.dlBtn, "✓");
    });

    var isFullscreen = false;
    tb.fsBtn.addEventListener("click", function () {
      isFullscreen = !isFullscreen;
      wrapper.classList.toggle("proton-log-fullscreen", isFullscreen);
      document.body.classList.toggle("proton-log-fs-active", isFullscreen);
      tb.fsBtn.classList.toggle("active", isFullscreen);
      tb.fsBtn.innerHTML = isFullscreen ? "✕" : "⛶";
      tb.fsBtn.title = isFullscreen
        ? tr("Exit Fullscreen") + " (Esc)"
        : tr("Fullscreen Mode") + " (F11)";
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isFullscreen) {
        isFullscreen = false;
        wrapper.classList.remove("proton-log-fullscreen");
        document.body.classList.remove("proton-log-fs-active");
        tb.fsBtn.classList.remove("active");
        tb.fsBtn.innerHTML = "⛶";
        tb.fsBtn.title = tr("Fullscreen Mode");
      }
    });

    var keyboardHandler = function (e) {
      if (!document.contains(wrapper)) {
        document.removeEventListener("keydown", keyboardHandler);
        return;
      }

      var target = e.target;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      var handled = false;

      if ((e.ctrlKey || e.metaKey) && e.key === "c") {
        var selection = window.getSelection();
        if (!selection || selection.toString().length === 0) {
          e.preventDefault();
          tb.copyBtn.click();
          handled = true;
        }
      }

      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        tb.dlBtn.click();
        handled = true;
      }

      if (e.key === "Home") {
        e.preventDefault();
        viewer.scrollTo({ top: 0, behavior: "smooth" });
        handled = true;
      }

      if (e.key === "End") {
        e.preventDefault();
        viewer.scrollTo({ top: viewer.scrollHeight, behavior: "smooth" });
        handled = true;
      }

      if (e.key === "F11") {
        e.preventDefault();
        tb.fsBtn.click();
        handled = true;
      }

      if (e.key === "w" || e.key === "W") {
        e.preventDefault();
        tb.wrapBtn.click();
        handled = true;
      }

      if (e.key === "t" || e.key === "T") {
        e.preventDefault();
        tb.tsBtn.click();
        handled = true;
      }

      if (e.key === "Escape") {
        if (isFullscreen) {
          isFullscreen = false;
          wrapper.classList.remove("proton-log-fullscreen");
          document.body.classList.remove("proton-log-fs-active");
          tb.fsBtn.classList.remove("active");
          tb.fsBtn.innerHTML = "⛶";
          tb.fsBtn.title = tr("Fullscreen Mode") + " (F11)";
          handled = true;
        } else {
          var activeFilter = viewer.getAttribute("data-active-filter");
          if (activeFilter) {
            e.preventDefault();
            viewer.removeAttribute("data-active-filter");
            var activeBadge = statsEl.querySelector(".proton-log-stat.active");
            if (activeBadge) activeBadge.classList.remove("active");
            handled = true;
          }
        }
      }

      if (handled && e.key !== "Escape") {
        showShortcutFeedback(e.key);
      }
    };

    document.addEventListener("keydown", keyboardHandler);

    function showShortcutFeedback(key) {
      var feedback = document.createElement("div");
      feedback.className = "proton-log-shortcut-feedback";
      feedback.textContent = "⌨ " + key.toUpperCase();
      document.body.appendChild(feedback);
      setTimeout(function () {
        if (feedback.parentNode) feedback.parentNode.removeChild(feedback);
      }, 1000);
    }

    function showBtnFeedback(btn, text) {
      var orig = btn.innerHTML;
      btn.innerHTML = text;
      btn.classList.add("proton-log-btn-ok");
      setTimeout(function () {
        btn.innerHTML = orig;
        btn.classList.remove("proton-log-btn-ok");
      }, 1200);
    }

    tb.topBtn.addEventListener("click", function () {
      viewer.scrollTo({ top: 0, behavior: "smooth" });
    });
    tb.bottomBtn.addEventListener("click", function () {
      viewer.scrollTo({ top: viewer.scrollHeight, behavior: "smooth" });
    });

    var scrollBtn = document.getElementById("scrollDownButton");
    if (scrollBtn) {
      scrollBtn.addEventListener("click", function () {
        viewer.scrollTo({ top: viewer.scrollHeight, behavior: "smooth" });
      });
    }

    var statsEl = tb.toolbar.querySelector(".proton-log-stats");
    attachFilterHandlers(statsEl, viewer);

    var autoScroll = true;
    var scrollRafPending = false;
    viewer.addEventListener(
      "scroll",
      function () {
        if (scrollRafPending) return;
        scrollRafPending = true;
        requestAnimationFrame(function () {
          scrollRafPending = false;
          var atBottom =
            viewer.scrollHeight - viewer.scrollTop - viewer.clientHeight < 40;
          autoScroll = atBottom;
          tb.bottomBtn.classList.toggle("proton-log-btn-pulse", !atBottom);
        });
      },
      { passive: true },
    );

    var lastContent = logContent;
    var currentParsedCount = result.parsed.length;
    var currentStats = {};
    for (var _sk in result.stats) currentStats[_sk] = result.stats[_sk];

    function _refreshStats(stats) {
      if (!statsEl) return;
      var af = viewer.getAttribute("data-active-filter");
      statsEl.innerHTML = buildStatsHtml(stats);
      if (af) {
        var ab = statsEl.querySelector(
          '.proton-log-stat[data-filter="' + af + '"]',
        );
        if (ab) ab.classList.add("active");
      }
    }

    var pollInterval = setInterval(function () {
      if (!document.contains(textarea)) {
        clearInterval(pollInterval);
        return;
      }
      var newContent = textarea.value;
      if (newContent === lastContent) return;

      var appended = false;
      if (newContent.length > lastContent.length) {
        if (newContent.substring(0, lastContent.length) === lastContent) {
          var newPart = newContent.substring(lastContent.length);
          var appendData = parseLinesData(newPart);
          if (appendData.parsed.length > 0) {
            var newGW = Math.max(
              String(currentParsedCount + appendData.parsed.length).length,
              4,
            );
            if (newGW <= gutterWidth) {
              var frag = document.createDocumentFragment();
              var temp = document.createElement("div");
              temp.innerHTML = renderParsedLines(
                appendData.parsed,
                currentParsedCount,
                gutterWidth,
              );
              while (temp.firstChild) frag.appendChild(temp.firstChild);
              viewer.appendChild(frag);
              currentParsedCount += appendData.parsed.length;
              for (var _k in appendData.stats)
                currentStats[_k] += appendData.stats[_k];
              _refreshStats(currentStats);
              appended = true;
            }
          } else {
            appended = true; // whitespace-only append
          }
        }
      }

      if (!appended) {
        var fullData = parseLinesData(newContent);
        currentParsedCount = fullData.parsed.length;
        gutterWidth = Math.max(String(currentParsedCount).length, 4);
        viewer.innerHTML = renderParsedLines(fullData.parsed, 0, gutterWidth);
        currentStats = {};
        for (var _fk in fullData.stats) currentStats[_fk] = fullData.stats[_fk];
        _refreshStats(currentStats);
      }

      lastContent = newContent;
      if (autoScroll) {
        viewer.scrollTop = viewer.scrollHeight;
      }
    }, 2000);
  }

  function initLogHighlighting() {
    if (localStorage.getItem("proton-log-highlight") === "false") {
      var hiddenTAs = document.querySelectorAll("textarea[readonly]");
      for (var h = 0; h < hiddenTAs.length; h++) {
        hiddenTAs[h].setAttribute("data-proton-visible", "");
      }
      return;
    }

    var dataPage = document.body.dataset.page || "";
    var isLogPage =
      dataPage.indexOf("logs") !== -1 ||
      dataPage.indexOf("syslog") !== -1 ||
      dataPage.indexOf("dmesg") !== -1;
    if (!isLogPage) return;

    var selectors = [
      "textarea#syslog",
      "textarea#dmesg",
      'textarea[id*="syslog"]',
      'textarea[id*="dmesg"]',
      "textarea[readonly][wrap=off]",
    ];
    var textareas = document.querySelectorAll(selectors.join(", "));
    for (var i = 0; i < textareas.length; i++) {
      processLogTextarea(textareas[i]);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLogHighlighting);
  } else {
    initLogHighlighting();
  }
  window.addEventListener("load", initLogHighlighting);

  var logPageObserver = new MutationObserver(function (mutations) {
    for (var i = 0; i < mutations.length; i++) {
      if (mutations[i].attributeName === "data-page") {
        setTimeout(initLogHighlighting, 50);
        syncLogContentObserver();
        break;
      }
    }
  });
  logPageObserver.observe(document.body, {
    attributes: true,
    attributeFilter: ["data-page"],
  });

  var contentDebounce = null;
  var contentLogObserver = new MutationObserver(function (mutations) {
    var first = mutations[0] && mutations[0].target;
    var node = first;
    while (node && node !== document.body) {
      if (node.classList && node.classList.contains("proton-log-wrapper"))
        return;
      node = node.parentNode;
    }

    clearTimeout(contentDebounce);
    contentDebounce = setTimeout(function () {
      var dp = document.body.dataset.page || "";
      if (
        dp.indexOf("logs") !== -1 ||
        dp.indexOf("syslog") !== -1 ||
        dp.indexOf("dmesg") !== -1
      ) {
        initLogHighlighting();
      }
    }, 50);
  });

  var logContentAttached = false;

  function syncLogContentObserver() {
    var dp = document.body.dataset.page || "";
    var want =
      dp.indexOf("logs") !== -1 ||
      dp.indexOf("syslog") !== -1 ||
      dp.indexOf("dmesg") !== -1;
    if (want === logContentAttached) return;
    logContentAttached = want;
    if (want)
      contentLogObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    else contentLogObserver.disconnect();
  }

  syncLogContentObserver();

  window.addEventListener(
    "pagehide",
    function () {
      logPageObserver.disconnect();
      contentLogObserver.disconnect();
      clearTimeout(contentDebounce);
    },
    { once: true },
  );
})();

(function () {
  "use strict";

  function tr(key) {
    if (typeof window.protonT === "function") {
      return window.protonT(key);
    }
    return key;
  }

  function initRebootConfirmation() {
    const dataPage = document.body.dataset.page;
    if (dataPage !== "admin-system-reboot") {
      return;
    }

    if (typeof L === "undefined" || !L.ui) {
      setTimeout(initRebootConfirmation, 100);
      return;
    }

    const rebootButton = document.querySelector(
      'body[data-page="admin-system-reboot"] .cbi-button-action, body[data-page="admin-system-reboot"] .cbi-button-apply',
    );

    if (!rebootButton || rebootButton.dataset.protonConfirm === "attached") {
      return;
    }

    rebootButton.dataset.protonConfirm = "attached";

    if (L.ui && L.ui.changes && typeof L.ui.changes.apply === "function") {
      const originalApply = L.ui.changes.apply;
      L.ui.changes.apply = function () {
        if (document.body.dataset.page === "admin-system-reboot") {
          showRebootConfirmation(originalApply, this, arguments);
          return Promise.resolve();
        }
        return originalApply.apply(this, arguments);
      };
    }

    rebootButton.addEventListener(
      "click",
      function (e) {
        if (rebootButton.dataset.protonConfirm === "executing") {
          return;
        }

        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();

        showRebootConfirmation(function () {
          rebootButton.dataset.protonConfirm = "executing";
          setTimeout(function () {
            rebootButton.click();
            setTimeout(function () {
              rebootButton.dataset.protonConfirm = "attached";
            }, 1000);
          }, 50);
        });
      },
      true,
    ); // Use capture phase to intercept before LuCI handlers

    function showRebootConfirmation(executeCallback, context, args) {
      const overlay = document.createElement("div");
      overlay.className = "proton-reboot-modal-overlay";
      overlay.style.cssText =
        "position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.6); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); z-index: 10000; display: flex; align-items: center; justify-content: center; animation: fadeIn 0.2s ease;";

      const modal = document.createElement("div");
      modal.className = "proton-reboot-modal";

      const header = document.createElement("div");
      header.style.cssText =
        "display: flex; align-items: center; gap: 12px; margin-bottom: 16px;";
      header.innerHTML =
        '<span style="font-size: 28px;">⚠️</span><h3 style="margin: 0; font-size: 1.3rem; color: var(--proton-fg);">' +
        tr("Confirm Reboot") +
        "</h3>";
      modal.appendChild(header);

      const body = document.createElement("div");
      body.style.cssText = "margin-bottom: 24px;";
      body.innerHTML =
        '<p style="margin: 0 0 12px; color: var(--proton-fg); font-size: 1rem; line-height: 1.6;">' +
        tr("Are you sure you want to reboot the system?") +
        '</p><p style="margin: 0; color: var(--proton-muted); font-size: 0.9rem; line-height: 1.5;">' +
        tr(
          "This action will restart your router and temporarily interrupt network connectivity.",
        ) +
        "</p>";
      modal.appendChild(body);

      const footer = document.createElement("div");
      footer.style.cssText =
        "display: flex; gap: 12px; justify-content: flex-end;";

      const escHandler = function (e) {
        if (e.key === "Escape") {
          closeModal();
        }
      };
      document.addEventListener("keydown", escHandler);

      function closeModal() {
        document.removeEventListener("keydown", escHandler);
        overlay.style.animation = "fadeOut 0.2s ease";
        setTimeout(function () {
          if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        }, 200);
      }

      const cancelBtn = document.createElement("button");
      cancelBtn.className = "cbi-button cbi-button-neutral";
      cancelBtn.textContent = tr("Cancel");
      cancelBtn.style.cssText = "padding: 10px 24px; min-width: 100px;";
      cancelBtn.addEventListener("click", closeModal);
      footer.appendChild(cancelBtn);

      const confirmBtn = document.createElement("button");
      confirmBtn.className = "cbi-button cbi-button-negative";
      confirmBtn.innerHTML = "⭮ " + tr("Reboot Now");
      confirmBtn.style.cssText =
        "padding: 10px 24px; min-width: 120px; background: #e53e3e !important; border-color: #e53e3e !important; color: #fff !important;";

      var isSubmitting = false;
      confirmBtn.addEventListener("click", function () {
        if (isSubmitting) return;
        isSubmitting = true;

        confirmBtn.disabled = true;
        confirmBtn.style.opacity = "0.6";
        confirmBtn.style.cursor = "not-allowed";

        document.removeEventListener("keydown", escHandler);
        overlay.style.animation = "fadeOut 0.2s ease";
        setTimeout(function () {
          if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        }, 200);

        setTimeout(function () {
          if (executeCallback) {
            if (context && args) {
              executeCallback.apply(context, args);
            } else {
              executeCallback();
            }
          }
        }, 250);
      });
      footer.appendChild(confirmBtn);

      modal.appendChild(footer);
      overlay.appendChild(modal);
      document.body.appendChild(overlay);

      overlay.addEventListener("click", function (e) {
        if (e.target === overlay) {
          closeModal();
        }
      });

      setTimeout(function () {
        confirmBtn.focus();
      }, 100);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRebootConfirmation);
  } else {
    initRebootConfirmation();
  }

  const rebootObserver = new MutationObserver(function (mutations) {
    for (let i = 0; i < mutations.length; i++) {
      if (mutations[i].attributeName === "data-page") {
        setTimeout(initRebootConfirmation, 50);
        syncButtonObserver();
        break;
      }
    }
  });
  rebootObserver.observe(document.body, {
    attributes: true,
    attributeFilter: ["data-page"],
  });

  const buttonObserver = new MutationObserver(function () {
    if (document.body.dataset.page === "admin-system-reboot") {
      initRebootConfirmation();
    }
  });

  let buttonObserverAttached = false;

  function syncButtonObserver() {
    const want = document.body.dataset.page === "admin-system-reboot";
    if (want === buttonObserverAttached) return;
    buttonObserverAttached = want;
    if (want)
      buttonObserver.observe(document.body, { childList: true, subtree: true });
    else buttonObserver.disconnect();
  }

  syncButtonObserver();

  window.addEventListener(
    "pagehide",
    function () {
      rebootObserver.disconnect();
      buttonObserver.disconnect();
    },
    { once: true },
  );
})();

(function () {
  "use strict";

  function fixDashboardSectionBackgrounds() {
    var page = document.body.dataset.page || "";
    if (page.indexOf("admin-dashboard") !== 0) return;

    var sections = document.querySelectorAll(".cbi-section");
    for (var i = 0; i < sections.length; i++) {
      var el = sections[i];
      var inlineStyle = el.getAttribute("style") || "";
      if (
        inlineStyle &&
        /--proton-bg\b/.test(inlineStyle) &&
        !/--proton-bg-/.test(inlineStyle)
      ) {
        el.style.background = "var(--proton-bg-secondary)";
        el.style.borderColor = "var(--proton-border)";
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      fixDashboardSectionBackgrounds,
    );
  } else {
    fixDashboardSectionBackgrounds();
  }

  var dashBgObserver = new MutationObserver(function (mutations) {
    for (var i = 0; i < mutations.length; i++) {
      if (mutations[i].attributeName === "data-page") {
        setTimeout(fixDashboardSectionBackgrounds, 100);
        syncDashContentObserver();
        break;
      }
    }
  });
  dashBgObserver.observe(document.body, {
    attributes: true,
    attributeFilter: ["data-page"],
  });

  var dashContentObserver = new MutationObserver(function () {
    var page = document.body.dataset.page || "";
    if (page.indexOf("admin-dashboard") === 0) {
      fixDashboardSectionBackgrounds();
    }
  });

  var dashContentAttached = false;

  function syncDashContentObserver() {
    var want =
      (document.body.dataset.page || "").indexOf("admin-dashboard") === 0;
    if (want === dashContentAttached) return;
    dashContentAttached = want;
    if (want)
      dashContentObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    else dashContentObserver.disconnect();
  }

  syncDashContentObserver();

  window.addEventListener(
    "pagehide",
    function () {
      dashBgObserver.disconnect();
      dashContentObserver.disconnect();
    },
    { once: true },
  );
})();

(function () {
  "use strict";

  function isSSClashPage() {
    var page = document.body.dataset.page || "";
    return page.indexOf("ssclash") !== -1 || page.indexOf("mihomo") !== -1;
  }

  function isDark() {
    return document.documentElement.getAttribute("data-theme") !== "light";
  }

  var BORDER_ACCENT = {
    "#0066cc": "var(--proton-accent)",
    "rgb(0, 102, 204)": "var(--proton-accent)",
  };

  var BG_ACCENT = {
    "#f0f8ff": "rgba(var(--proton-accent-rgb), 0.10)",
    "rgb(240, 248, 255)": "rgba(var(--proton-accent-rgb), 0.10)",
    "#e6f3ff": "rgba(var(--proton-accent-rgb), 0.08)",
    "rgb(230, 243, 255)": "rgba(var(--proton-accent-rgb), 0.08)",
  };

  var BG_DARK = {
    white: "var(--proton-bg-secondary)",
    "#fff": "var(--proton-bg-secondary)",
    "rgb(255, 255, 255)": "var(--proton-bg-secondary)",
    "#f9f9f9": "var(--proton-bg-secondary)",
    "rgb(249, 249, 249)": "var(--proton-bg-secondary)",
    "#f8f9fa": "var(--proton-bg-secondary)",
    "rgb(248, 249, 250)": "var(--proton-bg-secondary)",
    "#f8f8f8": "var(--proton-bg-secondary)",
    "rgb(248, 248, 248)": "var(--proton-bg-secondary)",
    "#f8fff8": "rgba(40, 167, 69, 0.13)",
    "rgb(248, 255, 248)": "rgba(40, 167, 69, 0.13)",
    "#e8f5e8": "rgba(40, 167, 69, 0.15)",
    "rgb(232, 245, 232)": "rgba(40, 167, 69, 0.15)",
    "#f0fff0": "rgba(40, 167, 69, 0.13)",
    "rgb(240, 255, 240)": "rgba(40, 167, 69, 0.13)",
    "#fff3cd": "rgba(255, 193, 7, 0.14)",
    "rgb(255, 243, 205)": "rgba(255, 193, 7, 0.14)",
  };

  var COLOR_DARK = {
    "rgb(31, 41, 55)": "var(--proton-fg)",
    "rgb(55, 65, 81)": "var(--proton-fg)",
    "rgb(75, 85, 99)": "var(--proton-muted)",
    "rgb(107, 114, 128)": "var(--proton-muted)",
    "rgb(133, 100, 4)": "#e9c46a",
    "rgb(21, 87, 36)": "#6fcf97",
  };

  var BORDER_DARK = {
    "rgb(221, 221, 221)": "var(--proton-border)",
    "rgb(204, 204, 204)": "var(--proton-border)",
  };

  function patchEl(el) {
    if (!el || !el.style) return;
    var s = el.style;

    var bc = s.borderColor;
    if (bc && BORDER_ACCENT[bc] !== undefined) {
      s.setProperty("border-color", BORDER_ACCENT[bc]);
    }

    var bg = s.backgroundColor;
    if (bg && BG_ACCENT[bg] !== undefined) {
      s.setProperty("background-color", BG_ACCENT[bg]);
      bg = null; // skip BG_DARK check for this element
    }

    if (!isDark()) return;

    if (bg === null) bg = s.backgroundColor;
    if (bg && BG_DARK[bg] !== undefined) {
      s.backgroundColor = BG_DARK[bg];
    }

    var col = s.color;
    if (col && COLOR_DARK[col] !== undefined) {
      s.color = COLOR_DARK[col];
    }

    bc = s.borderColor;
    if (bc && BORDER_DARK[bc] !== undefined) {
      s.borderColor = BORDER_DARK[bc];
    }

    var blc = s.borderLeftColor;
    if (blc && BORDER_DARK[blc] !== undefined) {
      s.borderLeftColor = BORDER_DARK[blc];
    }
  }

  function patchAll() {
    var root = document.getElementById("maincontent") || document.body;
    var els = root.querySelectorAll("[style]");
    for (var i = 0; i < els.length; i++) {
      patchEl(els[i]);
    }
  }

  var styleObs = null;

  function startObs() {
    if (styleObs) return;
    var root = document.getElementById("maincontent") || document.body;
    styleObs = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        if (m.type === "attributes") {
          patchEl(m.target);
        } else if (m.type === "childList") {
          for (var j = 0; j < m.addedNodes.length; j++) {
            var node = m.addedNodes[j];
            if (node.nodeType !== 1) continue;
            patchEl(node);
            var ch = node.querySelectorAll("[style]");
            for (var k = 0; k < ch.length; k++) patchEl(ch[k]);
          }
        }
      }
    });
    styleObs.observe(root, {
      attributes: true,
      attributeFilter: ["style"],
      childList: true,
      subtree: true,
    });
  }

  function stopObs() {
    if (styleObs) {
      styleObs.disconnect();
      styleObs = null;
    }
  }

  function onPageChange() {
    if (isSSClashPage()) {
      startObs();
      setTimeout(patchAll, 100);
    } else {
      stopObs();
    }
  }

  function init() {
    if (!isSSClashPage()) return;
    startObs();
    patchAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  window.addEventListener("load", function () {
    if (isSSClashPage()) {
      patchAll();
    }
  });

  var ssNavObs = new MutationObserver(function (mutations) {
    for (var i = 0; i < mutations.length; i++) {
      if (mutations[i].attributeName === "data-page") {
        setTimeout(onPageChange, 50);
        return;
      }
    }
  });
  ssNavObs.observe(document.body, {
    attributes: true,
    attributeFilter: ["data-page"],
  });

  var ssThemeObs = new MutationObserver(function (mutations) {
    for (var i = 0; i < mutations.length; i++) {
      if (mutations[i].attributeName === "data-theme") {
        if (isSSClashPage()) setTimeout(patchAll, 50);
        return;
      }
    }
  });
  ssThemeObs.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  window.addEventListener(
    "pagehide",
    function () {
      ssNavObs.disconnect();
      ssThemeObs.disconnect();
      stopObs();
    },
    { once: true },
  );
})();

(function () {
  "use strict";

  function shortNum(x) {
    return String(Math.round(x * 100) / 100);
  }

  function buildLabel(t) {
    var pct = t.match(/(\d+(?:\.\d+)?)\s*%/);
    var nums = t.match(/(\d+(?:\.\d+)?)\s*(?:MiB|GiB|KiB|TiB|B)\b/g) || [];
    var used = nums[0] ? nums[0].replace(/\s+/g, " ") : "";
    var total = nums[1] ? nums[1].replace(/\s+/g, " ") : "";
    var label = pct ? pct[1] + "%" : "";
    if (used && total) {
      label += (label ? " · " : "") + used + "/" + total;
    } else if (used) {
      label += (label ? " · " : "") + used;
    }
    return label || t;
  }

  function updateBar(bar) {
    var t = bar.getAttribute("title") || "";
    if (!t) return;
    var w = bar.clientWidth;
    if (!w) return;
    var label = null;
    if (w < 430) {
      var nums = t.match(/(\d+(?:\.\d+)?)\s*(MiB|GiB|KiB|TiB|B)\b/g) || [];
      var used = nums[0] ? nums[0].split(/\s+/) : null;
      var total = nums[1] ? nums[1].split(/\s+/) : null;
      if (used && total && used[1] === total[1]) {
        label = shortNum(+used[0]) + "/" + shortNum(+total[0]) + " " + used[1];
      } else if (used) {
        label = shortNum(+used[0]) + " " + used[1];
      }
    } else if (w < 640) {
      label = buildLabel(t);
    }
    if (label) {
      if (bar.getAttribute("data-label") !== label)
        bar.setAttribute("data-label", label);
    } else if (bar.hasAttribute("data-label")) {
      bar.removeAttribute("data-label");
    }
  }

  function updateAll() {
    var bars = document.querySelectorAll(".cbi-progressbar[title]");
    for (var i = 0; i < bars.length; i++) updateBar(bars[i]);
  }

  var raf = 0;
  function schedule() {
    clearTimeout(raf);
    raf = setTimeout(function () {
      raf = 0;
      updateAll();
    }, 120);
  }

  function onNewPage() {
    setTimeout(updateAll, 250);
    setTimeout(updateAll, 1200);
  }

  function init() {
    updateAll();
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (
          m.type === "attributes" &&
          m.target.classList &&
          m.target.classList.contains("cbi-progressbar")
        ) {
          updateBar(m.target);
        } else {
          schedule();
          return;
        }
      }
    });

    var barObserverAttached = false;
    function syncProgressBarObserver() {
      var dp = document.body.dataset.page || "";
      var want = dp.indexOf("system-software") !== -1;
      if (want === barObserverAttached) return;
      barObserverAttached = want;
      if (want) {
        mo.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["title"],
        });
        updateAll();
      } else {
        mo.disconnect();
      }
    }
    syncProgressBarObserver();

    window.addEventListener("resize", schedule);
    var navObs = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        if (muts[i].attributeName === "data-page") {
          syncProgressBarObserver();
          onNewPage();
          return;
        }
      }
    });
    navObs.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-page"],
    });
    window.addEventListener("load", updateAll);

    window.addEventListener(
      "pagehide",
      function () {
        mo.disconnect();
        navObs.disconnect();
        window.removeEventListener("resize", schedule);
        clearTimeout(raf);
      },
      { once: true },
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
