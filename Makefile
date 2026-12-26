#
# Copyright 2025-2026 ChesterGoodiny
#
# Licensed under the Apache License, Version 2.0.
# See LICENSE and NOTICE for details.
#
# Simplified Makefile for APK/IPK compatibility
# Thanks to @smalleaves for the suggestion (GitHub issue #8)
#

include $(TOPDIR)/rules.mk

PKG_NAME:=luci-theme-proton2025
# Дефолт для локальной сборки без тега; в CI перекрывается тегом релиза.
PROTON_VERSION?=1.5.0.2
PROTON_RELEASE?=1

PKG_VERSION:=$(PROTON_VERSION)
PKG_RELEASE:=$(PROTON_RELEASE)

LUCI_TITLE:=Proton2025 - Elegant Dark Theme for LuCI
LUCI_DEPENDS:=+luci-base +uhttpd-mod-ubus
LUCI_PKGARCH:=all

LUCI_MINIFY_CSS:=0
LUCI_MINIFY_UT:=0
PKG_LICENSE:=Apache-2.0 MIT
PKG_LICENSE_FILES:=LICENSE NOTICE LICENSES/MIT-fluid.txt

define Package/$(PKG_NAME)/conffiles
/etc/config/proton2025
endef

# luci.mk registers the main package during inclusion. Split the staged
# htdocs tree before either package is assembled, leaving the source intact.
PROTON_LOCALES:=de es fr pt ru uk it pl zh-cn zh-tw
PROTON_DICT_de:=DE-de
PROTON_DICT_fr:=FR-fr
PROTON_DICT_es:=ES-es
PROTON_DICT_pt:=PT-pt
PROTON_DICT_ru:=RU-ru
PROTON_DICT_uk:=UK-uk
PROTON_DICT_it:=IT-it
PROTON_DICT_pl:=PL-pl
PROTON_DICT_zh-cn:=ZH-zh
PROTON_DICT_zh-tw:=ZH-tw

