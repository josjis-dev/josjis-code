/**
 * ============================================================
 * Project: josjis-code
 * File: components/header.js
 * Description: Creates and mounts reusable site header components.
 *
 * Responsibilities:
 * - Create the shared site header structure.
 * - Render brand information and navigation links.
 * - Support optional descriptions and accessibility labels.
 * - Mount the header into a document target.
 *
 * Dependencies:
 * - ./components.js
 *
 * Public API:
 * - createHeader()
 * - mountHeader()
 * - default createHeader
 *
 * Architecture:
 * - ES Module
 * - Shared UI component
 * ============================================================
 */

// ------------------------------------------------------------
// Imports
// ------------------------------------------------------------

import {
  createElement,
  createLink,
  createComponentRoot,
  mountComponent
} from "./components.js";

// ------------------------------------------------------------
// Private Functions
// ------------------------------------------------------------

function normalizeLinks(links) {
  if (!Array.isArray(links)) {
    return [];
  }

  return links.filter((item) =>
    item &&
    typeof item.label === "string" &&
    typeof item.href === "string" &&
    item.href.trim() !== ""
  );
}

// ------------------------------------------------------------
// Public Functions
// ------------------------------------------------------------

export function createHeader(options = {}) {
  const {
    brandLabel = "josjis",
    brandHref = "/",
    brandDescription = "",
    links = [],
    ariaLabel = "Main navigation",
    className = ""
  } = options;

  const root = createComponentRoot(
    ["jj-site-header", className]
      .filter(Boolean)
      .join(" ")
  );

  const container = createElement("div", {
    className: "jj-layout-container jj-header-inner"
  });

  const brand = createElement("div", {
    className: "jj-header-brand"
  });

  brand.appendChild(
    createLink(brandLabel, brandHref, {
      className: "jj-brand-link"
    })
  );

  if (brandDescription) {
    brand.appendChild(
      createElement("span", {
        className: "jj-brand-description",
        text: brandDescription
      })
    );
  }

  container.appendChild(brand);

  const validLinks = normalizeLinks(links);

  if (validLinks.length) {
    const nav = createElement("nav", {
      className: "jj-header-navigation",
      attributes: {
        "aria-label": ariaLabel
      }
    });

    const list = createElement("ul", {
      className: "jj-navigation-list"
    });

    validLinks.forEach((item) => {
      const listItem = createElement("li");

      listItem.appendChild(
        createLink(item.label, item.href, {
          className: "jj-navigation-link",
          external: item.external === true,
          ariaLabel: item.ariaLabel
        })
      );

      list.appendChild(listItem);
    });

    nav.appendChild(list);
    container.appendChild(nav);
  }

  root.appendChild(container);

  return root;
}

export function mountHeader(target, options = {}) {
  return mountComponent(
    target,
    createHeader(options),
    {
      replace: options.replace !== false
    }
  );
}

// ------------------------------------------------------------
// Default Export
// ------------------------------------------------------------

export default createHeader;
