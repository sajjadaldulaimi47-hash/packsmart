import {
  calculatePackingProgress,
  calculateTotalWeight,
  getWeightStatus,
} from "./logic.js";
import {
  validateItemName,
  validateItemInput,
  validateItemWeight,
  validateQuantity,
  validateWeightLimit,
} from "./validation.js";
import {
  createSampleState,
  loadState,
  saveState,
} from "./storage.js";

const elements = {
  addForm: document.querySelector("#add-item-form"),
  itemList: document.querySelector("#packing-list"),
  itemCount: document.querySelector("#item-count"),
  limitForm: document.querySelector("#limit-form"),
  limitInput: document.querySelector("#weight-limit"),
  limitError: document.querySelector("#weight-limit-error"),
  storageMessage: document.querySelector("#storage-message"),
  totalWeight: document.querySelector("#total-weight"),
  weightStatus: document.querySelector("#weight-status"),
  weightStatusText: document.querySelector("#weight-status-text"),
  suitcase: document.querySelector("#suitcase-visual"),
  suitcaseDescription: document.querySelector("#suitcase-description"),
  suitcaseFill: document.querySelector("#suitcase-fill"),
  suitcaseFillCaption: document.querySelector("#suitcase-fill-caption"),
  suitcaseLimitLabel: document.querySelector("#suitcase-limit-label"),
  progressRing: document.querySelector("#progress-ring-value"),
  progressRingText: document.querySelector("#progress-ring-text"),
  progressRingGraphic: document.querySelector(".progress-ring"),
  packingProgress: document.querySelector("#packing-progress"),
  packingProgressDetail: document.querySelector("#packing-progress-detail"),
};

for (const [name, element] of Object.entries(elements)) {
  if (!element) {
    throw new Error(`PackSmart is missing the required page element: ${name}.`);
  }
}

const SUITCASE_INTERIOR_HEIGHT = 266;
const SUITCASE_BOTTOM = 333;
const PROGRESS_CIRCUMFERENCE = 2 * Math.PI * 49;
const itemFieldValidators = new Map([
  ["name", validateItemName],
  ["weight", validateItemWeight],
  ["quantity", validateQuantity],
]);
const limitFieldValidators = new Map([["weightLimit", validateWeightLimit]]);
let nextId = 0;
let editingId = null;
let state;

function formatWeight(weightUnits) {
  return `${(weightUnits / 100).toFixed(2)} kg`;
}

function showStorageMessage() {
  elements.storageMessage.hidden = false;
}

function hideStorageMessage() {
  elements.storageMessage.hidden = true;
}

function persist(nextState) {
  try {
    saveState(nextState);
  } catch (error) {
    console.error("PackSmart could not save browser data.", error);
    showStorageMessage();
    return false;
  }

  state = nextState;
  hideStorageMessage();
  render();
  return true;
}

function clearFieldError(form, fieldName) {
  const control = form.elements.namedItem(fieldName);
  const error = form.querySelector(`[data-error-for="${fieldName}"]`);
  if (control instanceof HTMLElement) {
    control.removeAttribute("aria-invalid");
  }
  if (error) {
    error.textContent = "";
  }
}

function clearFieldErrorOnInput(form, fieldValidators) {
  form.addEventListener("input", (event) => {
    const fieldName = event.target.name;
    const validateField = fieldValidators.get(fieldName);
    const control = form.elements.namedItem(fieldName);
    if (!validateField || control?.getAttribute("aria-invalid") !== "true") {
      return;
    }

    const result = validateField(event.target.value);
    if (result.valid) {
      clearFieldError(form, fieldName);
    } else {
      showFieldErrors(form, { [fieldName]: result.error });
    }
  });
}

function showFieldErrors(form, errors) {
  for (const [fieldName, message] of Object.entries(errors)) {
    const control = form.elements.namedItem(fieldName);
    const error = form.querySelector(`[data-error-for="${fieldName}"]`);
    if (control instanceof HTMLElement) {
      control.setAttribute("aria-invalid", "true");
    }
    if (error) {
      error.textContent = message;
    }
  }
}

function clearFormErrors(form) {
  for (const error of form.querySelectorAll("[data-error-for]")) {
    clearFieldError(form, error.dataset.errorFor);
  }
}

function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function focusItemControl(className, itemId) {
  const control = Array.from(
    elements.itemList.querySelectorAll(`.${className}`),
  ).find((element) => element.dataset.itemId === itemId);
  control?.focus();
}

function createIconButton(label, className, path, onClick) {
  const button = createElement("button", `icon-button ${className}`);
  button.type = "button";
  button.setAttribute("aria-label", label);
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  const iconPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
  iconPath.setAttribute("d", path);
  icon.append(iconPath);
  button.append(icon);
  button.addEventListener("click", onClick);
  return button;
}

