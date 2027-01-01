import test from "node:test";
import assert from "node:assert/strict";

class TestElement {
  constructor(tagName = "div") {
    this.tagName = tagName;
    this.attributes = new Map();
    this.children = [];
    this.dataset = {};
    this.style = {};
    this.listeners = new Map();
    this.textContent = "";
    this.value = "";
    this.hidden = false;
  }

  addEventListener(type, listener) {
    this.listeners.set(type, listener);
  }

  append(...children) {
    this.children.push(...children);
  }

  replaceChildren(...children) {
    this.children = [...children];
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }

  getAttribute(name) {
    return this.attributes.get(name) ?? null;
  }
}

class MemoryStorage {
  values = new Map();

  getItem(key) {
    return this.values.get(key) ?? null;
  }

  setItem(key, value) {
    this.values.set(key, String(value));
  }
}

test("overweight suitcase fill is capped while its caption shows actual percentage", async () => {
  const selectors = [
    "#add-item-form",
    "#packing-list",
    "#item-count",
    "#limit-form",
    "#weight-limit",
    "#weight-limit-error",
    "#storage-message",
    "#total-weight",
    "#weight-status",
    "#weight-status-text",
    "#suitcase-visual",
    "#suitcase-description",
    "#suitcase-fill",
    "#suitcase-fill-caption",
    "#suitcase-limit-label",
    "#progress-ring-value",
    "#progress-ring-text",
    ".progress-ring",
    "#packing-progress",
    "#packing-progress-detail",
  ];
  const elements = new Map(
    selectors.map((selector) => [selector, new TestElement()]),
  );
  const document = {
    querySelector(selector) {
      return elements.get(selector) ?? null;
    },
    createElement(tagName) {
      return new TestElement(tagName);
    },
    createElementNS(_namespace, tagName) {
      return new TestElement(tagName);
    },
    createDocumentFragment() {
      return new TestElement("#document-fragment");
    },
    createTextNode(text) {
      return text;
    },
  };
  const localStorage = new MemoryStorage();
  localStorage.setItem(
    "packsmart.state",
    JSON.stringify({
      version: 1,
      weightLimitUnits: 300,
      items: [
        {
          id: "over-limit",
          name: "Test item",
          weightUnits: 320,
          quantity: 1,
          packed: false,
        },
      ],
    }),
  );

  const globalNames = ["document", "HTMLElement", "localStorage"];
  const previousGlobals = new Map(
    globalNames.map((name) => [
      name,
      Object.getOwnPropertyDescriptor(globalThis, name),
    ]),
  );

  try {
    Object.defineProperties(globalThis, {
      document: { configurable: true, writable: true, value: document },
      HTMLElement: { configurable: true, writable: true, value: TestElement },
      localStorage: { configurable: true, writable: true, value: localStorage },
    });

    await import("../app.js");

    assert.equal(
      elements.get("#suitcase-fill").getAttribute("height"),
      "266",
      "visual suitcase fill should remain capped at 100%",
    );
    assert.equal(
      elements.get("#suitcase-fill-caption").textContent,
      "107% of your luggage limit",
      "caption should show actual rounded weight as a percentage of the limit",
    );
    assert.equal(elements.get("#weight-status").dataset.status, "overweight");
  } finally {
    for (const [name, descriptor] of previousGlobals) {
      if (descriptor) {
        Object.defineProperty(globalThis, name, descriptor);
      } else {
        delete globalThis[name];
      }
    }
  }
});
