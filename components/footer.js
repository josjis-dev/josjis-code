/**
 * Creates reusable footer components and initializes the official josjis website footer.
 */

import {
  createElement,
  createLink,
  createComponentRoot,
  mountComponent
} from "./components.js";

import {
  configReady,
  getConfig
} from "../config/config-loader.js";

const FOOTER_DESCRIPTION =
  "A community-driven ecosystem focused on learning, transparency, and development.";

const WEBSITE_LINKS = Object.freeze([
  { label: "Home", path: "/" },
  { label: "About", path: "/about.html" },
  { label: "How to Buy", path: "/buy-jjs.html" },
  { label: "Tokenomics", path: "/tokenomics.html" },
  { label: "Ecosystem Overview", path: "/ecosystem.html" },
  { label: "TxCard", path: "/txcard.html" },
  { label: "Crypto Donations", path: "/crypto-donations.html" }
]);

const COMMUNITY_LINKS = Object.freeze([
  { label: "Community LP", path: "/community-lp.html" },
  { label: "Community Builders", path: "/community-builders.html" },
  { label: "Contact", path: "/contact.html" }
]);

function normalizeLinks(links) {
  if (!Array.isArray(links)) return [];

  return links.filter(item =>
    item &&
    typeof item.label === "string" &&
    typeof item.href === "string" &&
    item.href.trim() !== ""
  );
}

export function createFooter(options = {}) {
  const {
    brandLabel = "josjis",
    description = "",
    links = [],
    copyrightYear = new Date().getFullYear(),
    copyrightText,
    className = ""
  } = options;

  const root = createComponentRoot(
    ["jj-site-footer", className].filter(Boolean).join(" ")
  );

  const container = createElement("div", {
    className: "jj-layout-container jj-footer-inner"
  });

  const content = createElement("div", {
    className: "jj-footer-content"
  });

  content.appendChild(createElement("strong", {
    className: "jj-footer-brand",
    text: brandLabel
  }));

  if (description) {
    content.appendChild(createElement("p", {
      className: "jj-footer-description",
      text: description
    }));
  }

  const validLinks = normalizeLinks(links);

  if (validLinks.length) {
    const nav = createElement("nav", {
      className: "jj-footer-navigation",
      attributes: { "aria-label": "Footer navigation" }
    });

    validLinks.forEach(item => {
      nav.appendChild(createLink(item.label, item.href, {
        className: "jj-footer-link",
        external: item.external === true,
        ariaLabel: item.ariaLabel
      }));
    });

    content.appendChild(nav);
  }

  const year = Number.isInteger(Number(copyrightYear))
    ? Number(copyrightYear)
    : new Date().getFullYear();

  container.appendChild(content);
  container.appendChild(createElement("p", {
    className: "jj-footer-copyright",
    text: copyrightText || `© ${year} ${brandLabel}. All rights reserved.`
  }));

  root.appendChild(container);
  return root;
}

export function mountFooter(target, options = {}) {
  return mountComponent(target, createFooter(options), {
    replace: options.replace !== false
  });
}

function normalizeHttpURL(value) {
  let url;

  try {
    url = new URL(value);
  } catch {
    throw new Error("Invalid URL in central configuration.");
  }

  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) {
    throw new Error("Invalid or unsupported URL in central configuration.");
  }

  return url;
}

function createPageURL(baseURL, path = "") {
  const base = baseURL.href.endsWith("/") ? baseURL.href : `${baseURL.href}/`;
  return new URL(String(path).replace(/^\\/+/, ""), base).href;
}

function appendLinkGroup(parent, title, links, baseURL) {
  const group = document.createElement("div");
  group.className = "footer-links";

  const heading = document.createElement("h4");
  heading.textContent = title;
  group.appendChild(heading);

  links.forEach(item => {
    const link = document.createElement("a");
    link.href = createPageURL(baseURL, item.path);
    link.textContent = item.label;
    group.appendChild(link);
  });

  parent.appendChild(group);
}

function appendFooterLink(parent, url, label, external = false) {
  const link = document.createElement("a");
  link.href = url;
  link.textContent = label;

  if (external) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }

  parent.appendChild(link);
}