function createTextField(name, labelText, value, inputMode, idPrefix) {
  const field = createElement("div", "form-field");
  const id = `${idPrefix}-${name}`;
  const label = createElement("label", "", labelText);
  label.htmlFor = id;
  const input = document.createElement("input");
  input.id = id;
  input.name = name;
  input.type = "text";
  input.value = value;
  if (inputMode) {
    input.inputMode = inputMode;
  }
  if (name === "name") {
    input.maxLength = 100;
    input.autocomplete = "off";
  }
  if (name === "weight" || name === "quantity") {
    input.autocomplete = "off";
  }
  input.setAttribute("aria-describedby", `${id}-error`);
  const error = createElement("p", "field-error");
  error.id = `${id}-error`;
  error.dataset.errorFor = name;
  error.setAttribute("aria-live", "polite");
  field.append(label, input, error);
  return { field, input };
}

function createEditForm(item) {
  const form = createElement("form", "edit-form");
  form.noValidate = true;
  form.setAttribute("aria-label", `Edit ${item.name}`);
  const fields = createElement("div", "edit-fields");
  const name = createTextField("name", "Item name", item.name, "", `edit-${item.id}`);
  const weight = createTextField(
    "weight",
    "Weight (kg)",
    (item.weightUnits / 100).toFixed(2),
    "decimal",
    `edit-${item.id}`,
  );
  const quantity = createTextField(
    "quantity",
    "Quantity",
    String(item.quantity),
    "numeric",
    `edit-${item.id}`,
  );
  fields.append(name.field, weight.field, quantity.field);

  const packedLabel = createElement("label", "checkbox-label");
  const packedInput = document.createElement("input");
  packedInput.type = "checkbox";
  packedInput.name = "packed";
  packedInput.checked = item.packed;
  packedInput.id = `edit-${item.id}-packed`;
  const checkmark = createElement("span", "custom-checkbox");
  checkmark.setAttribute("aria-hidden", "true");
  packedLabel.htmlFor = packedInput.id;
  packedLabel.append(packedInput, checkmark, document.createTextNode("Already packed"));

  const actions = createElement("div", "edit-actions");
  const cancel = createElement("button", "button button-secondary", "Cancel");
  cancel.type = "button";
  cancel.addEventListener("click", () => {
    editingId = null;
    renderItems();
    focusItemControl("edit-button", item.id);
  });
  const save = createElement("button", "button button-save", "Save changes");
  save.type = "submit";
  actions.append(cancel, save);

  form.append(fields, packedLabel, actions);
  clearFieldErrorOnInput(form, itemFieldValidators);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const result = validateItemInput({
      name: name.input.value,
      weight: weight.input.value,
      quantity: quantity.input.value,
      packed: packedInput.checked,
    });
    if (!result.valid) {
      showFieldErrors(form, result.errors);
      return;
    }

    const nextState = {
      ...state,
      items: state.items.map((current) =>
        current.id === item.id ? { ...current, ...result.value } : current,
      ),
    };
    editingId = null;
    if (!persist(nextState)) {
      editingId = item.id;
      return;
    }
    focusItemControl("edit-button", item.id);
  });

  return form;
}

function createPackingItem(item) {
  const listItem = createElement("li", "packing-item");
  if (editingId === item.id) {
    listItem.append(createEditForm(item));
    return listItem;
  }

  const main = createElement("div", "packing-item-main");
  const packedState = createElement("span", "item-check");
  packedState.dataset.packed = String(item.packed);
  packedState.setAttribute("aria-hidden", "true");
  if (item.packed) {
    const check = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    check.setAttribute("viewBox", "0 0 24 24");
    check.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "m5 12 4 4L19 6");
    check.append(path);
    packedState.append(check);
  }
  const copy = createElement("div", "item-copy");
  const name = createElement("h3", "item-name", item.name);
  const details = createElement(
    "p",
    "item-meta",
    `${formatWeight(item.weightUnits)} · Qty ${item.quantity}`,
  );
  copy.append(name, details);
  main.append(packedState, copy);

  const actions = createElement("div", "item-actions");
  const toggle = createElement(
    "button",
    "text-button",
    item.packed ? "Packed" : "Pack",
  );
  toggle.type = "button";
  toggle.dataset.itemId = item.id;
  toggle.setAttribute(
    "aria-label",
    `Mark ${item.name} as ${item.packed ? "unpacked" : "packed"}`,
  );
  toggle.addEventListener("click", () => {
    const nextState = {
      ...state,
      items: state.items.map((current) =>
        current.id === item.id ? { ...current, packed: !current.packed } : current,
      ),
    };
    if (persist(nextState)) {
      focusItemControl("text-button", item.id);
    }
  });

  const edit = createIconButton(`Edit ${item.name}`, "edit-button", "M4 16.5V20h3.5L19 8.5 15.5 5 4 16.5Zm9.9-9.9 3.5 3.5", () => {
    editingId = item.id;
    renderItems();
    elements.itemList.querySelector(".edit-form input[name='name']")?.focus();
  });
  edit.dataset.itemId = item.id;
  const remove = createIconButton(`Delete ${item.name}`, "delete-button", "M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3", () => {
    if (!window.confirm(`Delete "${item.name}" from your packing list?`)) {
      return;
    }
    const nextState = {
      ...state,
      items: state.items.filter((current) => current.id !== item.id),
    };
    if (persist(nextState)) {
      const nextItem = elements.itemList.querySelector(".text-button");
      if (nextItem) {
        nextItem.focus();
      } else {
        elements.addForm.elements.name.focus();
      }
    }
  });
  remove.dataset.itemId = item.id;
  actions.append(toggle, edit, remove);
  listItem.append(main, actions);
  return listItem;
}

