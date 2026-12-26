# Changelog

All notable changes to luci-theme-proton2025. Source of truth: GitHub Releases.

## [1.5.0.3]

## Language pack consent

- Proton2025 now asks before downloading, installing or updating a language pack. Signing in, changing the LuCI language or upgrading the theme no longer starts a background installation. English remains available without a language pack.
- The confirmation dialog uses the selected LuCI language for all ten supported translations, even before the pack is installed. It follows the theme colors and corner radius and fits narrow screens.
- **Install** confirms one installation. **Later** hides the prompt for this tab session. **Don't ask again** hides it for this language in this browser. You can reopen the prompt from **Tools > Language pack**.
- The router rejects installation requests from older cached pages that omit confirmation. The shell installer installs only the theme. To include a translation in a preview build, pass its language code explicitly, for example `sh install-preview.sh fr`.

## [1.5.0.2]

## Languages and search

- English stays in the theme. Russian, Ukrainian, Italian, Polish, Simplified Chinese and Traditional Chinese now join German, Spanish, French and Portuguese as separate packages.
- After login, LuCI fetches the matching translation for the installed theme version. If the download fails, English remains available. Offline users can install the matching language package from this release.
- Search now uses the same language packages as the rest of the theme.

## Overview and routing

- Collapse individual Overview sections on OpenWrt 24.10. The browser remembers which sections you closed. On 25.12 the theme styles LuCI's own controls. Both follow the theme's corner radius setting.
- Routing tables adapt to narrower panels with the sidebar open. Long IPv6 prefixes wrap within their cells (#71).

## Package manager

- Fixed package counts for APK JSON lists (PR #141 by @SanzarRehman). Counters and shortcuts now stay on the package page and ignore outdated responses.
- Package columns adjust to the available space. Loading and empty messages are centered (#139, #140).
- Local uploads are isolated by session. Installing an untrusted APK requires explicit confirmation.

## Removal

- Removing the package now clears Proton2025 from the LuCI theme selector and switches to an available fallback theme if Proton2025 was active (#75). Export your settings before uninstalling. Upgrades keep your settings.
- The uninstall script now handles all ten language packages and removes the package manager RPC module.

## [1.5.0.1]

## Interface and navigation

- Theme settings are grouped into Appearance, Layout, Features and Tools. Presets preserve UI density. Choose Comfortable or Compact in Appearance.
- Breadcrumbs appear only with sidebar navigation.
- The search index activity log uses compact rows and English messages across all interface languages.

## Language packages and updates

- German, Spanish, French and Portuguese ship as separate packages. The installer and LuCI fetch the active translation for the installed release. English is available offline when a translation is missing.
- Tools shows the optional dictionary version, size and installation status. Retry a failed download immediately.
- Language packages use a separate directory so older themes can restore their bundled dictionaries without file conflicts.
- Preview builds skip stable updates. The updater recognizes release candidates and four-part versions.

## [1.5.0]

## Changes in version 1.5.0

## Features

- **Appearance presets** (PR #132 — @cergo666)
  - Choose Proton Default, Dark Minimal, Frosted Light or Compact Pro to change the theme mode, accent, transparency, corner radius, spacing and blur together.
  - Switch between comfortable and compact spacing, or adjust the blur on translucent panels from 0 to 24 px.
  - Save custom CSS on the router so your overrides travel with your configuration backups.

- **Quick actions in search** (PR #130 — @cergo666)
  - Press `Ctrl+K` or `⌘K` and type `>` to list all six actions. Type a keyword to narrow the results.
  - Cycle the theme mode, toggle the sidebar or switch compact spacing on and off.
  - Open theme settings, search index tools or the System → Reboot page. Opening the reboot page leaves the router running.

- **Mobile navigation** (PR #131 — @cergo666)
  - At 800 px and below, the bottom bar puts Overview, Interfaces, Wireless, System and Menu within reach. If Wireless is unavailable, the third shortcut opens Firewall or Routes.
  - The bar accounts for the phone’s bottom safe area. Turn it off under Layout → Mobile Bottom Bar.
  - Wireless and device lists fit narrow screens more easily, with revised table cards and room for row actions.

- **Desktop layout and breadcrumbs** (PRs #121 and #129)
  - On screens wider than 1240 px, use the header button to switch between fixed and full page width. The choice syncs with the router’s theme settings.
  - Breadcrumbs above the page content show where you are in LuCI and link back to available parent pages.

## Fixes

- **Firefox** — Theme changes now enter the settings save queue. Interface zoom uses font scaling on Gecko browsers.
- **Menus** — Long submenus scroll instead of being clipped. Switching back to the top menu restores the header controls, and resizing to a mobile layout restores the menu button.
- **Package Manager** — The free space indicator uses LuCI’s reported value when available. Otherwise it converts used and total space to the same unit before subtracting. This fixes negative values when LuCI mixes MiB and GiB (#133, #134).
- **Login and permissions** — Fixed a flash of the wrong theme on the light login screen. The router validates uploaded logo data and requires write access to reset temperature peaks.
- **Page navigation** — The browser tab title and File Manager styles now follow page changes without a full reload.
- **Search** — Quick actions use the search module’s translation function so a missing helper no longer prevents indexing.
- **Installation and updates** — The installer tries `wget` and `curl` and can install `curl` when needed. The built-in updater uses a package lock during installation. The removal script skips theme cleanup when the package manager sets `PKG_UPGRADE=1`.

## Notes

- **Upgrading from 1.4.6** — If LuCI switches to Bootstrap during the upgrade, select Proton2025 again under System → System → Language and Style and save the change.

## Translations

- Added the fixed-width button label across the bundled translations. New appearance, quick action and mobile navigation labels are available in English and Russian.

## Build

- Removed a duplicate `menuconfig` entry when the theme is included as an OpenWrt feed.
- The IPK build uses Ubuntu 24.04 for the OpenWrt 23.05 SDK. The APK build follows `ubuntu-latest`.
- Added regression tests for disk space calculations and quick action indexing.

## Authors

- @ChesterGoodiny — theme creator and maintainer, release integration and build fixes
- @cergo666 — navigation, appearance, quick actions, Firefox zoom, login, updates and feed integration
- @DoubleThePsycho — page width toggle, Firefox settings sync and responsive header controls
- @frenzydrive — installer download fallback
- @BalderSKY — Package Manager disk space calculation and regression tests

## Thanks to earlier contributors

These contributions shipped in earlier releases and remain part of the project's history.

- @228peace — Load Average detection, font loading for CJK locales and Traditional Chinese translations (#114, #115, #116)
- @fildunsky — login branding, background patterns, widget support and layout fixes (#50, #51, #64, #68, among others)
- @zcluo — corrected whitespace in the Makefile version string (#49)
- @smalleaves — README improvements (#10)

## Pull Requests

- #120 — Add downloader fallback and automatic curl installation (@frenzydrive)
- #121 — Switch between fixed and full page width from the header (@DoubleThePsycho)
- #122 — Restore settings saves in Firefox (@DoubleThePsycho)
- #123 — Restore header controls and the mobile menu button after layout changes (@DoubleThePsycho)
- #124 — Avoid duplicate menuconfig entries in feed builds (@cergo666)
- #125 — Make long submenus scrollable (@cergo666)
- #126 — Use font scaling for interface zoom in Firefox (@cergo666)
- #127 — Fix light mode on login, validate logos and update access permissions (@cergo666)
- #128 — Synchronize File Manager styles and page titles, and lock package installation (@cergo666)
- #129 — Add page breadcrumbs (@cergo666)
- #130 — Add quick actions to search (@cergo666)
- #131 — Add mobile navigation and improve responsive tables (@cergo666)
- #132 — Add appearance presets, spacing, blur and custom CSS (@cergo666)
- #134 — Calculate free disk space across different units (@BalderSKY)
- #135 — Integrate appearance, search and mobile navigation changes and fix quick action translations (@ChesterGoodiny)

---

## [1.4.6]

## Changes in version 1.4.6

## Features

- **Network table actions**: Wireless, Interfaces and Devices share compact action icons, consistent hover and keyboard focus states, and larger touch targets on touch devices.
  - Action icons keep their layout when LuCI redraws rows after a network action.
  - Device settings reset uses a dedicated reset icon.
  - Inline actions stay flat in light mode, and desktop interface actions stay on one row.
- **Startup and Processes actions**: Use the same compact icons for row actions. Startup status, Save and force termination keep their text labels.
- **Sensitive actions**: Network, Startup and Processes row actions that can interrupt service or remove configuration ask for confirmation, with Cancel focused by default.

- **Package Manager page redesign** (System → Software)
  - New page scaffolding `css/pages/cascade-package-manager.css` + `js/package-manager-header.js`: the stock LuCI header block is rearranged via DOM script, not templates, so the page keeps working on stock LuCI as fallback
  - Desktop: single header card with compact status chips (installed/available counts, disk usage), redesigned "Update lists…" / "Upload Package…" actions with inline SVG icons
  - Mobile: dedicated layout at the 720px breakpoint — stacked header, full-width action rows, no horizontal scrolling
  - Integrated with the theme-settings tabs and the Auto/Light/Dark theme mode; decorations follow the current theme and clean up after themselves

## Fixes

- **Input handling on login and in search**: Logo previews validate image data, the Fluid animation loads a fixed theme resource, and search decodes labels as text and accepts only HTTP(S) navigation URLs.

- **System Overview: find the Load Average row by its values** (PR #114 — author: @228peace)
  - The renderer scans the table for the load values when custom overview pages place them on a different row.

- **Skip Latin Inter font preloading for CJK locales** (PR #115 — author: @228peace)
  - Chinese, Japanese and Korean pages load the Latin font on demand if they need it.

- **Desktop header dropdowns**: A fixed hover area under each button bridges the 6 px gap without changing the visible spacing. The panel and its contents animate together.
- **Collapsed sidebar menus**: Fixed flyouts opening as a thin strip. The full panel now slides and fades in together, matching the feel of the top menu.
- **Confirmation dialogs**: The theme reset and reboot dialogs now use an opaque background in both light and dark modes, so page content no longer shows through.
- **Theme settings tabs**: Now share the standard LuCI tab styling, including spacing, hover behavior and inactive tab outlines.
- **Search index settings on mobile**: The index action now has its own row, and the cache size and clear button fit on narrow screens.
- **Search index clear button**: Increased the trash icon and its click target, with a transparent background.
- **Search index progress**: Removed the duplicate status line from Tools. The floating progress indicator and cancel controls remain available.

- **Live-router correctness of the new Package Manager header** (verified on 192.168.1.1, LuCI 26.121, OpenWrt 24.10.4)
  - Action buttons carry consistent SVG icons; the native button text is moved into the short label (`.pk-act-short`) instead of being hidden with the icon
  - The install-per-file expander gets its own toggle button instead of relying on the native one
  - Initialization is now async-render-phase-independent: the view is injected by LuCI after `load()`, the header script waits for the real DOM instead of a once-only DOMContentLoaded, so SPA navigation (experimental client-side router) no longer leaves the page undecorated
  - Stale decorations are removed when LuCI re-renders the page; the native `.controls` row is hidden via the theme's `.pk-is-hidden` helper (plain `display: none` loses to the theme's `flex !important`)

- **Tachyon dashboard: speed chips escaping the section card** (issue #103)
  - The theme's widened typography (Inter + letter-spacing) made the metric row key labels ~8px wider than the app expects; at narrow dashboard cards the fixed-width traffic chips (`tachyon-traffic-pill`, `flex: 0 0 82px`) escaped the section card border
  - Fix shipped as a dedicated per-page stylesheet `css/pages/cascade-tachyon.css` (loaded only on `admin/services/tachyon`, wired in `header.ut` and the SPA `router-proton2025.js`): the row value area is allowed to shrink, traffic chips get `flex: 0 1 82px`, and the session pill container wraps chips onto a second line when they no longer fit — chips stay inside the card at any width, and at normal desktop widths the layout is pixel-identical to the bootstrap theme

## Translations

- **Traditional Chinese for Taiwan and Hong Kong** (PR #116 — author: @228peace)
  - LuCI now loads the Traditional Chinese dictionary for Taiwanese and Hong Kong locales.

- **Dictionaries fully synchronized across all 9 locales** (verified by scripts, 523 keys each: DE, ES, FR, IT, PL, PT, RU, UK, ZH)
  - New page strings (Package Manager actions, temperature thresholds, disk space, upload flow) added to every language
  - Values left identical to the English source are intentional (`1 MIN`, `err.`, `crit.`, `V2 · Radial`, …): time intervals, status abbreviations and visual style names, not missing translations

## Build

- The IPK build uses Ubuntu 24.04 to provide the GNU `install` utility required by the OpenWrt 23.05 SDK.
- **Theme asset versioning**
  - Bumped the asset version (`__pv`) and the package version to 1.4.6 so updated styles and UI scripts are reloaded by browsers after this release's changes

## Authors

- @ChesterGoodiny — theme creator and maintainer; Package Manager redesign, desktop menu fixes, and theme settings improvements
- @228peace — Load Average row detection, CJK font preloading and Traditional Chinese translation (PRs #114–#116)

## Pull Requests

- #114 — Find the Load Average row by its values
- #115 — Skip Latin Inter font preloading for CJK locales
- #116 — Add Traditional Chinese for Taiwan and Hong Kong

---

## [1.4.5]

## Changes in version 1.4.5

## Features

- **Header: quick Auto/Light/Dark theme switch** (PR #100 — author: @cergo666)
  - A compact header button cycles Auto → Light → Dark without opening the settings panel
  - Writes the same `proton-theme-mode` key as the settings panel, so the choice syncs to the router settings
  - Auto state is shown as a half-filled circle, Light as the sun, Dark as the moon, with localized titles on all 9 locales

- **Search opens with Ctrl/Cmd+K or /** (PR #99 — author: @cergo666)
  - Anywhere on an admin page `Ctrl+K` / `⌘K` focuses the search field; outside text fields plain `/` does the same
  - The icon tooltip now shows the current-platform hint (`Поиск... (Ctrl+K)` / `⌘K`); inside modals the keys are left to the dialog

- **Web app manifest and home-screen icons** (PR #101 — author: @cergo666)
  - Added `manifest.json` and PNG icons so Android/Chrome offers "Install" (also on iOS via `apple-touch-icon`)
  - The installed app starts straight into LuCI with the theme colors and the router hostname as the title

- **Search index: chunked persistence for large caches** (PR #93 — author: @cergo666, fixes #65)
  - `uhttpd-mod-ubus` rejects request bodies over 64 KiB, so big indexes never reached the router: caches now upload in ≤48 KiB chunks (`saveCacheChunk`/`commitCache`) and read back through `loadCacheChunk`, with a 4 MiB cap so a client cannot fill tmpfs
  - Fixed prefetch parse crashes on slow pages (mwan3, acme, realtime graphs): the navigation timer no longer kills the iframe mid-parse

- **Versioned `luci.js` on package changes** (PR #92 — author: @cergo666, fixes #84)
  - The cache-buster of `luci.js` now follows `pkgs_update_time`, so third-party `luci-app-*` view modules reload after any package install/update instead of staying stale until the theme version bumps

- **CI: build packages in under a minute** (PR #98 — author: @cergo666)
  - Release SDK with cached archives/feeds and `NO_DEPS=1` replaces the 15–27-minute full dependency tree build
  - New package-contents verification step refuses to ship packages with leftover `*.o` minifier debris and asserts `package-upload.js` is present

## Fixes

- **Restore package-upload.js on System → Software (1.4.4 regression)** (PR #91 — author: @cergo666)
  - v1.4.4 added the package-upload script via the per-page CSS/JS map but missed the script tag itself on OpenWrt 25.12+, leaving the multi-file upload page without its enhancements; the script is now loaded on every admin page and self-activates on System → Software

- **Temperature chart: drawn at real size** (PR #96 — author: @cergo666)
  - The SVG used a fixed 960×340 viewBox stretched with `preserveAspectRatio="none"`, squashing lines and text on wide pages; the chart is now drawn 1:1 in CSS pixels and redrawn via ResizeObserver when the width changes
  - Inline series labels are limited to 4 sensors; beyond that the selector chips and the hover tooltip carry the values

- **Self-update: hardening and reliability** (PR #94 — author: @cergo666)
  - `installUpdate` no longer hangs the RPC on synchronous service restarts: rpcd/uhttpd restart in the background with a 3 s delay, so the update call can answer before its own connection dies
  - Downloaded packages are verified against the `sha256` digest published in the release (GitHub API asset digests), mismatched files are rejected and deleted
  - Asset URLs are validated against `https://github.com/<repo>/releases/download/` with a strict character whitelist before reaching a shell command
  - Version comparison now handles `1.4.3-r1` (opkg release suffix, which previously turned the last component into `NaN` and never found updates on ipk systems) and compares all numeric parts

- **ACL: dropped unused file grants** (PR #95 — author: @cergo666)
  - The theme ACL no longer grants `exec` on `/etc/init.d/*` and `/bin/pidof` or `read` on `/proc/cpuinfo`; services monitoring works over ubus only

- **Cleanup: dead code, console noise and CRLF normalisation** (PR #97 — author: @cergo666)
  - Removed the unused `menu-proton2025.core.js` (1964 lines kept for nothing), silenced per-page console messages about the disabled client-side router and the Cyrillic font preload on non-Cyrillic locales
  - `CHANGELOG.md`, `README.md`, `README_ru.md` and `luci.proton-temp` are stored with LF line endings again (regression from browser uploads), matching the repo `.gitattributes`

- **CI: release notes from the changelogs** (PR #102 — author: @cergo666)
  - Releases now take the `[<version>]` section of `CHANGELOG.md`/`CHANGELOG_ru.md` automatically (Russian first) instead of the static install instructions

## Notes

- **Search results with `https://` links after upgrading from < 1.4.4-era caches** — no code change needed: the lookup index cache stored absolute URLs captured while the LuCI session was opened over HTTPS (`https://192.168.1.1/...`), which broke navigation on ordinary HTTP setups. The cache is now gone automatically on theme update (package postinst) — see the new `postrm` cleanup of `proton-search-prefetch-cache*.part-*`. Do not open LuCI over TLS with a different scheme than you plan to browse with, or delete `/tmp/proton-search-prefetch-cache.json` manually.
- **Search multi-word transliteration**: a two-word transliterated query such as "bezprovodnaya set" currently returns no results; single words ("wifi", "sistema") work as before.

## Build

- **Theme asset versioning**
  - Bumped the asset version (`__pv`) and the package version to 1.4.5 so updated styles and UI scripts are reloaded by browsers after this release's changes

## Authors

- @cergo666 — header theme-mode switch, search keyboard shortcuts, PWA install, chunked search cache, luci.js versioning, fast CI, package-upload regression fix, real-size temperature chart, self-update hardening, ACL trimming, cleanup and release-notes automation (PRs #91–#102)

## Pull Requests

- #91 — Restore package-upload.js on System > Software (1.4.4 regression)
- #92 — Version L.require() modules by package changes too
- #93 — Search index: persist large caches in chunks and fix page parse errors
- #94 — Self-update: keep installUpdate answering, verify sha256, fix version compare
- #95 — ACL: drop unused file exec/read grants
- #96 — Temperature chart: draw at real size instead of stretching
- #97 — Cleanup: drop dead core.js and console noise, normalize CRLF
- #98 — CI: build packages in under a minute
- #99 — Search: open with Ctrl/Cmd+K or /
- #100 — Header: quick Auto/Light/Dark theme switch
- #101 — Web app manifest and home-screen icons
- #102 — CI: release notes from the changelogs, Russian first

---

## [1.4.4]

## Changes in version 1.4.4

## Features

- **Install several packages at once on System → Software** (PR #89 — author: @cergo666)
  - *Upload Package…* now accepts multiple files and installs them together in one transaction (`apk add` / `opkg install` with all files), so packages that depend on each other can be uploaded in any order
  - Shows the selected files with their sizes, limits the batch to 32 files and only accepts the package type of the running package manager (`.apk` or `.ipk`)

## Fixes

- **Upload Package… failed for unsigned `.apk` on OpenWrt 25.12+** (PR #89, openwrt/luci#8482)
  - The stock page runs `apk add <file>` without `--allow-untrusted`, and its helper script silently drops any option it does not know, so the flag cannot be passed from the browser: every package not signed by a key in `/etc/apk/keys` failed with `UNTRUSTED signature`
  - The install step is handed to the new `luci.proton-packages` RPC module, which installs with `--allow-untrusted` under the same lock as the stock page. The stock confirmation dialog (with its untrusted-source warning), progress and command output are kept
  - The module only accepts `/tmp/proton-upload-<n>.apk|ipk` paths created by the upload step, never a package name or a URL; uploaded files are removed after install, on failure and on Cancel
  - `js/package-upload.js` replaces only `ui.uploadFile` (for the package upload path) and the install call, and only on System → Software (also after a client-side navigation); anything it does not recognise falls through to the original code
  - New ACL entries: `luci.proton-packages` (`installLocal`, `cleanup`) and write access to `/tmp/proton-upload-*`; Russian strings added

## Build

- **Theme asset versioning**
  - Bumped the asset version (`__pv`) and the package version to 1.4.4 so updated styles and UI scripts are reloaded by browsers after the package-manager changes

## Authors

- @cergo666 — package-manager upload flow: untrusted `.apk` fix and multi-file install (PR #89)

## Pull Requests

- #89 — Fix package install on OpenWrt 25.12 (apk) and allow uploading several packages

---

## [1.4.3] - 2026-10-19

## Changes in version 1.4.3

## Fixes

- **Sidebar chevrons redesigned** (@ChesterGoodiny)
  - The side-mode expand carets were CSS border corners (blocky, visually heavier than the theme's stroke icons); they are now inline SVG masks matching the menu icon style, with a smooth 90° rotation when a group opens
  - The logout menu item now uses a proper log-out glyph (door with a pointing arrow) instead of a lightning bolt

- **Leftover LuCI theme registration after uninstall** (fixes #75 — reported by @RedSnt)
  - The package `postrm` only restarted services, so `/etc/config/luci` kept `luci.main.mediaurlbase` pointing to the deleted theme and the `luci.themes.Proton2025` registry entry, leaving the theme selectable in the dropdown after `apk del` / `opkg remove`
  - On removal LuCI now falls back to bootstrap (openwrt2020 as fallback, otherwise the mediaurlbase option is unset so LuCI uses its runtime default) — but only when the active theme is actually proton2025
  - The registry entry is deleted when it points to the removed theme
  - `uninstall.sh` received the same guarded logic so both removal paths behave identically
  - Uninstalling now also deletes `/etc/config/proton2025`: nothing of the theme is left on the router. Export the settings JSON beforehand via Tools → Backup (restorable after a fresh install)

- **Port status stripe with sibling zonebadges** (fixes #83 — root cause and tested correction reported by @sludgepudge)
  - LuCI renders multi-network ports as several empty sibling `.zonebadge` elements with inline `flex:1; height:3px`, not as one badge with child segments, so the v1.4.2 `.zonebadge > *` rule never matched and `height: 100%` stacked each badge to full stripe height, causing overflow
  - The stripe container is now a column flex box; direct-child badges share the stripe height through flex instead of stacking
  - Badge descendant selectors are scoped to direct children, and badges inside the port tooltip are restored to their normal inline-block sizing

- **Sidebar height with Interface Zoom ≠ 100%** (fixes #88 — reported and diagnosed by @OiCkilL)
  - The zoom is applied via `document.documentElement.style.zoom`, but CSS `zoom` does not scale viewport-relative units, so the height of `#mainmenu` in the sidebar mode (`calc(100vh - 65px)`) no longer matched the visible viewport
  - `applyZoom()` now exposes the scale as a `--proton-zoom` custom property (same pattern as `--proton-login-scale` on the login page)
  - Compensated viewport-based heights in `cascade.css`: sidebar, loading spinner, system log viewer and popup flyout menus — now evaluated as `calc(... / var(--proton-zoom, 1))`
  - Sidebar menu items and the collapsed-mode flyout now use `--proton-radius` / `--proton-radius-sm` instead of fixed `10px`/`8px`/`12px` corners, so the Border radius setting applies to the whole sidebar panel

- **Overview decorations triggered on non-overview pages** (fixes #87 — reported and diagnosed by @OiCkilL)
  - The `isOverviewPage()` regex `/\/admin\/?$/` matched the end of any path, including `/admin/system/admin` (System → Administration), so the Load Average enhancement ran where the expected DOM was absent and threw `Cannot read properties of null (reading 'querySelectorAll')`
  - The broad regex is replaced with precise checks: exact `dispatchpath` matches (`admin`, `admin/status`, `admin/status/overview`) and a pathname fallback that only accepts the admin root (`/admin`, `/cgi-bin/luci/admin`)

- **HTTP ubus endpoint for settings synchronization** (completes fix for #70 — reported and diagnosed by @ang3el7z; the client-side checks shipped in 1.4.2)
  - Added `uhttpd-mod-ubus` as a package dependency and configure the standard `/ubus` endpoint in uhttpd during installation only when it is missing

## Build

- **Theme asset versioning**
  - Bumped the asset version (`__pv`) and the package version to 1.4.3 so updated styles and UI scripts are reloaded by browsers after the fixes in this release

## Authors

- @OiCkilL — sidebar layout with Interface Zoom (issue #88), overview page detection (issue #87)

- @sludgepudge — port status stripe root cause and tested correction (issue #83)

- @RedSnt — leftover theme registration after uninstall (issue #75)

---

## [1.4.2] - 2026-09-23

## Changes in version 1.4.2

## Features

- **WebGL Fluid animation** (PR #85 — author: @frenzydrive)
  - Added a new login background option based on Pavel Dobryakov's WebGL Fluid Simulation (MIT license)
  - Available alongside the existing Canvas 2D particle modes; selectable in the theme settings
  - Lazy-loads `login-fluid.js` only when Fluid is chosen, so other modes pay no runtime cost
  - Falls back to the static background image if WebGL is unavailable or fails to initialize
  - Integrated with the smoothness fix so Fluid runs at full frame rate on capable devices

- **Configurable temperature thresholds** (PR #82 — author: @DoubleThePsycho)
  - Warm / Hot / Critical thresholds are now tunable instead of hardcoded 50 / 70 / 85 °C (defaults unchanged)
  - Stored in `proton2025.settings`, validated as whole numbers with `0 <= warm < hot < critical <= 150`
  - Compact controls at the bottom of Status → Realtime → Temperature with dirty-state Save and Reset-to-defaults
  - Badges, chart threshold lines and summaries update live after saving, no reload needed
  - Exposed via `luci.proton-temp` `getThresholds` / `setThresholds` as a shared source for the future dashboard widget

## Fixes

- **Login animation smoothness**
  - Restored smoother motion after the previous optimization had reduced the login background animation to a less fluid, overly throttled state

  - Kept a reduced-frame fallback for low-power devices, but raised the target frame rate for modern hardware to recover visual smoothness

  - Preserved the lightweight performance profile so weaker routers and older browsers still remain stable

  - Adjusted the animation timing logic to balance responsiveness with the original fluid visual feel

- **White flash on login page and on submit**
  - Added inline critical `background-color` style in `<head>` of `sysauth.ut` so the browser paints the correct dark/light background immediately, before external CSS loads

  - Eliminates the intermittent white flash of the login card when the Fluid animation is active and the user clicks login

  - Uses server-side `serverTheme` value so the inline style matches the resolved theme without waiting for JavaScript

  - On form submit the login page now dispatches a `proton-login-freeze` event that stops both Canvas 2D particles and WebGL Fluid loops, keeping the last frame and freeing the GPU for the next page paint

  - Covers keyboard/Enter/button submits plus a click backup for programmatic `form.submit()` (e.g. password-manager autofill), which skips the `submit` event

- **Port status cards with multiple networks** (fixes #81, #83)
  - Constrained multi-network zone color segments to the narrow status stripe instead of allowing them to overflow the port card

  - Stacked segments within the stripe on desktop hover and mobile layouts

- **Settings synchronization fails with "Unexpected token '<'"** (fixes #70 — reported and diagnosed by @ang3el7z)
  - `settings-sync.js` and `mobile-settings-fallback.js` now check HTTP status and response content type before parsing JSON, reporting a clear error when a router returns an HTML 404 page instead of the JSON endpoint

  - The server-side part (`uhttpd-mod-ubus` dependency and endpoint configuration) followed in 1.4.3

## Build

- **Theme asset versioning**
  - Increased the cache-busting asset version so updated UI scripts are reloaded by browsers after the animation adjustment

## Authors

- @ChesterGoodiny — smoothness restore, white flash fix, asset versioning

- @frenzydrive — WebGL Fluid animation (PR #85)

- @DoubleThePsycho — configurable temperature thresholds (PR #82)

- @ang3el7z — HTTP ubus gateway diagnosis and settings synchronization error handling (issue #70)

## Pull Requests

- #85 — Add WebGL fluid animation to login page

- #82 — Add configurable temperature thresholds

---

## [1.4.1] - 2026-09-07

## Changes in version 1.4.1

## Build

- **OpenWrt 25.12.5 package installation** (PR #79 — author: @fildunsky)
  - Fixed package installation and update failure on OpenWrt snapshot 25.12.5 and later

  - OpenWrt snapshots added `.ut` template precompilation to bytecode (format 0x02), which created incompatible bytecode that could not be loaded by the runtime

  - The `luci.mk` from snapshot-SDK was adding a dependency on `ucode (>=2026.02.27)`, but the bytecode format remained incompatible

  - Disabled template bytecode precompilation via build flag to ensure the package installs and updates correctly on all OpenWrt versions

---

## Authors

- @fildunsky — OpenWrt 25.12.5 installation fix

## Pull Requests

- #79 — Fix 1.4.x install/update on OpenWrt snapshot 25.12.5

---

## [1.4.0] - 2026-09-06

## Changes in version 1.4.0

## Features

- **Mobile navigation icons**
  - Replaced platform-dependent Unicode menu and close glyphs with consistent inline SVG icons

  - The menu trigger now switches between hamburger and close states while preserving accessibility labels and touch target

- **Mobile search layout**
  - Added a stable 44px search target that remains available without opening the menu

  - The focused search field expands into a separate header row without covering the mobile menu button

  - Preserved keyboard navigation, Escape handling, result roles and focus behavior

- **Wireless radio loading stability**
  - Added an atomic pending/ready phase for wireless radio classification

  - Prevented intermediate colored radio areas from flashing while LuCI builds the table

  - Limited reclassification to mutations that add or remove the Wireless container, table or radio rows; image `src` updates and internal cell redraws no longer restart classification

- **Selectable LuCI tab style**
  - Added the `modern` / `classic` / `proton` tab style setting with `modern` as the default

  - Classic mode restores an underline-based LuCI tab appearance without changing navigation or page URLs

  - Proton mode restores the earlier Proton tab design from the upstream repository, including the shared bottom rule, rounded tab tops and accent-highlighted active tab

  - The selected style is also applied to the tabs inside the Proton theme settings panel

  - Persisted the choice through localStorage and UCI, including early bootstrap, login synchronization, reset-to-defaults and localization

- **Desktop action dropdowns**
  - Network-page action menus now open on hover for mouse/trackpad users while retaining click behavior on touch devices

- **5G modem widget update** (PR #66 — author: @fildunsky)
  - Added support for a second modem when two modems are present in the system

## Fixes

- **Slower page loads**
  - `luci.js` was fetched twice per page: the theme header emitted its own tag, and LuCI core appends another one — about 30 KB of redundant transfer on every navigation

  - The theme tag is now `type="text/plain"`, so the browser neither downloads nor executes it, while `LuCI.__init__` still reads `?v=` from it

  - `xhr.js` is a 0-byte file in current LuCI builds and is no longer requested

  - `login-animation-settings.js` is now emitted only on System → Administration, the single page where its target block exists

  - `inter-cyrillic-ext.woff2` is no longer preloaded: fetched lazily via `unicode-range` with `font-display: swap` only when needed

  - Result: 5 network requests / 26 from cache instead of 22 full downloads

- **Floating notification drifting during page load**
  - `#maincontent` has a `fadeIn` animation with a `transform`, which made it the containing block for `position: fixed` notifications

  - Server-rendered floating alerts are now emitted before `#maincontainer`, so they are positioned against the viewport and stay put from the first frame

- **Mobile slide-out menu icons**
  - Section icons were sized only in the desktop media query, so on phones the SVG expanded to its viewBox (347×347px) and broke the menu layout

  - Menu rows are now 54px tall with 20×20px icons, and the label sits next to the icon instead of below it

- **Logout item in the collapsed side menu**
  - The collapsed-rail `margin` shorthand reset `margin-top: auto`, so "Logout" jumped up under the last section instead of staying pinned to the bottom

- **Text reflow while collapsing/expanding the side menu**
  - Menu labels wrapped on every frame of the 72↔240px width animation

  - Labels are now single-line with ellipsis clipping

- **Top menu flashing for a second on the first login**
  - The menu layout was read only from `localStorage`, which a fresh browser does not have yet

  - `header.ut` now reads `menu_mode`/`menu_collapsed` from UCI over ubus server-side and embeds them into the pre-paint inline script

  - Result: 3 ms instead of 1261 ms, with no relocation afterwards

- **Dark strip drawn over the page content during load in side-menu mode**
  - The server renders `#mainmenu` empty inside the header, and `menu-proton2025.js` relocates it only after `ui.menu.load()` resolves

  - `header.ut` now relocates the column at parse time: an inline script moves `#mainmenu` while the HTML is still streaming

  - `#maincontainer > #mainmenu:empty` keeps the normal width so `#maincontent` never reflows when the items appear

- **/admin/status/ rendered with unstyled tables**
  - Both `/admin/status/` and `/admin/status/overview` serve the same Overview view, but the theme derived the page identifier from `ctx.request_path` instead of `ctx.path`

  - `header.ut` now uses `ctx.path` for both the per-page `<link>` list and `body[data-page]`

  - Verified: `/admin/status/`, `/admin/` and `/admin/status/overview` now all emit `cascade-overview.css` + `cascade-status.css`

- **Login page in light theme**
  - The password eye button rendered as a solid accent-filled circle with a glow

  - The accent gradient was painted twice (on `body` and again on the particles layer above it)

  - Raised contrast of the card, inputs and labels, replaced accent-tinted borders with neutral ones, and restored the card border on narrow screens

- **Mobile login page** (fixes #63)
  - Restored the rounded card corners and softened the shadow while keeping the glassmorphism effect

- **Pending changes indicator** (fixes #69)
  - Header indicators are now compact icon badges with a counter instead of long text labels

  - "Unsaved changes" indicator is no longer clipped

- **Processes page table** (fixes #73)
  - The Actions column with three long buttons no longer overflows the table: buttons wrap and use compact padding

- **luci-app-filemanager dark mode** (fixes #72)
  - Header and status bars in `luci-app-filemanager` now follow the Proton dark theme

  - Text boxes no longer render white text on a white background

- **Port status card tooltip** (fixes #30)
  - The interface tooltip on hover is now anchored inside the card and clamped to the viewport width, so it is no longer clipped

- **Mobile text overflow** (fixes #30)
  - Long values (versions, package names, MAC/IP addresses) now wrap instead of overflowing their cells on narrow screens

- **Temperature graph** (fixes #30)
  - Sensor labels with close temperatures no longer overlap each other

- **Package Manager progress bar**
  - The storage usage label no longer gets clipped on narrow bars: a short adaptive summary is shown, the full text stays in the tooltip

- **Package Manager table header** (fixes #6)
  - The title row now renders as one consistent header with a single font instead of inheriting per-column data-cell styles

- **Chinese localization** (fixes #6)
  - Completed the `zh` dictionary for the theme settings panel; all 9 locales now fully translated

- **Dropdown corners** (fixes #6)
  - `select` and `.cbi-dropdown` now use the theme radius variable, including the open list

- **OpenClash dropdowns** (refs #61)
  - Long option labels no longer overflow the dropdown: items wrap and the list width adapts

- **Theme asset caching**
  - Added a version query to theme CSS/JS and `luci.js` so browsers pick up updated files after a theme upgrade without a manual cache reset

- **Tab strip baseline** (PR #68 — author: @fildunsky)
  - Reduced the gap between tab baseline and page content from 24px to 12px so the line reads as the tabs' baseline

- **Progress bar** (PR #67 — author: @fildunsky)
  - Improved progress bar track tint for better visual consistency

## Changed

- Swapped the CBI button styles: "Apply" is now the solid accent button, "Save" is neutral

- Increased the default page width from 990px to 1200px

- Redesigned the "Port status" cards on the Overview page (zone stripe, LED status indicator, compact traffic row)

- Reworked the theme settings panel into a tabbed card inside the LuCI section

- Removed the "Wrap table text" and "Modem temperature" options

- Separated notifications from dialogs: LuCI core reuses `.alert-message` inside modals (session expiry, Save & Apply, rollback), so those are no longer treated as floating notifications

- Alerts inside `#modal_overlay` no longer render their own card (background, blur, shadow) on top of the dialog

- `displayStatus()` modals lost the phantom 18px indent from the inherited flex layout and accent stripe

- Managed floating alerts drop the duplicate core "Dismiss" button and keep the compact close control

- Added styling for the core `notice` and `error` alert types and for `.btn.primary` in dialogs

- Empty `<h4>` headings in `showModal('', '')` dialogs no longer draw a bare divider line

- Inline system alerts now actually disappear when dismissed: the theme styled `.fade-out` so the core `transitionend` remover now fires

- Moved the theme's own toasts onto the shared floating notification surface

- Every migrated toast now carries a context heading (`Login Page Animation` for the animation switch, `Custom login branding` for the logo controls)

- The two "logo is too large" guards are now `warning` cards rather than looking like successful saves

- Notifications may opt into auto-closing with `data-proton-timeout`; auto-closed cards are not remembered in `sessionStorage`

- The keyboard shortcut echo in the log viewer keeps its own compact look but now reads its styling from the theme tokens instead of inline styles

---

## Authors

- @ChesterGoodiny — mobile navigation, search layout, wireless radio stability, tab styles, desktop dropdowns, performance improvements, notification system, login page fixes, page width, settings panel rework

- @fildunsky — 5G modem widget update, tab baseline fix, progress bar tweak

## Pull Requests

- #68 — Tabs: tighten the gap under tab strips

- #67 — Progress bar track tint

- #66 — 5G modem widget: support for second modem

---

## [1.3.0] - 2026-07-09

## Changes in version 1.3.0

## Features

- **Background patterns customization** (PR #51 — author: @fildunsky)
  - Added background pattern option with three test patterns

  - Added a slider to adjust pattern scale

  - Changed "noise" effect to "stars" — they regenerate differently each time the scale is changed

  - Moved hardcoded design values (light pattern colors, grid/dots/noise sizes, SVG noise alpha, card RGB) to CSS variables (`--proton-pattern-grid-size`, `--proton-pattern-dots-size`, `--proton-pattern-light-line`, `--proton-pattern-light-dot`, `--proton-pattern-noise-size`)

## Fixes

- **Wi-Fi styling** (PR #52 — author: @fildunsky)
  - Network - Wireless: removed the middle element between radio0 and radio1

  - Status - Overview: fixed wireless tables alignment

  - Wi-Fi History page: fixed table layout

- **Custom accent color on initial startup** (PR #53 — author: @fildunsky)
  - Fixed a bug where the router used a fallback blue accent color on initial startup even if a custom color was set in settings

- **Zerotier table layout** (PR #54 — author: @fildunsky)
  - Fixed table rendering in `luci-app-zerotier`

- **Opkg update settings save** (PR #55 — author: @fildunsky)
  - Fixed settings save issue during opkg update

- **Login screen password focus** (PR #57 — author: @fildunsky)
  - Fixed password field focus behavior on the login screen (fixes #56)

- **Bottom spacing** (PR #59 — author: @fildunsky)
  - Fixed excessive bottom space in page layout

- **Dropdown width in OpenClash** (PR #60 — author: @fildunsky)
  - Fixed dropdown menus not displaying fully in OpenClash (fixes #58)

---

## Authors

- @fildunsky — background patterns customization, Wi-Fi styling fixes, custom accent color startup fix, Zerotier table fix, login password focus fix, bottom spacing fix, dropdown width fix

## Pull Requests

- #51 — Background patterns customization with slider and CSS variables

- #52 — Wi-Fi styling fixes (wireless page, overview tables, history page)

- #53 — Fix custom accent color fallback on initial startup

- #54 — Table fix for luci-app-zerotier

- #55 — Opkg update save settings fix

- #57 — Login screen password focus fix

- #59 — Bottom space fix

- #60 — Dropdown width fix for OpenClash

---

## [1.2.9] - 2026-07-02

## Changes in version 1.2.9

## Features

- **Custom login logo** (PR #50 — author: @fildunsky)
  - Added the ability to customize the logo on the LuCI login screen

  - Added support for a custom router nameplate on the login screen

  - Added display mode for logo only (when only the uploaded logo should be displayed)

  - Login corporate identity settings are saved in the Proton2025 settings stream via UCI

  - This feature helps to visually distinguish between different routers and branded installations on the login page

- **Visual refinement of the login page** (author: @ChesterGoodiny)
  - Added built-in SVG icons for the username and password fields (self-drawn)

  - Added a password visibility switch without dependencies on external icons

  - Added a login icon inside the `Log in` button

  - Added a compact separator and a simple "Powered by OpenWRT" footer under the login button

  - The icons are embedded directly as inline SVG, without depending on third-party icon fonts

## Fixes

- **Initial account transparency** (author: @ChesterGoodiny)
  - Fixed a bug that caused the authorization card to become transparent for a short time when displaying the first page

  - The animation of the login container `fadeInUp` was replaced with `loginSlideIn`

  - Opacity animation has been removed from the login effect

  - The login card is now visible from the first frame, while maintaining a short slide transition

  - This prevents the animated background from being visible in the authorization window for a split second

- **Translation of the login logo** (author: @ChesterGoodiny)
  - The hard-coded EN/RU translation pairs have been removed from `login-animation-settings.js`

  - Changed the login animation and user interface lines to create a corporate identity for the general translation helper `protonT()`

  - Replaced the mapping of localized headlines in `login-animation-settings.js` with stable string definition based on the control ID

  - The remaining debug `console.log()` has been removed from the login animation injector

  - Added translations of login animations and custom branding controls for RU, ZH, DE, UK, ES, PT, PL, FR, and IT

---

## Authors

- @fildunsky — custom login logo and router nameplate

- @ChesterGoodiny — visual refinement of the login page, initial transparency fix, translation cleanup

## Pull Requests

- #50 — Custom logo for the login page

---

## [1.2.8] - 2026-06-30

## Changes in version 1.2.8

## Features

- **Optional tab outline setting** (PR #45 - author: @fildunsky)
  - Added an optional `Tab outline` setting

  - The option is disabled by default and can be enabled to outline inactive tabs

## Fixes

- **Temperature sensor detection rework** (commit 1dbc96e - author: @ChesterGoodiny)
  - Reworked the temperature detection logic after the previous temperature fix

  - Detection now prefers `/sys/class/hwmon` sensors and adds `/sys/class/thermal` sensors only when they are not already represented by `hwmon`

  - CPU/SoC sensors are no longer duplicated when exposed both through `thermal_zone` and `hwmon`

  - Wi-Fi radio sensors, including `mt7915_phy0` and `mt7915_phy1`, are no longer hidden when their temperatures are identical or close

  - Removed temperature-value based deduplication in favor of stable sysfs path/device identity checks

- **Visual and layout fixes** (PR #45 - author: @fildunsky)
  - Aligned Network → Interfaces icons and device names inside interface cards

  - Improved bridge-member icon alignment inside brackets

  - Fixed Status → Overview active DHCP leases table layout so long hostnames wrap without stretching the table

  - Kept IPv4, MAC and lease-time values on one line while allowing the hostname column to wrap

  - Fixed action column width and overflow in 5-column and 7-column lease table variants

  - Improved Network → Interfaces mobile action buttons: Edit is blue, Delete is red

  - Fixed white button-block background in the light theme on mobile

  - Fixed Software page table styling, hover behavior and colored button hover states

  - Fixed port status card headers overflowing rounded corners

  - Fixed custom accent color fallback when navigating between pages

- **GitHub stars badges in README** (PR #46 - author: @cergo666)
  - Fixed GitHub stars display in `README.md`

  - Fixed GitHub stars display in `README_ru.md`

- **Modal table overflow** (PR #47 - author: @frenzydrive)
  - Fixed wide LuCI CBI tables overflowing outside modal dialogs

  - Modal dialogs containing CBI tables now adapt to the available viewport width

  - Table overflow stays inside the modal and becomes horizontally scrollable when needed

  - Row action buttons in modal tables stay on one line

  - The issue was visible, for example, in WireGuard/AmneziaWG peer tables under Network → Interfaces

## Build

- **OpenWrt SDK version update** (PR #47 - author: @frenzydrive)
  - Updated the OpenWrt snapshot SDK reference used by the build workflow

  - Updated APK build workflow SDK from `gcc-14.3.0` to `gcc-14.4.0`

## Notes

- The final v1.2.8 temperature detection behavior prefers `hwmon` first and adds `thermal_zone` sensors only when they are not already represented by `hwmon`.

- Verified with `ubus call luci.proton-temp getSensors '{}'`: CPU and both MT7915 PHY sensors are detected correctly without duplicates.

---

## Authors

- @fildunsky - visual fixes, active leases layout, Software page fixes, custom accent color follow-up fixes, tab outline option

- @cergo666 - GitHub stars badges in README files

- @frenzydrive - modal CBI table overflow fix, OpenWrt SDK version update in build workflow

- @ChesterGoodiny - v1.2.8 temperature detection rework

## Pull Requests

- #45 - Visual fixes, active leases layout, Software page fixes, tab outline option and custom accent color fixes

- #46 - Fix GitHub stars badges in README files

- #47 - Fix modal CBI table overflow and update OpenWrt SDK version in build workflow

## Commits

- `1dbc96e` - Temperature detection now prefers hwmon sensors and adds thermal_zone sensors only when not already represented by hwmon

---

## [1.2.7] - 2026-06-29

## Changes in version 1.2.7

## Features

- **Custom accent color** (PR #42 — author: @fildunsky)
  - Added custom accent option with slider and HEX label to choose any color

  - Relocated the accent block to a more appropriate position in the theme settings

## Fixes

- **Phy1 temperature flickering** (PR #44 — author: @fildunsky)
  - Fixed flickering of the Phy1 (5 GHz) temperature reading on mt7915-based routers

  - Replaced value-based deduplication of hwmon sensors with device-identity deduplication via `realpath(.../device)`, so both Wi-Fi radios now display their temperatures consistently

---

## Authors

- @fildunsky — custom accent color, Phy1 temperature flickering fix

## Pull Requests

- #42 - Custom accent color with slider and HEX label

- #44 - Fix Phy1 temperature flickering on mt7915

---

## [1.2.6] - 2026-06-28

## Changes in version 1.2.6

## Fixes

- **luci-app-pw2 transparent pop-up windows** (PR #40 — author: @fildunsky)
  - Fixed transparent pop-up window issues in `luci-app-pw2`

  - Aligned pw2 styling with the Proton2025 theme

- **Status overview port status pop-up** (PR #40 — author: @fildunsky)
  - Fixed layout and transparency issues in the port status pop-up on the status overview page

## Build

- **Legacy csstidy minifier skipped** (PR #41 — author: @fildunsky)
  - Skipped the legacy `csstidy` minifier — it only understands the CSS 3.0 draft and floods the build log with "Invalid property" warnings for every modern rule (custom properties, gap, transform, grid, backdrop-filter, etc.)

  - Prevents potential corruption of `calc()` and custom property values

  - Stylesheet is now shipped as-is; JS/Lua minification remains unaffected

---

## Authors

- @fildunsky — pw2 and port status pop-up fixes, legacy csstidy minifier skip

## Pull Requests

- #40 - Fixes for luci-app-pw2 and status overview port status

- #41 - Skip legacy csstidy minifier

---

## [1.2.5] - 2026-06-16

# Changelog v1.2.5

## Fixes

- Fixed mobile tooltip layout where text could collapse into a one-letter-per-line column.

- Fixed tooltip clipping and stacking issues on status overview port cards.

- Fixed long DHCPv6 identifiers overflowing into neighbouring form rows.

- Adjusted page width fallback handling to avoid layout jumps.

## Translations

- Added missing update checker and installer translations for `zh`, `de`, `uk`, `es`, `pt`, `pl`, `fr`, `it`.

- Added missing search indexing translations, including `Cancel Indexing` and indexing canceled messages.

- Synchronized translation keys across all supported languages.

## Tested On

- Desktop viewport

- Mobile/narrow viewport through browser developer tools

- Status overview tooltips

- Translation dictionaries

---

## [1.2.4] - 2026-06-10

# Changes in version 1.2.4

## Fixes

- **Navigation panel width jumping** — fixed issue where panel changed width before and after page load
  - ~~Changes from PR #32 (fildunsky): default width from `990px` to `80%`~~ — reverted, caused interface jumping

  - Restored stable value `--proton-page-max-width: 990px`

  - Added `!important` flag for inline styles — prevents override from cascade.css

  - Width is now set once on load and no longer changes

  - **Note:** Users can adjust width via "Page Width" slider in theme settings (e.g., set to 80% if needed)

- **Login page with changed zoom** (PR #33 — author: [@frenzydrive](https://github.com/frenzydrive))
  - Fixed issue where entire page shrunk when interface zoom < 100%

  - Login page always remains fullscreen

  - Zoom applied separately to login card and animation layer

  - Tested with values: 75%, 80%, 85%, 90%, 95%, 100%

## New Features

- **Automatic update check and install** (PR #34 — author: [@frenzydrive](https://github.com/frenzydrive))
  - New update section in Proton2025 theme settings

  - Display currently installed package version

  - Automatic check for latest version via GitHub Releases

  - Install button shown only when newer version available

  - Direct installation of latest package from GitHub Releases

  - Support for OpenWrt 24.x/opkg and OpenWrt 25.x/apk

  - Automatic LuCI cache clearing after installation

  - Added rpcd ACL permissions

  - Russian translations for update interface

  - **Note:** Login may be required again after installation

- **"Auto" theme mode (default)** (PR #32 — author: [@fildunsky](https://github.com/fildunsky))
  - Theme now follows system settings instead of always dark

  - Changed in all modules: `settings-sync.js`, `menu-proton2025.js`, UCI configs, rpcd, templates

  - Login page now has live system theme tracking via `matchMedia`

  - In "auto" mode, page switches between light/dark without reload

- **Login page improvements** (PR #32 — author: [@fildunsky](https://github.com/fildunsky))
  - Particles become brighter (~×2.25) in light theme — better visible on light background

  - Hardcoded blue colors replaced with accent CSS variables (`--proton-accent`)

  - Login page now follows selected accent color

  - Added `--proton-accent-rgb` variable for `rgba()` colors

  - Background color set before loading `cascade.css` — eliminated flash

  - Added animation name translations

- **Theme settings and UI** (PR #32 — author: [@fildunsky](https://github.com/fildunsky))
  - Slider fill bar (zoom, width) now updates when theme or accent changes

  - Previously, fill color could get "stuck"

- **Services widget** (PR #32 — author: [@fildunsky](https://github.com/fildunsky))
  - Added SmartDNS support in ad blocking category

- **Translations** (PR #32 — author: [@fildunsky](https://github.com/fildunsky))
  - Added translations for "Auto" and theme mode description

  - Languages: `zh`, `de`, `uk`, `es`, `pt`, `pl`, `fr`, `it`

- **Additional CSS improvements** (PR #32 — author: [@fildunsky](https://github.com/fildunsky))
  - Compact tables

  - Overflow fixes

  - Dark theme for SSClash/Mihomo

  - Light palette for Ace editor

  - Dashboard fixes

  - Inline styles patcher for LuCI dashboard and SSClash/Mihomo

---

## Authors

- [@frenzydrive](https://github.com/frenzydrive) — automatic update checker, login page zoom fix

- [@fildunsky](https://github.com/fildunsky) — "Auto" mode, animations and styling improvements

- [@ChesterGoodiny](https://github.com/ChesterGoodiny) — navigation panel width jumping fix

## Pull Requests

- [#34 - Add Proton2025 update checker and installer](https://github.com/ChesterGoodiny/luci-theme-proton2025/pull/34)

- [#33 - Keep login page fullscreen when UI zoom changes](https://github.com/ChesterGoodiny/luci-theme-proton2025/pull/33)

- [#32 - Auto theme mode, login page improvements, and more](https://github.com/ChesterGoodiny/luci-theme-proton2025/pull/32)

---

## [1.2.2] - 2026-06-05

# Changelog v1.2.2

## New Features

- **Login Screen Animations** - Added multiple animated login page presets that follow the selected Proton accent color:
  - Particle animation support

  - Underwater Depths animation preset with cached background layer

  - Accent-aware color system for lightweight animations

  - Lightweight with accent color matching

- **Light Mode Support for Animated Login** - The login page now dynamically applies Light/Dark theme mode:
  - Light-mode styling for login form

  - Canvas background switches between dark and light gradients based on active theme

  - Improved contrast for field labels and input text on light backgrounds

## Fixes

- **Theme Settings Sync on Mobile** - Fixed theme settings not being persisted on mobile browsers:
  - Added `mobile-settings-fallback.js` to listen for theme setting changes and persist them through `luci.proton-settings setSettings`

  - Settings now correctly write to UCI on mobile devices

- **Cross-Device Theme Settings on Login Page** - Updated login page to read current Proton2025 settings from UCI before applying localStorage values:
  - Another browser/device can now see the latest theme settings on the login page before authentication

  - Improved cross-device behavior

- **Login Animation Selector** - Fixed missing login animation option that could fail to appear in theme settings

- **Form Persistence** - Fixed Proton2025 settings block disappearing after Save/Apply on system settings pages:
  - Added MutationObserver to keep settings visible when LuCI re-renders the form

  - No page refresh required after changing system settings

- **Login Form Contrast** - Fixed input field contrast in light mode for better readability:
  - Field borders, typed text, placeholders, and labels now readable on light animated login page

- **Login Background Scaling** - Fixed login page background animation scaling on different screen sizes:
  - Canvas now properly handles viewport sizes with `visualViewport.resize` support

  - Correct behavior on wide screens and browsers with non-standard viewports

- **Theme Version** - Updated display version from 1.2.1 to 1.2.2 in footer and Makefile

## Tested On

- OpenWrt 24.10.5

- Multiple browsers (Chrome, Firefox, Safari)

- Mobile and desktop viewports

- Light and dark theme modes

---

## [1.2.0] - 2026-05-30

## Proton2025 Theme v1.2.0

## New Features

- **Header search** - Added a built-in search bar that indexes LuCI pages for semantic matching, keyboard-layout/transliteration tolerance, and quick navigation across pages and settings.

- **Package Architecture widget** - Added a package/feed architecture badge on Status -> Overview. The badge shows the router package architecture and opens the detected package feed URL when available.

- **Realtime Temperature page** - Added a dedicated Status -> Realtime Graphs -> Temperature page with live sensor history, per-sensor focus, multi-sensor overview, mobile-friendly layout, and hover details on the chart.

## Improvements

- **Mobile layout improvements** - Reworked the page for small screens, including responsive sensor chips, stacked summary cards, and a mobile-friendly sensor statistics layout.

- **Notification system hardening** - Added theme-managed floating alerts with close controls and responsive styling, split them from native LuCI warnings, preserved original button handlers during alert normalization, and restored the password warning correctly after re-login.

- **Wireless mobile actions menu** - Fixed clipping of the three-dot actions dropdown on small screens by opening it upward when there is not enough space below the toggle.

- **Global Name column fix** - Restored LuCI named-table rendering for the first `Name` / `Название` column across services and other CBI tables that use `data-title` pseudo-cells instead of real header cells.

- **Theme consistency fixes** - Improved light theme rendering for chart tooltips and removed inconsistent hostname hover coloring.

- **Internal view naming cleanup** - Renamed the realtime temperature view file to a Proton-specific path to avoid conflicts with third-party LuCI packages.

---

## [1.1.2] - 2026-04-12

# Changelog v1.1.2

## Bug Fixes

- **Login Page** — Fixed login page localization by replacing `{{ _('Login') }}` with the standard LuCI string `{{ _('Log in') }}`, allowing the correct translation to load.

- **Dynamic List Fields** — Fixed horizontal overflow in LuCI dynamic list widgets (`.cbi-dynlist`) so long values now wrap correctly instead of stretching the form layout. Thanks to `@DrStorey` for the report and the original CSS override example.

- **Light Theme Transparency** — Fixed light mode transparency by correcting the header selector and using a denser top bar background for better readability.

- **Mobile Sidebar Shadow** — Removed the unwanted edge darkening caused by the hidden mobile sidebar in both light and dark themes, while keeping a softer shadow when the menu is open.

- **Firewall Rules Table** — Restored the missing `Name` column on the Firewall → Traffic Rules page by re-enabling the LuCI pseudo-column rendered from each row’s `data-title` attribute.

- **Language & Style Layout** — Updated the Proton2025 settings insertion logic so the built-in `Table Filters` option stays in its native position on newer LuCI versions, while older LuCI builds without that option keep the previous layout.

- **APK Package Build** — Reworked the CI packaging flow so `.apk` releases are built by the official OpenWrt SDK instead of being manually repacked as `tar.gz`, fixed artifact detection for the native APK filename format used by OpenWrt, and aligned CI versioning between APK and IPK packages. Thanks to `@inteliboy` for the original report, `@RoVRy` for confirming the issue on newer OpenWrt builds, and `@fildunsky` for sharing a working APK build example.

---

## [1.1.1] - 2026-03-04

# Changelog v1.1.1

## Bug Fixes

- **Backup/Restore buttons on mobile** — Fixed overlapping buttons on screens ≤600px; buttons now stack vertically and span full width

- **Port Status cards (Overview)** — Reduced card min-width for better fit on medium screens; cards wrap earlier without overflow

- **Reboot confirmation modal — single language** — Fixed `tr()` helper using wrong variable; modal now correctly translates to all 10 supported languages

- **MTK WiFi icons (issue #11)** — Fixed `remapIcon()` failing for proprietary MTK device names, added 3-level detection: ① `data-radio-device` attribute, ② exact badge text match, ③ substring search; fixed MutationObserver race condition

- **Background gradient flash (FOUC)** — Fixed brief flash of default gradient on reload/navigation; inline `<head>` script now sets `--proton-accent-rgb` and critical inline CSS includes the full body gradient for both themes

- **Mobile burger menu tap highlight** — Fixed browser-default tap highlight color on mobile; added `-webkit-tap-highlight-color: transparent` and proper `:active` states

## Refactoring

- **Wireless frequency pipeline** — Replaced regex-based text parsing and per-frequency CSS hardcode with server-side ubus data pipeline (`network.wireless status` → `header.ut` → `data-band` attribute → CSS); JS sets only structural `data-band="2g|5g|6g|60g"`, CSS defines all colors via `tr[data-band]` selectors; works with any device names; reduced ~90 lines of hardcoded CSS to ~30 universal lines

- **Removed duplicate MutationObserver** — `markRadioDevicesAndFreq()` now runs only from `header.ut` inline observer; removed redundant calls from `menu-proton2025.js` (was triggering twice per mutation)

- **Cleaned dead code** — Removed `isWirelessDevice()` regex fallback (`/^radio\d+$/`), `BAND_COLORS` JS object, `applyFreqStyle()`, and 3 `window._proton*` exports that are no longer needed

## Proton2025 Theme v1.1.1

### 📦 Packages

- **`.ipk`** — для OpenWrt с opkg (версии до 24.x)

- **`.apk`** — для OpenWrt с apk (версии 24.10+)

### 🔧 Установка

**opkg (IPK):**

```bash

opkg install luci-theme-proton2025_*.ipk

```

**apk (APK):**

```bash

luci-theme-proton2025_1.0.4_all.apk deleted 6.03.2026

```

---

## [1.1.0] - 2026-02-28

# Changelog v1.1.0

## New Features

- **Page Width setting** - Slider (50%–100%) for ultrawide monitors, syncs via UCI

- **Log Viewer with syntax highlighting** - Severity detection, line numbers, colored gutter, toolbar with stats/filters, keyboard shortcuts (Ctrl+C/S, Home/End, F11, W, T, Esc)

- **Settings Backup & Restore** - Export/import theme settings as JSON with validation

- **Reset to Defaults button** - Elegant red button with confirmation dialog, resets both localStorage and UCI settings

- **Reboot confirmation modal** - Warning dialog before system reboot with multi-level interception

- **Services monitoring widget** - Status visualization with "Not installed" state, deep check, custom services

- **Temperature widget** - Thermal sensors monitoring

## Bug Fixes

- **WiFi overview cards** - Fixed clipping on 3+ radios, proper wrapping

- **Service monitoring** - Fixed incorrect status for ubus/rpcd, added pidof fallback

- **DHCPv6 leases table** - Added missing mobile styles

- **Log viewer** - Fixed FOUC, horizontal scroll on mobile, keyboard jumping on login

- **Zoom/Page Width sliders** - Fixed accent color, light theme contrast

- **Login button** - Fixed hover shadow ignoring accent, added active feedback

- **System time sync buttons** - Fixed escaping the field on wide screens

- **Mobile typography** - Unified font sizes (4-level scale), 16px inputs to prevent iOS zoom

- **Range inputs** - Fixed visibility on light theme with proper contrast

- **Log keyboard shortcuts** - Fixed Ctrl+C conflict with text selection

- **Log Escape handler** - Fixed memory leak on modal close

- **Reboot double-submit** - Fixed rapid double-click triggering twice

- **Interface zone badges** - Fixed contrast for light gray zones (238, 238, 238), added darker gradient

## Improvements

- **Font loading optimization** - Added `<link rel="preload">` for Inter fonts, eliminates FOUT

- **Port Status cards (Overview)** - Compact desktop layout (140-160px width, centered, max-width 800px), larger icons (32px), improved spacing

- **Inter font licensing** - Added LICENSE.txt (SIL OFL 1.1), proper attribution in README

- **Log Viewer performance** - Diff-based polling, O(1) keyword lookup, event delegation, CSS `content-visibility`

- **Log Viewer mobile** - Enlarged buttons (36×36px), vertical toolbar, horizontal scroll stats

- **Log Viewer light theme** - Complete color palette with WCAG contrast compliance

- **Login button** - Ghost style on hover (transparent bg, accent border)

- **Repo Public Keys page** - Scoped styles, full-width textarea, proper wrapping

- **RPC settings module** - Added `page_width`, `table_wrap`, `log_highlight` validation

- **Pre-installed Inter font** - Embedded variable font, decoupled from OS, forced on all form elements

## Localization

- All features translated to 10 languages: EN, RU, ZH, DE, UK, ES, PT, PL, FR, IT

- Log viewer UI, backup/restore, reboot modal, reset button fully localized

## Proton2025 Theme v1.1.0

### 📦 Packages

- **`.ipk`** — для OpenWrt с opkg (версии до 24.x)

- **`.apk`** — для OpenWrt с apk (версии 24.10+)

### 🔧 Установка

**opkg (IPK):**

```bash

opkg install luci-theme-proton2025_*.ipk

```

**apk (APK):**

```bash

apk add --allow-untrusted luci-theme-proton2025_*.apk

```

---

## [1.0.4] - 2026-02-05

# Changelog v1.0.4

## Bug Fixes

- **Fixed theme not registering after IPK/APK installation**
  - Corrected file copying in GitHub Actions workflow

  - UCI defaults file now installs properly

- **Fixed missing action buttons on Network > Devices page (desktop)**
  - Added multiple initialization attempts for dynamic tab content

  - Three-dot menu (⋮) now appears correctly on desktop view

- **Fixed APK package format validation error** (#9)
  - Changed to proper gzip compression with reproducible build flags

  - APK packages now install without format errors on OpenWrt 24.10+

- **Fixed text overflow with 3 WiFi radios on Overview page** (#9)
  - Changed service widget text from nowrap to word-break

  - Long WiFi radio names now wrap properly instead of being cut off

- **Fixed zoom/scaling setting not persisting** (#9)
  - Added event trigger to sync zoom changes to UCI

  - Zoom setting now saves correctly and persists after reboot

- **Fixed inconsistent Overview styling depending on entry URL**
  - Normalized page detection for `/cgi-bin/luci/`, `/admin/`, and `/admin/status/` aliases

  - Load Average (System load) enhancement now applies reliably across all Overview entrypoints

  - Mode menu active state no longer depends on `requestpath` being present

- **Fixed loading spinner text jumping/flickering**
  - Removed fade-in animation from spinner text

  - Loading text now appears instantly without layout shifts

---

### 📦 Packages

- **`.ipk`** — для OpenWrt с opkg (версии до 24.x)

### 🔧 Установка

**opkg (IPK):**

```bash

opkg install luci-theme-proton2025_*.ipk

```

**apk (APK):**

luci-theme-proton2025_1.0.4_all.apk deleted 06.02.2026

---

## [1.0.3] - 2026-01-31

# Changelog 1.0.3

## Fixes

- Fixed Load Average widget disappearing in Chinese and other languages

- Fixed table header border-radius (rounding now only on the first and last th)

- Fixed table style conflicts with custom packages

- Fixed table width measurement with overflow:hidden/text-overflow:ellipsis

- Removed 35 incorrect CSS selectors `body[data-page=""]` that did not match real pages

- Fixed Overview page detection logic in services-widget.js (removed fallbacks to empty data-page)

- Fixed Overview style application — they no longer affect the Realtime Graphs page (/admin/status)

- Removed invalid CSS selector `:contains()` from cascade.css (not standard CSS)

- Removed 7 `console.log` calls from production code (settings-sync.js, custom-pages.js)

- Added explanatory comments to 7 empty catch blocks in services-widget.js

- Fixed duplicated event listeners in dropdown menus (WiFi, Interfaces, Devices)

- Fixed dropdown positioning for Devices (top: 100% instead of 65%)

- Fixed action button lookup in Devices dropdown — now works with different DOM structures

## Improvements

- Rewrote Load Average lookup: now by position (9th row) with value pattern validation instead of 29 keywords

- Optimized custom-pages.js: replaced setTimeout chains with a debounced MutationObserver

- Added automatic custom page detection (custom-pages.js)

- Applied Bootstrap-compatible table styles for custom pages

- Dynamically expands the container to the right if content is wider than 990px

- Reduced table font-size on custom pages (12px)

- Synchronized page width (990px) between header.ut and cascade.css

- Added L.poll subscription to restore the widget after data updates

- Unified styles for #tabmenu and .cbi-tabmenu (same look for navigation tabs)

- Disabled custom-page styles on mobile screens (< 800px)

- Improved measurement of the table "natural" width (temporarily removing CSS constraints)

## New Features

- Added a dropdown (⋮) for action buttons on the Network → Devices page
  - Works only on desktop (≥800px); on mobile it uses regular buttons

  - Styling matches the WiFi and Interfaces dropdown

- Created a single global handler `setupGlobalDropdownHandlers()` for all dropdown menus

- Added initialization flags to prevent duplicated event handlers

## New Files

- `custom-pages.js` — automatic detection and styling for custom pages

### 📦 Packages

- **`.ipk`** — для OpenWrt с opkg (версии до 24.x)

- **`.apk`** — для OpenWrt с apk (версии 24.10+)

### 🔧 Установка

**opkg (IPK):**

```bash

opkg install luci-theme-proton2025_*.ipk

```

**apk (APK):**

```bash

apk add --allow-untrusted luci-theme-proton2025_*.apk

```

---

## [1.0.2] - 2026-01-11

# Changes in Version 1.0.2

## Fixes

- Dark/light mode is now correctly detected across different LuCI sections

- Third-party pages and plugins adapt better to the theme

- IPK installation: custom theme icons are now installed correctly

- Minor styling issues resolved (icons, labels, and colors now appear more consistently)

- Icon centering in the Port Status Grid now works on all Status pages

- Clicking a parent menu item now correctly navigates to the first page of its submenu

- Diagnostics page: dropdown buttons (IPv4 Ping, Traceroute) are now compact, and the dropdown menu correctly appears above the container

- Wireless page: the Access Point (AP) name in the Associated Stations table is now fully displayed with text wrapping instead of being truncated

## New Features

- **"Table Text Wrap" Setting**:
  - Enabled by default—long AP names now wrap to a new line

  - Can be disabled to revert to ellipsis truncation

  - Available at **System → System → Proton2025 Theme Settings**

- **Extended Language Support**:
  - Added translations for 9 languages: English, Русский, 中文, Deutsch, Українська, Español, Português, Polski, Français, Italiano

  - Automatic detection of the LuCI interface language

  - Full translations for all theme settings and widgets

- **Updated Theme Logo**—new design with a diagonal split:
  - OpenWrt WiFi arcs in the top half

  - Proton atom with orbitals in the bottom half

  - Diagonal gradient split: dark gradient (#0f1419 → #1a1f2e) / accent blue (#5e9eff → #7db2ff)

  - Accent-colored atomic core matching the theme’s primary color

- **Hybrid Theme Settings Storage (localStorage + UCI)**:
  - Settings now sync across browsers and devices

  - Included in router backups (`sysupgrade -b`)

  - Instant application without flicker (localStorage used as cache)

  - UCI serves as the source of truth—settings persist on the router

  - New RPC module `luci.proton-settings` for managing settings

  - Automatic synchronization when switching browser tabs

### Technical Details: Settings Synchronization

**New Files:**

- `/etc/config/proton2025` — UCI configuration file for theme settings

- `/usr/share/rpcd/ucode/luci.proton-settings` — RPC module for reading/writing settings

- `/www/luci-static/proton2025/settings-sync.js` — JavaScript synchronization module

**Supported Settings:**

| Setting | UCI Option | Values |

|--------|------------|--------|

| Theme Mode | `mode` | `dark`, `light` |

| Accent Color | `accent` | `default`, `blue`, `purple`, `green`, `orange`, `red` |

| Zoom Level | `zoom` | `50`–`150` |

| Transparency | `transparency` | `0`, `1` |

| Border Radius | `border_radius` | `default`, `sharp`, `extra` |

| Animations | `animations` | `0`, `1` |

| Services Widget | `services_widget` | `0`, `1` |

| Temperature Widget | `temp_widget` | `0`, `1` |

| Services Log | `services_log` | `0`, `1` |

| Table Text Wrap | `table_wrap` | `0`, `1` |

**Synchronization Logic:**

```plaintext

Page Load:

1. [sync]   localStorage → apply instantly (no flicker)

2. [async]  UCI → compare → update localStorage if different



Setting Change:

1. [sync]   localStorage → apply instantly

2. [async]  UCI → save (debounced, 500ms delay)

```

---

## [1.0.1] - 2026-01-09

## What's new in v1.0.1:

### 🔧 Bug Fixes

- **Dropdown menus** now open correctly in modal windows (Interfaces, Routing)

- **Removed extra scrollbar** when modal windows are open

- **Mobile dropdown menus** no longer shift off-screen

- **Port status icon** is now properly centered

- **Widget tooltips** no longer hidden behind other elements

- **WiFi action buttons** now use correct accent color on hover

### ✨ Improvements

- **Login page** now fully supports theme settings (colors, corners, zoom)

- **Logo** changes color with selected accent color

- **All UI elements** now correctly adapt when changing color scheme

- **Realtime graphs** (load, bandwidth) adapt to dark/light theme

### 🆕 New Features

- **Info tooltip "?"** in Services Monitor widget with status legend

- **Settings icon** for widgets changed to "sliders" style

- **Version number** displayed in footer

---

## [1.0.0] - 2026-01-04

### Первый стабильный релиз

**Особенности:**

- 🌙 Современная тёмная тема для OpenWrt 23+/24.x

- 📊 Виджет статуса системы с Load Average

- 🌍 Русская локализация

- ⚡ Поддержка ucode (без Lua)

- 📱 Адаптивный дизайн

**Установка:**

```bash

wget -O /tmp/theme.ipk https://github.com/ChesterGoodiny/luci-theme-proton2025/releases/download/v1.0.0/luci-theme-proton2025_1.0.0_all.ipk

opkg install /tmp/theme.ipk

```

---