define ProtonSplitLocales
	$(SED) 's/@PROTON_VERSION@/$(subst _rc,-rc,$(subst ~rc,-rc,$(PROTON_VERSION)))/g' $(PKG_BUILD_DIR)/ucode/template/themes/proton2025/*.ut
	rm -f $(foreach lang,$(PROTON_LOCALES),$(PKG_BUILD_DIR)/htdocs/luci-static/proton2025/i18n/$(PROTON_DICT_$(lang)).js)
	echo '$(PROTON_VERSION)-r$(PROTON_RELEASE)' > $(PKG_BUILD_DIR)/htdocs/luci-static/proton2025/i18n/theme.version
endef
Hooks/Prepare/Post += ProtonSplitLocales

# luci.mk evaluates BuildPackage immediately. Define the removal hook first
# so the SDK emits IPK postrm and APK post-deinstall.
define Package/$(PKG_NAME)/postrm
#!/bin/sh
[ "$$PKG_UPGRADE" = "1" ] && exit 0
case "$$1" in
	upgrade|failed-upgrade|abort-*|disappear) exit 0 ;;
esac
[ -n "$$IPKG_INSTROOT" ] || {
	# Откатываем регистрации темы в /etc/config/luci, чтобы после удаления
	# она не оставалась активной и в выпадающем списке тем (issue #75).
	proton_luci_changed=0
	if uci -q get luci.main.mediaurlbase 2>/dev/null | grep -Eq '^/luci-static/proton2025/?$$'; then
		if [ -d /www/luci-static/bootstrap ]; then
			uci set luci.main.mediaurlbase="/luci-static/bootstrap"
		elif [ -d /www/luci-static/openwrt2020 ]; then
			uci set luci.main.mediaurlbase="/luci-static/openwrt2020"
		else
			# Ни одного знакомого пакета тем нет: снимаем опцию, LuCI подставит дефолт.
			uci -q delete luci.main.mediaurlbase >/dev/null 2>&1 || true
		fi
		proton_luci_changed=1
	fi
	if uci -q get luci.themes.Proton2025 2>/dev/null | grep -Eq '^/luci-static/proton2025/?$$'; then
		uci -q delete luci.themes.Proton2025 >/dev/null 2>&1 || true
		proton_luci_changed=1
	fi
	[ "$$proton_luci_changed" = "1" ] && uci commit luci
	# Настройки темы удаляются вместе с пакетом: экспорт JSON через
	# Инструменты -> Резервная копия остаётся единственным способом сохранить их.
	# Строго имена собственной темы: proton2025 и её opkg-копия конффайла;
	# proton2025_dashboard и прочие чужие каталоги не затрагиваются.
	rm -f /etc/config/proton2025 /etc/config/proton2025-opkg >/dev/null 2>&1 || true
	# opkg/apk оставляют пустые каталоги — выносим в best-effort.
	for d in \
		/www/luci-static/proton2025/css /www/luci-static/proton2025/js \
		/www/luci-static/proton2025/i18n/packs /www/luci-static/proton2025/i18n /www/luci-static/proton2025/img \
		/www/luci-static/proton2025/icons /www/luci-static/proton2025/fonts \
		/www/luci-static/proton2025 \
		/usr/share/ucode/luci/template/themes/proton2025 \
		/usr/lib/ucode/luci/template/themes/proton2025; do
		rmdir "$$d" >/dev/null 2>&1 || true
	done
	/etc/init.d/rpcd restart >/dev/null 2>&1 || true
	rm -f /tmp/proton-search-prefetch-cache.json /tmp/proton-search-prefetch-cache.json.part-* /tmp/proton-search-prefetch-cache-meta.json >/dev/null 2>&1 || true
	rm -rf /tmp/proton-search-cache /tmp/proton-search-cache-meta >/dev/null 2>&1 || true
	rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache >/dev/null 2>&1 || true
	/etc/init.d/uhttpd reload >/dev/null 2>&1 || /etc/init.d/uhttpd restart >/dev/null 2>&1 || true
}

exit 0
endef

include $(TOPDIR)/feeds/luci/luci.mk

define ProtonLocalePackage
define Package/luci-i18n-proton2025-$(1)
	SECTION:=luci
	CATEGORY:=LuCI
	SUBMENU:=Translations
	TITLE:=Proton2025 translation ($(1))
	PKGARCH:=all
	DEPENDS:=+luci-theme-proton2025
endef

define Package/luci-i18n-proton2025-$(1)/install
	$$(INSTALL_DIR) $$(1)/www/luci-static/proton2025/i18n/packs
	$$(INSTALL_DATA) $(CURDIR)/htdocs/luci-static/proton2025/i18n/$(PROTON_DICT_$(1)).js $$(1)/www/luci-static/proton2025/i18n/packs/
	echo '$(PROTON_VERSION)-r$(PROTON_RELEASE)' > $$(1)/www/luci-static/proton2025/i18n/packs/$(1).version
endef
endef

define Package/$(PKG_NAME)/postinst
#!/bin/sh
[ -n "$$IPKG_INSTROOT" ] || {
	ubus_config_changed=0
	if ! uci -q get uhttpd.main.ubus_prefix >/dev/null; then
		uci set uhttpd.main.ubus_prefix='/ubus'
		ubus_config_changed=1
	fi
	if ! uci -q get uhttpd.main.ubus_socket >/dev/null; then
		uci set uhttpd.main.ubus_socket='/var/run/ubus/ubus.sock'
		ubus_config_changed=1
	fi
	if [ "$$ubus_config_changed" = "1" ]; then
		uci commit uhttpd
	fi
	[ -f /etc/uci-defaults/30_luci-theme-proton2025 ] && sh /etc/uci-defaults/30_luci-theme-proton2025 >/dev/null 2>&1 || true
	rm -f /tmp/proton-search-prefetch-cache.json /tmp/proton-search-prefetch-cache-meta.json >/dev/null 2>&1 || true
	rm -rf /tmp/proton-search-cache /tmp/proton-search-cache-meta >/dev/null 2>&1 || true
	rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache >/dev/null 2>&1 || true
	# Перезапуск в фоне с задержкой: при обновлении из настроек темы этот
	# скрипт выполняется внутри RPC-вызова installUpdate, и синхронный
	# рестарт rpcd/uhttpd обрывал вызов до ответа: UI показывал ошибку,
	# хотя пакет уже установлен.
	( trap "" HUP
	  sleep 3
	  /etc/init.d/rpcd restart
	  /etc/init.d/uhttpd reload || /etc/init.d/uhttpd restart
	) </dev/null >/dev/null 2>&1 &
}

exit 0
endef

# call BuildPackage - OpenWrt buildroot signature
$(foreach lang,$(PROTON_LOCALES),$(eval $(call ProtonLocalePackage,$(lang))))
$(foreach lang,$(PROTON_LOCALES),$(eval $(call BuildPackage,luci-i18n-proton2025-$(lang))))
