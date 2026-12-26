/**
 * ============================================================
 * Project: josjis-code
 * File: components/footer.js
 * Description: Creates and mounts reusable site footer components.
 *
 * Responsibilities:
 * - Create the shared site footer structure.
 * - Render brand information and descriptions.
 * - Render footer navigation links.
 * - Generate copyright information.
 * - Mount the footer into a document target.
 *
 * Dependencies:
 * - ./components.js
 *
 * Public API:
 * - createFooter()
 * - mountFooter()
 * - default createFooter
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
    ["jj-site-footer", className]
      .filter(Boolean)
      .join(" ")
  );

  const container = createElement("div", {
    className: "jj-layout-container jj-footer-inner"
  });

  const content = createElement("div", {
    className: "jj-footer-content"
  });

  content.appendChild(
    createElement("strong", {
      className: "jj-footer-brand",
      text: brandLabel
    })
  );

  if (description) {
    content.appendChild(
      createElement("p", {
        className: "jj-footer-description",
        text: description
      })
    );
  }

  const validLinks = normalizeLinks(links);

  if (validLinks.length) {
    const nav = createElement("nav", {
      className: "jj-footer-navigation",
      attributes: {
        "aria-label": "Footer navigation"
      }
    });

    validLinks.forEach((item) => {
      nav.appendChild(
        createLink(item.label, item.href, {
          className: "jj-footer-link",
          external: item.external === true,
          ariaLabel: item.ariaLabel
        })
      );
    });

    content.appendChild(nav);
  }

  const year = Number.isInteger(Number(copyrightYear))
    ? Number(copyrightYear)
    : new Date().getFullYear();

  const notice = copyrightText ||
    \`© \${year} \${brandLabel}. All rights reserved.\`;

  container.appendChild(content);

  container.appendChild(
    createElement("p", {
      className: "jj-footer-copyright",
      text: notice
    })
  );

  root.appendChild(container);

  return root;
}

export function mountFooter(target, options = {}) {
  return mountComponent(
    target,
    createFooter(options),
    {
      replace: options.replace !== false
    }
  );
}

// ------------------------------------------------------------
// Default Export
// ------------------------------------------------------------

export default createFooter;
