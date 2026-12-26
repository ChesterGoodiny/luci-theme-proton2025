#!/bin/sh
# Exercise the packaged removal hook in CI with disposable paths and a fake UCI.
set -eu
sandbox=$(mktemp -d)
trap 'rm -rf "$sandbox"' EXIT
cd "$sandbox"
mkdir -p etc/config www/luci-static/bootstrap tmp
sed -e 's|/etc/|./etc/|g' -e 's|/tmp/|./tmp/|g' -e 's|/usr/|./usr/|g' -e 's|/www/|./www/|g' "$1" > hook
cat > uci <<'EOF'
#!/bin/sh
[ "$1" != -q ] || shift
case "$1 $2" in
  'get luci.main.mediaurlbase') echo "$ACTIVE" ;;
  'get luci.themes.Proton2025') echo /luci-static/proton2025 ;;
  *) echo "$*" >> changes ;;
esac
EOF
chmod +x uci
export PATH="$sandbox:$PATH" ACTIVE=/luci-static/proton2025
touch etc/config/proton2025 etc/config/proton2025_dashboard
PKG_UPGRADE=1 sh hook
sh hook upgrade 2.0
IPKG_INSTROOT="$sandbox" sh hook remove
test ! -e changes
test -f etc/config/proton2025
sh hook remove
grep -Fxq 'set luci.main.mediaurlbase=/luci-static/bootstrap' changes
grep -Fxq 'delete luci.themes.Proton2025' changes
grep -Fxq 'commit luci' changes
test ! -e etc/config/proton2025
test -f etc/config/proton2025_dashboard
: > changes
ACTIVE=/luci-static/proton2025-custom sh hook remove
if grep -q mediaurlbase changes; then exit 1; fi
grep -Fxq 'delete luci.themes.Proton2025' changes
