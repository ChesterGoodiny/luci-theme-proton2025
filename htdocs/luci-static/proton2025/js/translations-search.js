/**
 * Proton2025 Theme - Search Semantic Translations
 * Copyright 2025-2026 ChesterGoodiny
 * Licensed under the Apache License, Version 2.0
 * See LICENSE and NOTICE for details.
 * Semantic search translations (split out of translations.js).
 * Requires protonGetLang() from translations.js (loaded earlier).
 */

window.ProtonSearchSemanticTranslations = {
  base: {
    "status-overview": {
      title: "Status › Overview",
      category: "Status",
      description: "Dashboard, uptime, CPU, memory and router summary",
      keywords: [
        "dashboard",
        "home",
        "router",
        "overview",
        "status",
        "uptime",
        "cpu",
        "memory",
        "ram",
        "load",
      ],
    },
    "status-temperature": {
      title: "Status › Temperature",
      category: "Status",
      description: "Thermal sensors, chip temperature and peak values",
      keywords: [
        "temperature",
        "thermal",
        "sensor",
        "sensors",
        "chip temp",
        "cpu temp",
        "heat",
        "temp",
      ],
    },
    "network-interfaces": {
      title: "Network › Interfaces",
      category: "Network",
      description: "LAN, WAN, bridges, IP addressing and gateways",
      keywords: [
        "lan",
        "wan",
        "bridge",
        "pppoe",
        "gateway",
        "dhcp client",
        "ip address",
        "interface",
        "interfaces",
      ],
    },
    "network-wireless": {
      title: "Network › Wireless",
      category: "Network",
      description: "Wi-Fi radios, SSID, channels, encryption and guests",
      keywords: [
        "wifi",
        "wi-fi",
        "wireless",
        "wlan",
        "ssid",
        "radio",
        "channel",
        "guest",
        "encryption",
        "2.4g",
        "5g",
      ],
    },
    "network-firewall": {
      title: "Network › Firewall",
      category: "Network",
      description: "Zones, NAT, forwarding, port forwards and traffic rules",
      keywords: [
        "firewall",
        "nat",
        "port forward",
        "forwarding",
        "zone",
        "traffic rule",
        "open port",
        "masquerade",
      ],
    },
    "network-dhcp": {
      title: "Network › DHCP and DNS",
      category: "Network",
      description: "DHCP leases, DNS, static hosts and name resolution",
      keywords: [
        "dhcp",
        "dns",
        "lease",
        "leases",
        "static host",
        "resolver",
        "hostname",
      ],
    },
    "system-system": {
      title: "System › System",
      category: "System",
      description: "Hostname, timezone, NTP, language, logging and password",
      keywords: [
        "system",
        "hostname",
        "timezone",
        "ntp",
        "password",
        "logging",
        "language",
      ],
    },
    "system-startup": {
      title: "System › Startup",
      category: "System",
      description: "Init scripts, services, autostart and boot sequence",
      keywords: [
        "startup",
        "services",
        "service",
        "boot",
        "autostart",
        "daemon",
        "init",
        "service manager",
      ],
    },
    "system-software": {
      title: "System › Software",
      category: "System",
      description: "Package manager, repositories, install and updates",
      keywords: [
        "software",
        "packages",
        "package",
        "opkg",
        "apk",
        "repository",
        "install",
        "update",
        "plugin",
      ],
    },
  },
};

window.protonGetSemanticTranslations = function () {
  const langBase = window.protonGetLang();

  return {
    lang: window.ProtonSearchLocale ? langBase : "en",
    base: window.ProtonSearchSemanticTranslations?.base || {},
    locale: window.ProtonSearchLocale || {},
  };
};
