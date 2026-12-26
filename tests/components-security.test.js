import test from "node:test";
import assert from "node:assert/strict";
import {
  createElement,
  createLink
} from "../components/components.js";

class MockElement {
  constructor(tagName) {
    this.tagName = tagName;
    this.attributes = new Map();
    this.dataset = {};
    this.children = [];
    this.nodeType = 1;
  }

  setAttribute(name, value) {
    this.attributes.set(name, value);
  }

  appendChild(child) {
    this.children.push(child);
    return child;
  }
}

const originalDocument = globalThis.document;

test("createElement accepts safe attributes and relative URLs", () => {
  globalThis.document = {
    baseURI: "https://josjis.dev/",
    createElement: (tagName) => new MockElement(tagName),
    createTextNode: (value) => ({ nodeType: 3, textContent: value })
  };

  try {
    const element = createElement("a", {
      text: "Documentation",
      attributes: {
        href: "/docs/",
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": "Open documentation"
      }
    });

    assert.equal(element.attributes.get("href"), "/docs/");
    assert.equal(element.attributes.get("target"), "_blank");
    assert.equal(element.textContent, "Documentation");
  } finally {
    globalThis.document = originalDocument;
  }
});

test("createElement rejects inline event-handler attributes", () => {
  globalThis.document = {
    baseURI: "https://josjis.dev/",
    createElement: (tagName) => new MockElement(tagName),
    createTextNode: (value) => ({ nodeType: 3, textContent: value })
  };

  try {
    assert.throws(
      () => createElement("img", {
        attributes: { onerror: "alert(1)" }
      }),
      /not supported/i
    );
  } finally {
    globalThis.document = originalDocument;
  }
});

test("createElement rejects srcdoc attributes", () => {
  globalThis.document = {
    baseURI: "https://josjis.dev/",
    createElement: (tagName) => new MockElement(tagName),
    createTextNode: (value) => ({ nodeType: 3, textContent: value })
  };

  try {
    assert.throws(
      () => createElement("iframe", {
        attributes: { srcdoc: "<script>alert(1)</script>" }
      }),
      /not supported/i
    );
  } finally {
    globalThis.document = originalDocument;
  }
});

test("createElement rejects executable URL schemes", () => {
  globalThis.document = {
    baseURI: "https://josjis.dev/",
    createElement: (tagName) => new MockElement(tagName),
    createTextNode: (value) => ({ nodeType: 3, textContent: value })
  };

  try {
    for (const name of ["href", "src", "action", "formaction"]) {
      assert.throws(
        () => createElement("a", {
          attributes: { [name]: "javascript:alert(1)" }
        }),
        /unsupported URL scheme/i
      );
    }
  } finally {
    globalThis.document = originalDocument;
  }
});

test("createLink rejects unsafe URL schemes and accepts HTTPS", () => {
  globalThis.document = {
    baseURI: "https://josjis.dev/",
    createElement: (tagName) => new MockElement(tagName),
    createTextNode: (value) => ({ nodeType: 3, textContent: value })
  };

  try {
    assert.throws(
      () => createLink("Unsafe", "data:text/html,hello"),
      /unsupported URL scheme/i
    );

    const link = createLink("JosJis", "https://josjis.dev/", {
      external: true
    });

    assert.equal(link.attributes.get("href"), "https://josjis.dev/");
    assert.equal(link.target, "_blank");
    assert.equal(link.rel, "noopener noreferrer");
  } finally {
    globalThis.document = originalDocument;
  }
});


test("createElement rejects non-string URL attribute values", () => {
  globalThis.document = {
    baseURI: "https://josjis.dev/",
    createElement: (tagName) => new MockElement(tagName),
    createTextNode: (value) => ({ nodeType: 3, textContent: value })
  };

  try {
    assert.throws(
      () => createElement("a", {
        attributes: {
          href: {
            toString: () => "javascript:alert(1)"
          }
        }
      }),
      /non-empty URL string/i
    );

    assert.throws(
      () => createElement("img", {
        attributes: { src: 123 }
      }),
      /non-empty URL string/i
    );

    assert.throws(
      () => createElement("a", {
        attributes: { href: " " }
      }),
      /non-empty URL string/i
    );
  } finally {
    globalThis.document = originalDocument;
  }
});


test("createElement rejects active and document-control elements", () => {
  globalThis.document = {
    baseURI: "https://josjis.dev/",
    createElement: (tagName) => new MockElement(tagName),
    createTextNode: (value) => ({ nodeType: 3, textContent: value })
  };

  try {
    for (const tagName of [
      "script",
      "iframe",
      "object",
      "embed",
      "base",
      "meta"
    ]) {
      assert.throws(
        () => createElement(tagName),
        /not supported for security reasons/i,
        tagName
      );
    }
  } finally {
    globalThis.document = originalDocument;
  }
});

test("createElement normalizes safe element names", () => {
  globalThis.document = {
    baseURI: "https://josjis.dev/",
    createElement: (tagName) => new MockElement(tagName),
    createTextNode: (value) => ({ nodeType: 3, textContent: value })
  };

  try {
    const element = createElement("DIV", { text: "Safe content" });

    assert.equal(element.tagName, "div");
    assert.equal(element.textContent, "Safe content");
  } finally {
    globalThis.document = originalDocument;
  }
});
