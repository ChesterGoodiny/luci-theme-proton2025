#!/bin/sh
# Unpack a trusted Actions ZIP on the router. Run: sh install-preview.sh [fr]
set -eu
cd "$(dirname "$0")"
lang=${1:-$(uci -q get luci.main.lang || true)}
lang=${lang%%[-_]*}
if command -v apk >/dev/null 2>&1; then
    ext=apk
else
    ext=ipk
fi
# Check the entire archive before changing the router.
sha256sum -c SHA256SUMS
set -- luci-theme-proton2025*."$ext"
[ "$#" -eq 1 ] && [ -f "$1" ] || exit 1
case "$lang" in
    de|es|fr|pt)
        set -- "$1" luci-i18n-proton2025-"$lang"*."$ext"
        [ "$#" -eq 2 ] && [ -f "$2" ] || exit 1
        ;;
    auto|'')
        echo "LuCI Auto: pass de, es, fr or pt explicitly for an optional translation."
        ;;
esac
for file do
    cut -c 67- SHA256SUMS | grep -Fxq "$file" || exit 1
done
if [ "$ext" = apk ]; then
    if [ "$#" -eq 2 ]; then
        apk add --allow-untrusted "./$1" "./$2"
    else
        apk add --allow-untrusted "./$1"
    fi
else
    opkg install "$@"
fi
