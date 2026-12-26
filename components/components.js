/**
 * ============================================================
 * Project: josjis-code
 * File: components/components.js
 * Description: Provides shared DOM component creation and mounting utilities.
 *
 * Responsibilities:
 * - Create and configure DOM elements.
 * - Safely append text, nodes, and arrays of children.
 * - Create validated links.
 * - Resolve component mount targets.
 * - Mount reusable components into the document.
 *
 * Dependencies:
 * - Browser DOM APIs.
 *
 * Public API:
 * - createElement()
 * - createLink()
 * - resolveTarget()
 * - mountComponent()
 * - createComponentRoot()
 *
 * Architecture:
 * - ES Module
 * - Shared UI infrastructure
 * ============================================================
 */

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

const DEFAULT_COMPONENT_CLASS = "jj-ui";

// ------------------------------------------------------------
// Private Functions
// ------------------------------------------------------------

function assertDocument() {
  if (typeof document === "undefined") {
    throw new Error("DOM APIs are not available in this environment.");
  }
}

function appendValue(parent, value) {
  if (value === null || value === undefined || value === false) {
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item) => appendValue(parent, item));
    return;
  }

  if (typeof Node !== "undefined" && value instanceof Node) {
    parent.appendChild(value);
    return;
  }

  parent.appendChild(document.createTextNode(String(value)));
}

// ------------------------------------------------------------
// Public Functions
// ------------------------------------------------------------

export function createElement(tagName, options = {}) {
  assertDocument();

  if (
    typeof tagName !== "string" ||
    !/^[a-z][a-z0-9-]*$/i.test(tagName)
  ) {
    throw new TypeError("A valid element tag name is required.");
  }

  const element = document.createElement(tagName);

  const {
    className,
    text,
    attributes = {},
    dataset = {},
    children
  } = options;

  if (className) {
    element.className = className;
  }

  Object.entries(attributes).forEach(([name, value]) => {
    if (
      value === null ||
      value === undefined ||
      value === false
    ) {
      return;
    }

    if (name.toLowerCase().startsWith("on")) {
      throw new TypeError(
        "Inline event-handler attributes are not supported."
      );
    }

    if (value === true) {
      element.setAttribute(name, "");
    } else {
      element.setAttribute(name, String(value));
    }
  });

  Object.entries(dataset).forEach(([name, value]) => {
    if (value !== null && value !== undefined) {
      element.dataset[name] = String(value);
    }
  });

  if (text !== null && text !== undefined) {
    element.textContent = String(text);
  }

  appendValue(element, children);

  return element;
}

export function createLink(label, href, options = {}) {
  if (typeof href !== "string" || href.trim() === "") {
    throw new TypeError(
      "A non-empty link destination is required."
    );
  }

  const destination = href.trim();

  const hasScheme =
    /^[a-z][a-z\d+.-]*:/i.test(destination);

  const safeScheme =
    /^(https?:|mailto:|tel:)/i.test(destination);

  if (hasScheme && !safeScheme) {
    throw new TypeError(
      "The link destination uses an unsupported URL scheme."
    );
  }

  const link = createElement("a", {
    className: options.className || "",
    text: label,
    attributes: {
      href: destination
    }
  });

  if (options.external) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }

  if (options.ariaLabel) {
    link.setAttribute(
      "aria-label",
      options.ariaLabel
    );
  }

  return link;
}

export function resolveTarget(target) {
  assertDocument();

  if (typeof target === "string") {
    const element = document.querySelector(target);

    if (!element) {
      throw new Error(
        \`Mount target not found: \${target}\`
      );
    }

    return element;
  }

  if (
    target &&
    typeof target.replaceChildren === "function"
  ) {
    return target;
  }

  throw new TypeError(
    "Mount target must be an element or a valid selector."
  );
}

export function mountComponent(
  target,
  component,
  options = {}
) {
  const mountTarget = resolveTarget(target);

  if (
    !component ||
    typeof component.nodeType !== "number"
  ) {
    throw new TypeError(
      "Component must be a DOM node."
    );
  }

  if (options.replace !== false) {
    mountTarget.replaceChildren(component);
  } else {
    mountTarget.appendChild(component);
  }

  return component;
}

export function createComponentRoot(className = "") {
  return createElement("div", {
    className: [
      DEFAULT_COMPONENT_CLASS,
      className
    ].filter(Boolean).join(" ")
  });
}