function renderItems() {
  const fragment = document.createDocumentFragment();
  elements.itemCount.textContent = String(state.items.length);

  if (state.items.length === 0) {
    fragment.append(
      createElement(
        "li",
        "empty-list",
        "Your packing list is clear. Add an item when you're ready.",
      ),
    );
  } else {
    for (const item of state.items) {
      fragment.append(createPackingItem(item));
    }
  }

  elements.itemList.replaceChildren(fragment);
}

function renderSummary() {
  const totalWeightUnits = calculateTotalWeight(state.items);
  const progress = calculatePackingProgress(state.items);
  const status = getWeightStatus(totalWeightUnits, state.weightLimitUnits);
  const statusLabels = {
    safe: "Safe",
    warning: "Near your limit",
    overweight: "Over limit",
  };

  elements.totalWeight.textContent = (totalWeightUnits / 100).toFixed(2);
  const unit = document.createElement("span");
  unit.textContent = "kg";
  elements.totalWeight.append(" ", unit);
  elements.weightStatus.dataset.status = status;
  elements.weightStatusText.textContent = statusLabels[status];
  elements.suitcase.dataset.status = status;
  elements.suitcaseDescription.textContent =
    `The suitcase is ${formatWeight(totalWeightUnits)} of a ${formatWeight(state.weightLimitUnits)} limit.`;
  elements.suitcaseLimitLabel.textContent = `Limit ${formatWeight(state.weightLimitUnits)}`;

  const weightRatio = totalWeightUnits / state.weightLimitUnits;
  const fillRatio = Math.min(weightRatio, 1);
  const fillHeight = Math.round(SUITCASE_INTERIOR_HEIGHT * fillRatio);
  elements.suitcaseFill.setAttribute("height", String(fillHeight));
  elements.suitcaseFill.setAttribute("y", String(SUITCASE_BOTTOM - fillHeight));
  elements.suitcaseFillCaption.textContent = `${Math.round(weightRatio * 100)}% of your luggage limit`;

  const packedCount = state.items.filter((item) => item.packed).length;
  elements.progressRing.style.strokeDasharray = String(PROGRESS_CIRCUMFERENCE);
  elements.progressRing.style.strokeDashoffset = String(
    PROGRESS_CIRCUMFERENCE * (1 - progress / 100),
  );
  elements.progressRingText.textContent = `${progress}%`;
  elements.progressRingGraphic.setAttribute(
    "aria-label",
    `Packing progress: ${progress} percent`,
  );
  elements.packingProgress.textContent = `${progress}% packed`;
  elements.packingProgressDetail.textContent =
    `${packedCount} of ${state.items.length} ${state.items.length === 1 ? "item" : "items"} ready`;
  elements.weightStatus.setAttribute(
    "aria-label",
    `Weight status: ${statusLabels[status]}`,
  );
}

function render() {
  renderSummary();
  renderItems();
}

function createItemId() {
  const knownIds = new Set(state.items.map((item) => item.id));
  let id;
  do {
    const uuid = globalThis.crypto?.randomUUID?.();
    id = uuid
      ? `item-${uuid}`
      : `item-${Date.now()}-${nextId++}-${Math.random().toString(36).slice(2)}`;
  } while (knownIds.has(id));
  return id;
}

clearFieldErrorOnInput(elements.addForm, itemFieldValidators);

elements.addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = elements.addForm;
  const result = validateItemInput({
    name: form.elements.name.value,
    weight: form.elements.weight.value,
    quantity: form.elements.quantity.value,
    packed: form.elements.packed.checked,
  });
  if (!result.valid) {
    showFieldErrors(form, result.errors);
    return;
  }

  const nextState = {
    ...state,
    items: [...state.items, { id: createItemId(), ...result.value }],
  };
  if (persist(nextState)) {
    form.reset();
    clearFormErrors(form);
    form.elements.name.focus();
  }
});

clearFieldErrorOnInput(elements.limitForm, limitFieldValidators);

elements.limitForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const result = validateWeightLimit(elements.limitInput.value);
  if (!result.valid) {
    showFieldErrors(elements.limitForm, { weightLimit: result.error });
    return;
  }

  const nextState = { ...state, weightLimitUnits: result.value };
  if (persist(nextState)) {
    elements.limitInput.value = (result.value / 100).toFixed(2);
  }
});

try {
  state = loadState();
} catch (error) {
  console.error("PackSmart could not load browser data.", error);
  state = createSampleState();
  showStorageMessage();
}

elements.limitInput.value = (state.weightLimitUnits / 100).toFixed(2);
render();
