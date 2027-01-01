import { validateItemName } from "./validation.js";

export const STORAGE_KEY = "packsmart.state";
export const DEFAULT_WEIGHT_LIMIT_UNITS = 2000;

const STORAGE_VERSION = 1;
const MAX_WEIGHT_UNITS = 5000;
const MAX_LIMIT_UNITS = 10000;

const SAMPLE_ITEMS = [
  { id: "sample-t-shirt", name: "T-shirt", weightUnits: 25, quantity: 3, packed: true },
  { id: "sample-shoes", name: "Shoes", weightUnits: 80, quantity: 1, packed: false },
  { id: "sample-trousers", name: "Trousers", weightUnits: 50, quantity: 2, packed: true },
  { id: "sample-charger", name: "Charger", weightUnits: 15, quantity: 1, packed: false },
];

export function createSampleState() {
  return {
    weightLimitUnits: DEFAULT_WEIGHT_LIMIT_UNITS,
    items: SAMPLE_ITEMS.map((item) => ({ ...item })),
  };
}

function isValidState(state) {
  if (
    state === null ||
    typeof state !== "object" ||
    state.version !== STORAGE_VERSION ||
    !Number.isSafeInteger(state.weightLimitUnits) ||
    state.weightLimitUnits < 1 ||
    state.weightLimitUnits > MAX_LIMIT_UNITS ||
    !Array.isArray(state.items)
  ) {
    return false;
  }

  const ids = new Set();
  for (const item of state.items) {
    if (
      item === null ||
      typeof item !== "object" ||
      typeof item.id !== "string" ||
      item.id.length === 0 ||
      ids.has(item.id) ||
      typeof item.name !== "string" ||
      !validateItemName(item.name).valid ||
      validateItemName(item.name).value !== item.name ||
      !Number.isSafeInteger(item.weightUnits) ||
      item.weightUnits < 1 ||
      item.weightUnits > MAX_WEIGHT_UNITS ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 100 ||
      typeof item.packed !== "boolean"
    ) {
      return false;
    }

    ids.add(item.id);
  }

  return true;
}

function assertValidState(state) {
  if (!isValidState({ ...state, version: STORAGE_VERSION })) {
    throw new TypeError("Cannot save invalid PackSmart data.");
  }
}

export function saveState(state, storage = globalThis.localStorage) {
  assertValidState(state);

  const record = {
    version: STORAGE_VERSION,
    weightLimitUnits: state.weightLimitUnits,
    items: state.items.map(({ id, name, weightUnits, quantity, packed }) => ({
      id,
      name,
      weightUnits,
      quantity,
      packed,
    })),
  };

  storage.setItem(STORAGE_KEY, JSON.stringify(record));
}

function recoverWithSamples(storage) {
  const sampleState = createSampleState();
  saveState(sampleState, storage);
  return sampleState;
}

export function loadState(storage = globalThis.localStorage) {
  const storedValue = storage.getItem(STORAGE_KEY);
  if (storedValue === null) {
    return recoverWithSamples(storage);
  }

  let state;
  try {
    state = JSON.parse(storedValue);
  } catch {
    return recoverWithSamples(storage);
  }

  if (!isValidState(state)) {
    return recoverWithSamples(storage);
  }

  return {
    weightLimitUnits: state.weightLimitUnits,
    items: state.items.map((item) => ({ ...item })),
  };
}
