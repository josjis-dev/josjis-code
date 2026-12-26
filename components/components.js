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

const DEFAULT_COMPONENT_CLASS = "jj-ui";
const URL_ATTRIBUTES = new Set([
  "href",
  "src",
  "action",
  "formaction",
  "poster",
  "cite",
  "xlink:href"
]);
const BLOCKED_ELEMENT_NAMES = new Set([
  "script",
  "iframe",
  "object",
  "embed",
  "base",
  "meta"
]);
const SAFE_URL_PROTOCOLS = new Set([
  "http:",
  "https:",
  "mailto:",
  "tel:"
]);

function assertDocument() {
  if (typeof document === "undefined") {
    throw new Error("DOM APIs are not available in this environment.");
  }
}

function validateAttributeName(name) {
  if (
    typeof name !== "string" ||
    !/^[a-z][a-z0-9:._-]*$/i.test(name)
  ) {
    throw new TypeError("A valid attribute name is required.");
  }

  const normalizedName = name.toLowerCase();

  if (
    normalizedName.startsWith("on") ||
    normalizedName === "srcdoc"
  ) {
    throw new TypeError(
      `The ${name} attribute is not supported for security reasons.`
    );
  }

  return normalizedName;
}

function validateAttributeValue(name, value) {
  const normalizedName = validateAttributeName(name);

  if (URL_ATTRIBUTES.has(normalizedName)) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new TypeError(
        `The ${name} attribute must contain a non-empty URL string.`
      );
    }

    let parsedUrl;

    try {
      parsedUrl = new URL(
        value.trim(),
        document.baseURI || "https://josjis.invalid/"
      );
    } catch {
      throw new TypeError(
        `The ${name} attribute must contain a valid URL.`
      );
    }

    if (!SAFE_URL_PROTOCOLS.has(parsedUrl.protocol)) {
      throw new TypeError(
        `The ${name} attribute uses an unsupported URL scheme.`
      );
    }
  }

  return normalizedName;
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

export function createElement(tagName, options = {}) {
  assertDocument();

  if (
    typeof tagName !== "string" ||
    !/^[a-z][a-z0-9-]*$/i.test(tagName)
  ) {
    throw new TypeError("A valid element tag name is required.");
  }

  const normalizedTagName = tagName.toLowerCase();

  if (BLOCKED_ELEMENT_NAMES.has(normalizedTagName)) {
    throw new TypeError(
      `The ${tagName} element is not supported for security reasons.`
    );
  }

  const element = document.createElement(normalizedTagName);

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

    const normalizedName = validateAttributeValue(name, value);

    if (value === true) {
      element.setAttribute(normalizedName, "");
    } else {
      element.setAttribute(normalizedName, String(value));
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
        `Mount target not found: ${target}`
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
