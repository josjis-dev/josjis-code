import {
  createElement,
  mountComponent
} from "./components.js";

import {
  configReady,
  getConfig
} from "../config/config-loader.js";

const NAVIGATION = Object.freeze({
  docs: [
    { label: "Home", destination: "docs", path: "/" },
    { label: "Getting Started", destination: "docs", path: "/getting-started/" },
    { label: "About", destination: "docs", path: "/about/" },
    { label: "Token", destination: "docs", path: "/token/" },
    { label: "Wallet", destination: "docs", path: "/wallet/" },
    { label: "Staking", destination: "docs", path: "/staking/" },
    { label: "Liquidity", destination: "docs", path: "/liquidity/" },
    { label: "Security", destination: "docs", path: "/security/" },
    { label: "Developers", destination: "docs", path: "/developers/" },
    { label: "FAQ", destination: "docs", path: "/faq/" }
  ],
  app: [
    { label: "Home", destination: "app", path: "/" },
    { label: "Dashboard", destination: "app", path: "/dashboard.html" },
    { label: "My Assets", destination: "app", path: "/my-assets.html" },
    {
      label: "Services",
      children: [
        { label: "Staking", destination: "staking", path: "/" },
        { label: "Liquidity Center", destination: "liquidity", path: "/" }
      ]
    },
    { label: "Official Website", destination: "website", path: "/" }
  ],
  liquidity: [
    { label: "App Home", destination: "app", path: "/" },
    { label: "Dashboard", destination: "app", path: "/dashboard.html" },
    { label: "Staking", destination: "staking", path: "/" },
    { label: "Liquidity Center", destination: "liquidity", path: "/" },
    { label: "Official Website", destination: "website", path: "/" }
  ],
  staking: [
    { label: "App Home", destination: "app", path: "/" },
    { label: "Dashboard", destination: "app", path: "/dashboard.html" },
    { label: "Staking", destination: "staking", path: "/" },
    { label: "Liquidity", destination: "liquidity", path: "/" },
    { label: "Official Website", destination: "website", path: "/" }
  ],
  website: [
    { label: "Home", destination: "website", path: "/" },
    { label: "How to Buy", destination: "website", path: "/buy-jjs.html" },
    { label: "About", destination: "website", path: "/about.html" },
    {
      label: "Token",
      children: [
        { label: "Tokenomics", destination: "website", path: "/tokenomics.html" }
      ]
    },
    {
      label: "Ecosystem",
      children: [
        { label: "Ecosystem Overview", destination: "website", path: "/ecosystem.html" },
        { label: "Liquidity Center", destination: "liquidity", path: "/" },
        { label: "Community LP", destination: "website", path: "/community-lp.html" },
        { label: "Community Builders", destination: "website", path: "/community-builders.html" }
      ]
    },
    { label: "Dashboard", destination: "app", path: "/dashboard.html" },
    { label: "TxCard", destination: "website", path: "/txcard.html" },
    {
      label: "Community",
      children: [
        { label: "Donate", destination: "website", path: "/crypto-donations.html" },
        { label: "Contact", destination: "website", path: "/contact.html" }
      ]
    }
  ]
});

function getMode(target, requestedMode) {
  if (requestedMode && NAVIGATION[requestedMode]) {
    return requestedMode;
  }

  const declaredMode = target?.dataset?.josjisHeaderMode ||
    document.body?.dataset?.josjisHeaderMode;

  if (declaredMode && NAVIGATION[declaredMode]) {
    return declaredMode;
  }

  const hostname = window.location.hostname.toLowerCase();

  if (hostname.startsWith("app.")) return "app";
  if (hostname.startsWith("liquidity.")) return "liquidity";
  if (hostname.startsWith("staking.")) return "staking";
  if (hostname.startsWith("docs.")) return "docs";

  return "website";
}

function getBaseURLs(config) {
  const app = config?.app || {};
  const urls = {
    website: app.websiteUrl,
    app: app.appUrl,
    staking: app.stakingUrl,
    liquidity: app.liquidityUrl,
    docs: app.docsUrl
  };

  for (const [key, value] of Object.entries(urls)) {
    if (typeof value !== "string" || !value.trim()) {
      throw new Error(`Missing application URL in central config: ${key}`);
    }

    const parsed = new URL(value);

    if (!["https:", "http:"].includes(parsed.protocol)) {
      throw new Error(`Unsupported application URL protocol: ${key}`);
    }

    urls[key] = parsed.href.endsWith("/") ? parsed.href : `${parsed.href}/`;
  }

  return urls;
}

function resolveURL(item, urls) {
  const base = urls[item.destination];

  if (!base) {
    throw new Error(`Unknown navigation destination: ${item.destination}`);
  }

  return new URL(String(item.path || "/").replace(/^\/+/, ""), base).href;
}

