import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("weight status badge exposes a status role", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

  assert.match(
    html,
    /<span\b(?=[^>]*\bid="weight-status")(?=[^>]*\brole="status")[^>]*>/,
  );
});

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
    this.parentElement = null;
  }

  addEventListener(type, listener) {
    this.listeners.set(type, listener);
  }

  append(...children) {
    for (const child of children) {
      if (child instanceof TestElement && child.tagName === "#document-fragment") {
        this.append(...child.children);
        child.children = [];
      } else {
        if (child instanceof TestElement) {
          child.parentElement = this;
        }
        this.children.push(child);
      }
    }
  }

  replaceChildren(...children) {
    this.children = [];
    this.append(...children);
  }

  get elements() {
    const form = this;
    return new Proxy(
      {
        namedItem(name) {
          return findDescendant(form, (element) => element.name === name);
        },
      },
      {
        get(target, property) {
          if (property in target) {
            return target[property];
          }
          return findDescendant(form, (element) => element.name === property);
        },
      },
    );
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] ?? null;
  }

  querySelectorAll(selector) {
    return getDescendants(this).filter((element) =>
      matchesSelector(element, selector, this),
    );
  }

  dispatch(type, event = {}) {
    this.listeners.get(type)?.({
      target: this,
      preventDefault() {},
      ...event,
    });
  }

  click() {
    this.dispatch("click");
  }

  focus() {
    this.focused = true;
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }

  getAttribute(name) {
    return this.attributes.get(name) ?? null;
  }

  removeAttribute(name) {
    this.attributes.delete(name);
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

function getDescendants(element) {
  return element.children.flatMap((child) =>
    child instanceof TestElement
      ? [child, ...getDescendants(child)]
      : [],
  );
}

function findDescendant(element, predicate) {
  return getDescendants(element).find(predicate) ?? null;
}

function matchesSelector(element, selector, root) {
  const errorMatch = selector.match(/^\[data-error-for="([^"]+)"\]$/);
  if (errorMatch) {
    return element.dataset.errorFor === errorMatch[1];
  }
  if (selector === "[data-error-for]") {
    return element.dataset.errorFor !== undefined;
  }

  const classMatch = selector.match(/^\.([\w-]+)$/);
  if (classMatch) {
    return element.className?.split(/\s+/).includes(classMatch[1]) ?? false;
  }

  const inputMatch = selector.match(/input\[name=['"]([^'"]+)['"]\]/);
  if (inputMatch) {
    if (element.tagName !== "input" || element.name !== inputMatch[1]) {
      return false;
    }
    if (selector.includes(".edit-form")) {
      let ancestor = element.parentElement;
      while (ancestor && ancestor !== root) {
        if (ancestor.className?.split(/\s+/).includes("edit-form")) {
          return true;
        }
        ancestor = ancestor.parentElement;
      }
      return false;
    }
    return true;
  }

  return false;
}

function createField(form, name, value = "") {
  const input = new TestElement("input");
  input.name = name;
  input.value = value;
  const error = new TestElement("p");
  error.dataset.errorFor = name;
  form.append(input, error);
  return { input, error };
}

async function createAppHarness(moduleKey) {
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
  const addForm = new TestElement("form");
  const addFields = {
    name: createField(addForm, "name"),
    weight: createField(addForm, "weight", "1.00"),
    quantity: createField(addForm, "quantity", "1"),
    packed: new TestElement("input"),
  };
  addFields.packed.name = "packed";
  addFields.packed.checked = false;
  addForm.append(addFields.packed);
  elements.set("#add-item-form", addForm);

  const limitForm = new TestElement("form");
  const limitField = createField(limitForm, "weightLimit", "5.00");
  elements.set("#limit-form", limitForm);
  elements.set("#weight-limit", limitField.input);
  elements.set("#weight-limit-error", limitField.error);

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
      weightLimitUnits: 500,
      items: [
        {
          id: "existing-item",
          name: "Existing item",
          weightUnits: 100,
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
  Object.defineProperties(globalThis, {
    document: { configurable: true, writable: true, value: document },
    HTMLElement: { configurable: true, writable: true, value: TestElement },
    localStorage: { configurable: true, writable: true, value: localStorage },
  });

  try {
    await import(`../app.js?${moduleKey}`);
  } catch (error) {
    restoreGlobals(globalNames, previousGlobals);
    throw error;
  }

  return {
    elements,
    addFields,
    addForm,
    limitField,
    limitForm,
    restore() {
      restoreGlobals(globalNames, previousGlobals);
    },
  };
}

function restoreGlobals(globalNames, previousGlobals) {
  for (const name of globalNames) {
    const descriptor = previousGlobals.get(name);
    if (descriptor) {
      Object.defineProperty(globalThis, name, descriptor);
    } else {
      delete globalThis[name];
    }
  }
}

function submitForm(form) {
  form.dispatch("submit");
}

function inputField(form, input, value) {
  input.value = value;
  form.dispatch("input", { target: input });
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

test("add form keeps its name error until the name is valid", async () => {
  const app = await createAppHarness("bug-002-add");
  try {
    const { addFields, addForm } = app;
    addFields.name.input.value = "   ";
    submitForm(addForm);

    assert.notEqual(addFields.name.error.textContent, "");
    assert.equal(addFields.name.input.getAttribute("aria-invalid"), "true");

    inputField(addForm, addFields.name.input, "    ");
    assert.notEqual(
      addFields.name.error.textContent,
      "",
      "add form should keep the name error while the name remains whitespace-only",
    );
    assert.equal(
      addFields.name.input.getAttribute("aria-invalid"),
      "true",
      "add form should keep aria-invalid while the name remains whitespace-only",
    );

    inputField(addForm, addFields.name.input, "Packing cubes");
    assert.equal(addFields.name.error.textContent, "");
    assert.equal(addFields.name.input.getAttribute("aria-invalid"), null);
  } finally {
    app.restore();
  }
});

test("edit form keeps its name error until the name is valid", async () => {
  const app = await createAppHarness("bug-002-edit");
  try {
    const itemList = app.elements.get("#packing-list");
    itemList.querySelector(".edit-button").click();
    const editForm = itemList.querySelector(".edit-form");
    const nameInput = editForm.elements.name;
    const nameError = editForm.querySelector('[data-error-for="name"]');
    nameInput.value = "   ";
    submitForm(editForm);

    assert.notEqual(nameError.textContent, "");
    assert.equal(nameInput.getAttribute("aria-invalid"), "true");

    inputField(editForm, nameInput, "    ");
    assert.notEqual(
      nameError.textContent,
      "",
      "edit form should keep the name error while the name remains whitespace-only",
    );
    assert.equal(
      nameInput.getAttribute("aria-invalid"),
      "true",
      "edit form should keep aria-invalid while the name remains whitespace-only",
    );

    inputField(editForm, nameInput, "Packing cubes");
    assert.equal(nameError.textContent, "");
    assert.equal(nameInput.getAttribute("aria-invalid"), null);
  } finally {
    app.restore();
  }
});

test("luggage-limit form keeps its error until the limit is valid", async () => {
  const app = await createAppHarness("bug-002-limit");
  try {
    const { limitField, limitForm } = app;
    limitField.input.value = "0";
    submitForm(limitForm);

    assert.notEqual(limitField.error.textContent, "");
    assert.equal(limitField.input.getAttribute("aria-invalid"), "true");

    inputField(limitForm, limitField.input, "0.00");
    assert.notEqual(
      limitField.error.textContent,
      "",
      "luggage-limit form should keep its error while the limit remains below the minimum",
    );
    assert.equal(
      limitField.input.getAttribute("aria-invalid"),
      "true",
      "luggage-limit form should keep aria-invalid while the limit remains below the minimum",
    );

    inputField(limitForm, limitField.input, "3.00");
    assert.equal(limitField.error.textContent, "");
    assert.equal(limitField.input.getAttribute("aria-invalid"), null);
  } finally {
    app.restore();
  }
});
