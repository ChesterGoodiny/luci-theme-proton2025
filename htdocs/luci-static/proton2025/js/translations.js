/**
 * Proton2025 Theme - Translation runtime
 * Copyright 2025-2026 ChesterGoodiny
 * Licensed under the Apache License, Version 2.0
 * See LICENSE and NOTICE for details.
 *
 * v1.5.29: per-locale strings moved to XX-xx.js (loaded on demand from header.ut).
 * This file keeps only the language detection + lookup runtime; the active
 * locale file assigns a FLAT window.ProtonTranslations map used by protonT().
 */

window.protonGetLang = function () {
  if (!window._protonLangCache) {
    const body = document.body;
    const classLang = body && typeof body.className === "string"
      ? body.className.match(/\blang_([a-z0-9_-]+)\b/i)?.[1]
      : "";
    const raw = (body && (body.dataset.protonLocale || body.dataset.protonMissingLocale || body.dataset.lang)) ||
      classLang || document.documentElement?.lang ||
      document.querySelector('meta[name="language"]')?.content || "en";
    const normalized = String(raw).toLowerCase().replace(/_/g, "-");
    const parts = normalized.split("-");
    window._protonLangCache = parts[0] === "zh"
      ? (/^zh-(tw|hk|mo|hant)(-|$)/.test(normalized) ? "zh-tw" : "zh-cn")
      : parts[0];
  }

  return window._protonLangCache;
};

window.protonT = function (key) {
  if (window.ProtonTranslations && window.ProtonTranslations[key]) {
    return window.ProtonTranslations[key];
  }
  return key;
};