function createOfficialWebsiteFooter(config) {
  const app = config?.app;
  const network = config?.network;
  const contracts = config?.contracts;
  const social = config?.social;

  if (
    !app?.name || !app?.tagline || !app?.websiteUrl || !app?.appUrl ||
    !app?.stakingUrl || !app?.liquidityUrl || !network?.name ||
    !network?.explorer?.tokenUrl || !contracts?.JJS_TOKEN ||
    !social?.x || !social?.telegram || !social?.tiktok
  ) {
    throw new Error("Central application configuration is incomplete.");
  }

  if (!/^0x[a-fA-F0-9]{40}$/.test(contracts.JJS_TOKEN)) {
    throw new Error("Invalid JJS token contract address.");
  }

  const urls = {
    website: normalizeHttpURL(app.websiteUrl),
    app: normalizeHttpURL(app.appUrl),
    staking: normalizeHttpURL(app.stakingUrl),
    liquidity: normalizeHttpURL(app.liquidityUrl),
    tokenExplorer: normalizeHttpURL(network.explorer.tokenUrl),
    x: normalizeHttpURL(social.x),
    telegram: normalizeHttpURL(social.telegram),
    tiktok: normalizeHttpURL(social.tiktok)
  };

  const footer = document.createElement("footer");
  footer.className = "site-footer";

  const content = document.createElement("div");
  content.className = "footer-content";

  const brand = document.createElement("div");
  brand.className = "footer-brand";

  const brandTitle = document.createElement("h3");
  brandTitle.textContent = app.name;
  const tagline = document.createElement("p");
  tagline.textContent = app.tagline;
  const description = document.createElement("p");
  description.className = "footer-description";
  description.textContent = FOOTER_DESCRIPTION;
  brand.append(brandTitle, tagline, description);
  content.appendChild(brand);

  appendLinkGroup(content, "Website", WEBSITE_LINKS, urls.website);

  const services = document.createElement("div");
  services.className = "footer-links";
  const servicesTitle = document.createElement("h4");
  servicesTitle.textContent = "Ecosystem Services";
  services.appendChild(servicesTitle);

  appendFooterLink(services, urls.app.href, "JosJis App");
  appendFooterLink(services, createPageURL(urls.app, "dashboard.html"), "Dashboard");
  appendFooterLink(services, urls.staking.href, "Staking");
  appendFooterLink(services, urls.liquidity.href, "Liquidity Center");
  appendFooterLink(services, urls.x.href, "X (Twitter)", true);
  appendFooterLink(services, urls.telegram.href, "Telegram", true);
  appendFooterLink(services, urls.tiktok.href, "TikTok", true);
  content.appendChild(services);

  appendLinkGroup(content, "Community", COMMUNITY_LINKS, urls.website);
  footer.appendChild(content);

  const contract = document.createElement("div");
  contract.className = "footer-contract";

  const contractTitle = document.createElement("h4");
  contractTitle.textContent = "Official JJS Contract";
  const networkText = document.createElement("p");
  networkText.textContent = `Network: ${network.name}`;

  const addressContainer = document.createElement("div");
  addressContainer.className = "contract-address";
  const tokenURL = createPageURL(urls.tokenExplorer, encodeURIComponent(contracts.JJS_TOKEN));
  appendFooterLink(addressContainer, tokenURL, contracts.JJS_TOKEN, true);

  const note = document.createElement("p");
  note.className = "footer-contract-note";
  note.textContent = "Always verify the official contract address before interacting with JJS.";
  contract.append(contractTitle, networkText, addressContainer, note);
  footer.appendChild(contract);

  const bottom = document.createElement("div");
  bottom.className = "footer-bottom";

  const copyright = document.createElement("p");
  copyright.textContent = `© ${new Date().getFullYear()} ${app.name}. All rights reserved.`;
  const communityNote = document.createElement("p");
  communityNote.textContent = "Built for the community.";
  bottom.append(copyright, communityNote);
  footer.appendChild(bottom);

  return footer;
}

let footerRenderPromise = null;

export async function renderFooter(target = "[data-josjis-footer]") {
  const existing = document.getElementById("josjis-shared-footer");
  if (existing) return existing;
  if (footerRenderPromise) return footerRenderPromise;

  footerRenderPromise = (async () => {
    const container = typeof target === "string"
      ? document.querySelector(target)
      : target;

    if (!container || typeof container.appendChild !== "function") {
      throw new Error("Footer target container was not found.");
    }

    await configReady;

    const config = getConfig();
    const styleURL = new URL("assets/css/shared-layout.css", config.app.websiteUrl).href;
    const styleAttribute = "data-josjis-shared-layout";
    const existingStyle = document.querySelector(`link[${styleAttribute}]`);

    if (!existingStyle) {
      const stylesheet = document.createElement("link");
      stylesheet.rel = "stylesheet";
      stylesheet.href = styleURL;
      stylesheet.setAttribute(styleAttribute, "true");

      const loaded = new Promise((resolve, reject) => {
        stylesheet.onload = resolve;
        stylesheet.onerror = () => {
          stylesheet.remove();
          reject(new Error("Unable to load shared layout stylesheet."));
        };
      });

      document.head.appendChild(stylesheet);
      await loaded;
    } else if (!existingStyle.sheet) {
      await new Promise((resolve, reject) => {
        existingStyle.addEventListener("load", resolve, { once: true });
        existingStyle.addEventListener("error", () => reject(
          new Error("Unable to load shared layout stylesheet.")
        ), { once: true });
      });
    }

    const wrapper = document.createElement("div");
    wrapper.id = "josjis-shared-footer";
    wrapper.appendChild(createOfficialWebsiteFooter(config));
    container.appendChild(wrapper);
    return wrapper;
  })();

  try {
    return await footerRenderPromise;
  } catch (error) {
    console.error("[JosJis Shared Footer] Initialization failed:", error);
    throw error;
  } finally {
    footerRenderPromise = null;
  }
}

async function initializeAutomaticFooter() {
  if (!document.querySelector("[data-josjis-footer]")) return;

  try {
    await renderFooter();
  } catch (error) {
    console.error("[JosJis Shared Footer] Automatic initialization failed:", error);
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeAutomaticFooter, { once: true });
  } else {
    initializeAutomaticFooter();
  }
}

export default {
  createFooter,
  mountFooter,
  renderFooter
};
