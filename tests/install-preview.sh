#!/bin/sh
# Unpack a trusted Actions ZIP on the router. Run: sh install-preview.sh [fr]
set -eu
cd "$(dirname "$0")"
lang=${1:-$(uci -q get luci.main.lang || true)}
lang=$(printf '%s' "$lang" | tr 'A-Z_' 'a-z-')
case "$lang" in
    zh-tw|zh-tw-*|zh-hk|zh-hk-*|zh-mo|zh-mo-*|zh-hant|zh-hant-*) lang=zh-tw ;;
    zh|zh-*) lang=zh-cn ;;
    *) lang=${lang%%-*} ;;
esac
if command -v apk >/dev/null 2>&1; then
    ext=apk
else
    ext=ipk
fi
# Check the entire archive before changing the router.
sha256sum -c SHA256SUMS
set -- ./luci-theme-proton2025*."$ext"
[ "$#" -eq 1 ] && [ -f "$1" ] || exit 1
case "$lang" in
    auto|'') echo "LuCI Auto: pass the language code explicitly (for example uk or zh-tw) for an optional translation." ;;
esac
# Upgrade every installed translation as well as the active one. Older
# previews stored dictionaries at paths also owned by pre-split themes.
dir=/www/luci-static/proton2025/i18n
for code in de es fr pt ru uk it pl zh-cn zh-tw; do
    if [ "$code" = "$lang" ] || [ -f "$dir/$code.version" ] || [ -f "$dir/packs/$code.version" ]; then
        for pack in luci-i18n-proton2025-"$code"*."$ext"; do
            [ -f "$pack" ] || exit 1
            set -- "$@" "./$pack"
        done
    fi
done
for file do
    cut -c 67- SHA256SUMS | grep -Fxq "${file#./}" || exit 1
done
if [ "$ext" = apk ]; then
    apk add --allow-untrusted "$@"
else
    opkg install "$@"
fi