function createNavigationItem(item, urls, mode, index) {
  if (Array.isArray(item.children)) {
    const dropdown = createElement("div", {
      className: "jj-nav-dropdown"
    });

    const button = createElement("button", {
      className: "jj-dropdown-toggle",
      text: item.label,
      attributes: {
        type: "button",
        "aria-expanded": "false",
        "aria-controls": `jj-submenu-${mode}-${index}`
      }
    });

    const arrow = createElement("span", {
      className: "jj-dropdown-arrow",
      text: "▾",
      attributes: { "aria-hidden": "true" }
    });

    button.appendChild(arrow);

    const menu = createElement("div", {
      className: "jj-dropdown-menu",
      attributes: { id: `jj-submenu-${mode}-${index}` }
    });

    item.children.forEach(child => {
      const href = resolveURL(child, urls);
      const link = createElement("a", {
        className: "jj-navigation-link",
        text: child.label,
        attributes: { href, "data-page-url": href }
      });
      menu.appendChild(link);
    });

    button.addEventListener("click", () => {
      const open = dropdown.classList.toggle("open");
      button.setAttribute("aria-expanded", String(open));
    });

    dropdown.append(button, menu);
    return dropdown;
  }

  const href = resolveURL(item, urls);

  return createElement("a", {
    className: "jj-navigation-link",
    text: item.label,
    attributes: { href, "data-page-url": href }
  });
}

export function createHeader(options = {}) {
  const config = getConfig();
  const urls = getBaseURLs(config);
  const mode = getMode(options.target, options.mode);
  const items = NAVIGATION[mode];

  const root = createElement("header", {
    className: "jj-site-header",
    attributes: { "data-header-mode": mode }
  });

  const brand = createElement("a", {
    className: "jj-header-brand",
    text: "josjis",
    attributes: {
      href: urls[mode],
      "aria-label": "josjis home"
    }
  });

  const toggle = createElement("button", {
    className: "jj-menu-toggle",
    attributes: {
      type: "button",
      "aria-label": "Toggle navigation",
      "aria-expanded": "false",
      "aria-controls": `jj-main-navigation-${mode}`
    }
  });

  for (let index = 0; index < 3; index += 1) {
    toggle.appendChild(createElement("span"));
  }

  const nav = createElement("nav", {
    className: "jj-main-navigation",
    attributes: {
      id: `jj-main-navigation-${mode}`,
      "aria-label": "Main navigation"
    }
  });

  items.forEach((item, index) => {
    nav.appendChild(createNavigationItem(item, urls, mode, index));
  });

  root.append(brand, toggle, nav);

  const current = new URL(window.location.href);

  root.querySelectorAll("[data-page-url]").forEach(link => {
    const target = new URL(link.dataset.pageUrl);

    if (
      target.origin === current.origin &&
      target.pathname.replace(/\/+$/, "") === current.pathname.replace(/\/+$/, "")
    ) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
      link.closest(".jj-nav-dropdown")?.classList.add("has-active");
    }
  });

  const closeMenu = () => {
    nav.classList.remove("open");
    toggle.classList.remove("active");
    toggle.setAttribute("aria-expanded", "false");
    root.querySelectorAll(".jj-nav-dropdown.open").forEach(dropdown => {
      dropdown.classList.remove("open");
      dropdown.querySelector(".jj-dropdown-toggle")
        ?.setAttribute("aria-expanded", "false");
    });
  };

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.classList.toggle("active", open);
    toggle.setAttribute("aria-expanded", String(open));
    if (!open) closeMenu();
  });

  root.querySelectorAll(".jj-main-navigation a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", event => {
    if (!root.contains(event.target)) closeMenu();
  });

  root.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  return root;
}

export function mountHeader(target, options = {}) {
  const element = createHeader({ ...options, target });
  return mountComponent(target, element, { replace: options.replace !== false });
}

export default createHeader;


const HEADER_STYLE_ATTRIBUTE = "data-josjis-code-layout";
const HEADER_STYLE_URL = new URL("../css/shared-layout.css", import.meta.url).href;

async function loadHeaderStyles() {
  const existing = document.querySelector(`link[${HEADER_STYLE_ATTRIBUTE}]`);

  if (existing?.sheet) return;

  if (existing) {
    await new Promise((resolve, reject) => {
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener("error", () => reject(
        new Error("Unable to load shared header stylesheet.")
      ), { once: true });
    });
    return;
  }

  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = HEADER_STYLE_URL;
  stylesheet.setAttribute(HEADER_STYLE_ATTRIBUTE, "true");

  const loaded = new Promise((resolve, reject) => {
    stylesheet.onload = resolve;
    stylesheet.onerror = () => {
      stylesheet.remove();
      reject(new Error("Unable to load shared header stylesheet."));
    };
  });

  document.head.appendChild(stylesheet);
  await loaded;
}

async function initializeAutomaticHeader() {
  const target = document.querySelector("[data-josjis-header]");

  if (!target) return;

  try {
    await configReady;
    await loadHeaderStyles();
    mountHeader(target, { mode: "website", replace: true });
  } catch (error) {
    console.error("[josjis] Shared header initialization failed:", error);
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeAutomaticHeader, { once: true });
  } else {
    initializeAutomaticHeader();
  }
}
