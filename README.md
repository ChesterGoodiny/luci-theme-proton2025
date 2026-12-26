# luci-theme-proton2025

English is built in. LuCI downloads the selected translation and its search vocabulary together.

A dark LuCI theme for OpenWrt 23.05+ (ucode) with an optional light mode, a
built-in page search and theme settings inside the LuCI UI.

![OpenWrt](https://img.shields.io/badge/OpenWrt-23.05%2B-blue)
![LuCI](https://img.shields.io/badge/LuCI-ucode-green)
![License](https://img.shields.io/badge/License-Apache%202.0-orange)

<div align="center">
  <img src="docs/status.png" alt="LuCI Status page with the Proton2025 theme" width="80%" />
  <img src="docs/status-sidebar.png" alt="LuCI Status page with the Proton2025 side panel" width="80%" />
</div>

<details>
<summary>More screenshots</summary>

<div align="center">
  <img src="docs/settings.png" alt="Theme settings" width="48%" />
  <img src="docs/temperature.png" alt="Temperature page" width="48%" />
  <img src="docs/system-log.png" alt="System log with highlighting" width="48%" />
  <img src="docs/wireless.png" alt="Wireless networks" width="48%" />
  <img src="docs/interfaces.png" alt="Network interfaces" width="48%" />
  <img src="docs/login.png" alt="Login page" width="48%" />
</div>

<div align="center">
  <img src="docs/status-mobile.png" alt="Status page on mobile" width="23%" />
  <img src="docs/settings-mobile.png" alt="Theme settings on mobile" width="23%" />
  <img src="docs/temperature-mobile.png" alt="Temperature page on mobile" width="23%" />
  <img src="docs/login-mobile.png" alt="Login page on mobile" width="23%" />
</div>

</details>

## Requirements

- OpenWrt 23.05 or newer with the ucode-based LuCI (`luci-base`)
- The package is architecture-independent, so one build fits every device
- Root SSH access for the commands below

## Installation

One command over root SSH. The script works out the rest itself: which package
manager the build has (`apk` or `opkg`), the current release, the exact asset
name for that format, then installs the package and switches LuCI over to the
theme.

**Theme only:**

```sh
wget -qO- https://raw.githubusercontent.com/ChesterGoodiny/luci-theme-proton2025/main/install.sh | sh
```

**Theme with dashboard widgets:**

```sh
wget -qO- https://raw.githubusercontent.com/ChesterGoodiny/luci-theme-proton2025/main/install.sh | WITH_DASHBOARD=1 sh
```

The widgets on Status → Overview are no longer part of the theme; they are being
split out into a separate package, `luci-app-proton2025-dashboard`. That package
is not published yet, so the second command currently installs the theme only and
tells you so. Once the package is released, the same command will pull it in.

Reload LuCI in the browser afterwards (Ctrl+F5). If you prefer to install the
package by hand, take the exact file name from the
[Releases page](https://github.com/ChesterGoodiny/luci-theme-proton2025/releases) —
`.apk` if `command -v apk` prints a path, `.ipk` otherwise.

### Language packages

Separate `luci-i18n-proton2025-<code>` packages provide German (de), Spanish (es),
French (fr), Portuguese (pt), Ukrainian (uk), Italian (it), Polish (pl), Simplified
Chinese (zh-cn), Traditional Chinese (zh-tw) and Russian (ru). For offline use,
install the matching language package alongside the theme. Russian keyboard layout
correction and transliteration work even without the Russian package.

The installer fetches the selected translation from the same GitHub release.
With **Auto**, after a language change or after an upgrade, the first signed-in
page requests the matching package in the background if needed. This requires
theme update permissions. Reload the page after installation. If the package
or its SHA-256 digest is unavailable, the theme uses English. For offline use,
install the theme first, then the translation of the same version and format.

**Test builds.** Extract the trusted Actions ZIP for your package manager in
an empty directory on the router. Run `sh install-preview.sh` there to verify
the files and install the theme with the configured language. With LuCI Auto,
specify the desired package, for example `sh install-preview.sh fr`. Preview
builds never request a translation from a release. You can also upload the
matching packages together in Software. **Tools → Language pack** shows
the active optional dictionary and any installation error. On release builds,
**Retry** starts a new attempt immediately.

Preview builds disable the stable updater. To migrate from an earlier preview,
use the new ZIP installer so that all installed language packages move to
`i18n/packs/`. Older releases such as 1.5.0 can then use their own bundled
dictionaries without file conflicts. Keep a settings backup before switching.

## Updating

Re-run the install command, or let the theme update itself from **System →
System → Language and Style → Tools → Check for updates**.

Settings live in `/etc/config/proton2025` and survive an upgrade.

## Removal

```sh
wget -qO- https://raw.githubusercontent.com/ChesterGoodiny/luci-theme-proton2025/main/uninstall.sh | sh
```

Switches LuCI back to the stock theme, removes the package and anything left
behind, and restarts the web server. Nothing of the theme stays on the router —
including the settings in `/etc/config/proton2025`. If you want to keep them for
a future reinstall, export the settings JSON first via **System → System →
Language and Style → Tools → Backup**, then import it after reinstalling.

## Theme settings

**System → System → Language and Style**, in four tabs:

| Tab        | Contains                                                                                                                                                                                                                      |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Appearance | Theme mode (auto / dark / light), accent colour (Neutral, Blue, Purple, Green, Orange or a custom hex value), corner radius, tab outlines, background pattern (none / grid / dots / stars), animations, transparency and blur |
| Layout     | Background pattern scale, interface zoom, page width (50–100%), desktop menu placement (top bar or sidebar)                                                                                                                   |
| Features   | System log highlighting, bundled Inter font, client-side navigation (SPA — experimental, off by default)                                                                                                                      |
| Tools      | Update check and install, search index (build, clear, size, activity log), settings backup and restore, reset to defaults                                                                                                     |

Settings are written twice: to `localStorage`, so they apply without a flash of
unstyled page, and to UCI (`/etc/config/proton2025`), so they follow the router
rather than the browser and are captured by `sysupgrade -b`.

## Search

The top bar carries a search field covering LuCI pages, tabs and individual
settings. It tolerates typos, swaps between RU and LAT keyboard layouts and
transliterates. The page index is built on demand from **Tools → Search index**
and cached on the router.

## Other features

- Status → Realtime → **Temperature** — a theme-provided page reading
  `/sys/class/thermal/` and `/sys/class/hwmon/` through its own ucode RPC
  module, with no external dependencies
- Colour-coded Load Average bars on the status page
- Automatic styling for third-party packages and custom pages
- System → **Software** → *Upload Package…* installs several files in one
  transaction. On OpenWrt 25.12+ (apk), signatures are checked by default.
  The checkbox in the upload dialog allows packages without a trusted signature
  for that batch only. The enhanced uploader requires LuCI package manager
  write access. Each upload is bound to the current session and can be used once.
- 10 interface languages: EN, RU, ZH, DE, UK, ES, PT, PL, FR, IT

The service, temperature and throughput widgets on Status → Overview are no
longer part of this theme — they are moving to a separate package,
`luci-app-proton2025-dashboard`, which is not published yet. The theme only
styles them and carries their settings through backup and restore.

## Troubleshooting

**`404 Not Found`, or `opkg`/`apk` reporting a missing file or `no such
package`.** A hand-written URL contained a `*` — `wget` does not expand
wildcards, so the literal `*` reaches GitHub. Use the install command above, or
the exact asset name from the Releases page.

**`API rate limit exceeded`.** 60 unauthenticated GitHub API requests per hour
per IP. The script falls back to the releases feed, which is not rate limited;
otherwise wait or download the file manually.

**`SSL certificate verification failed` / `wget: bad address`.** The router has
no CA bundle yet:

```sh
opkg update && opkg install ca-bundle ca-certificates
```

```sh
apk update && apk add ca-bundle ca-certificates
```

**The old style or old icons still show after an update.** Browser cache.
Hard-reload with Ctrl+F5 (Cmd+Shift+R on macOS).

**LuCI still renders the stock theme.** Check what LuCI points at and that the
files landed:

```sh
uci get luci.main.mediaurlbase   # expected: /luci-static/proton2025
ls -l /www/luci-static/proton2025
logread | grep -i uhttpd
```

If the path is wrong, set it and restart the web server:

```sh
uci set luci.main.mediaurlbase=/luci-static/proton2025
uci commit luci
/etc/init.d/uhttpd restart
```

**`/bin/sh^M: bad interpreter`.** A script saved with Windows CRLF line endings.
Fix it in place:

```sh
sed -i 's/\r$//' install.sh
```

**`apk` refuses the package.** Only packages produced by the OpenWrt
SDK/buildroot are valid; a `tar.gz` renamed to `.apk` will never install.
Releases before 1.1.2 contained such repacked files.

**Checking what is installed:**

```sh
opkg list-installed | grep -i proton2025
```

```sh
apk info -e luci-theme-proton2025
```

## Building from source

```sh
cd ~/openwrt
git clone https://github.com/ChesterGoodiny/luci-theme-proton2025 package/luci-theme-proton2025
./scripts/feeds update -a && ./scripts/feeds install -a
make menuconfig   # LuCI -> Themes -> luci-theme-proton2025
make package/luci-theme-proton2025/compile V=s
```

The package lands in `bin/packages/*/` — as `.ipk` with an opkg-based SDK, or as
`.apk` with an apk-based SDK (`CONFIG_USE_APK=y`).

## Project layout

```
htdocs/luci-static/proton2025/     # theme assets: css/, js/, i18n/, img/, icons/, fonts/
htdocs/luci-static/resources/      # LuCI-side modules: menu, dropdowns, search index,
                                   # theme settings, SPA router,
                                   # view/status/proton-temperature.js
ucode/template/themes/proton2025/  # header.ut, footer.ut, sysauth.ut
root/etc/config/proton2025         # UCI settings (a conffile — kept on upgrade)
root/usr/share/luci/menu.d/        # menu entry for the Temperature page
root/usr/share/rpcd/ucode/         # RPC: proton-search-cache, proton-settings,
                                   # proton-system, proton-temp
install.sh / uninstall.sh          # one-command install and removal
```

## License

Apache-2.0. Copyright 2025-2026 ChesterGoodiny. Project icons and bundled SVG
assets are original first-party assets covered by Apache-2.0. See LICENSE and
NOTICE for attribution details.

Third-party assets: the **Inter** font, Copyright 2020 The Inter Project Authors
(https://github.com/rsms/inter), under SIL Open Font License 1.1 — license file
at `htdocs/luci-static/proton2025/fonts/LICENSE.txt`; the **WebGL Fluid**
login animation, adapted from WebGL Fluid Simulation by Pavel Dobryakov,
Copyright (c) 2017 (https://github.com/PavelDoGreat/WebGL-Fluid-Simulation),
under the MIT License — license file at `LICENSES/MIT-fluid.txt`.

## Acknowledgements

- The optional SPA (same-document navigation) mode borrows some of its ideas
  from [luci-theme-footstrap](https://github.com/VizzleTF/luci-theme-footstrap),
  which pioneered client-side navigation for LuCI themes. The idea to bring this
  approach into this theme came from seeing it adopted by the Aurora and Shadcn
  themes (eamonxg). proton2025's router is an independent implementation built on
  the browser Navigation API.
- The alias/firstchild resolution logic is ported from LuCI's own
  `dispatcher.uc` (luci-base, Apache-2.0), so that a clicked link and a page
  reload resolve to exactly the same view.
- Thanks to [lastik9/openwrt-luci-theme-proton2025](https://github.com/lastik9/openwrt-luci-theme-proton2025)
  for helping identify the installation documentation issues that prompted this
  simpler installer flow.

### Community

Thanks goes to these wonderful people ([emoji key](https://allcontributors.org/docs/en/emoji-key)):

<!-- ALL-CONTRIBUTORS-LIST:START - Do not remove or modify this section -->
<!-- prettier-ignore-start -->
<!-- markdownlint-disable -->
<table>
  <tbody>
    <tr>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/ChesterGoodiny"><img src="https://avatars.githubusercontent.com/u/241477052?s=100" width="100px;" alt="ChesterGoodiny"/><br /><sub><b>ChesterGoodiny</b></sub></a><br /><a href="https://github.com/ChesterGoodiny/luci-theme-proton2025/commits?author=ChesterGoodiny" title="Code">💻</a> <a href="#maintenance-ChesterGoodiny" title="Maintenance">🚧</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/fildunsky"><img src="https://avatars.githubusercontent.com/u/32987666?s=100" width="100px;" alt="fildunsky"/><br /><sub><b>fildunsky</b></sub></a><br /><a href="https://github.com/ChesterGoodiny/luci-theme-proton2025/commits?author=fildunsky" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/cergo666"><img src="https://avatars.githubusercontent.com/u/24405345?s=100" width="100px;" alt="cergo666"/><br /><sub><b>cergo666</b></sub></a><br /><a href="https://github.com/ChesterGoodiny/luci-theme-proton2025/commits?author=cergo666" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/frenzydrive"><img src="https://avatars.githubusercontent.com/u/54944468?s=100" width="100px;" alt="frenzydrive"/><br /><sub><b>frenzydrive</b></sub></a><br /><a href="https://github.com/ChesterGoodiny/luci-theme-proton2025/commits?author=frenzydrive" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/smalleaves"><img src="https://avatars.githubusercontent.com/u/99544917?s=100" width="100px;" alt="smalleaves"/><br /><sub><b>smalleaves</b></sub></a><br /><a href="https://github.com/ChesterGoodiny/luci-theme-proton2025/commits?author=smalleaves" title="Documentation">📖</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/DoubleThePsycho"><img src="https://avatars.githubusercontent.com/u/27337177?s=100" width="100px;" alt="DoubleThePsycho"/><br /><sub><b>DoubleThePsycho</b></sub></a><br /><a href="https://github.com/ChesterGoodiny/luci-theme-proton2025/commits?author=DoubleThePsycho" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/zcluo"><img src="https://avatars.githubusercontent.com/u/642516?s=100" width="100px;" alt="zcluo"/><br /><sub><b>zcluo</b></sub></a><br /><a href="https://github.com/ChesterGoodiny/luci-theme-proton2025/commits?author=zcluo" title="Code">💻</a></td>
    </tr>
    <tr>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/228peace"><img src="https://avatars.githubusercontent.com/u/36070060?s=100" width="100px;" alt="228peace"/><br /><sub><b>228peace</b></sub></a><br /><a href="https://github.com/ChesterGoodiny/luci-theme-proton2025/commits?author=228peace" title="Code">💻</a> <a href="https://github.com/ChesterGoodiny/luci-theme-proton2025/pull/116" title="Translation">🌍</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/BalderSKY"><img src="https://avatars.githubusercontent.com/u/176767717?s=100" width="100px;" alt="BalderSKY"/><br /><sub><b>BalderSKY</b></sub></a><br /><a href="https://github.com/ChesterGoodiny/luci-theme-proton2025/commits?author=BalderSKY" title="Code">💻</a> <a href="https://github.com/ChesterGoodiny/luci-theme-proton2025/pull/134/files" title="Tests">⚠️</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/SanzarRehman"><img src="https://avatars.githubusercontent.com/u/47343673?s=100" width="100px;" alt="SanzarRehman"/><br /><sub><b>SanzarRehman</b></sub></a><br /><a href="https://github.com/ChesterGoodiny/luci-theme-proton2025/commits?author=SanzarRehman" title="Code">💻</a></td>
    </tr>
  </tbody>
</table>

<!-- markdownlint-restore -->
<!-- prettier-ignore-end -->

<!-- ALL-CONTRIBUTORS-LIST:END -->

This project follows the [all-contributors](https://github.com/all-contributors/all-contributors) specification. Contributions of any kind are welcome!

## Star history

<a href="https://www.star-history.com/?repos=ChesterGoodiny%2Fluci-theme-proton2025&type=date&legend=top-left">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=ChesterGoodiny/luci-theme-proton2025&type=date&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=ChesterGoodiny/luci-theme-proton2025&type=date&legend=top-left" />
   <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=ChesterGoodiny/luci-theme-proton2025&type=date&legend=top-left" />
 </picture>
</a>
