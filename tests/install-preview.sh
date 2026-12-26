#!/bin/sh
# Unpack a trusted Actions ZIP on the router. Run: sh install-preview.sh [fr]
set -eu
cd "$(dirname "$0")"
lang=${1:-}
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
# Never infer consent from LuCI settings or previously installed packages.
case "$lang" in
    auto|en|'') echo "Installing the theme only. Pass a language code to include a translation." ;;
    de|es|fr|pt|ru|uk|it|pl|zh-cn|zh-tw)
        for pack in luci-i18n-proton2025-"$lang"[_-][0-9]*."$ext"; do
            [ -f "$pack" ] || exit 1
            set -- "$@" "./$pack"
        done ;;
    *) echo "Unsupported language: $lang" >&2; exit 1 ;;
esac
for file do
    cut -c 67- SHA256SUMS | grep -Fxq "${file#./}" || exit 1
done
if [ "$ext" = apk ]; then
    apk add --allow-untrusted "$@"
else
    opkg install "$@"
fi
