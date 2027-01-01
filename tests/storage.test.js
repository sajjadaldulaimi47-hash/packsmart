import test from "node:test";
import assert from "node:assert/strict";

import {
  DEFAULT_WEIGHT_LIMIT_UNITS,
  STORAGE_KEY,
  loadState,
  saveState,
} from "../storage.js";

class MemoryStorage {
  #values = new Map();

  getItem(key) {
    return this.#values.has(key) ? this.#values.get(key) : null;
  }

  setItem(key, value) {
    this.#values.set(key, String(value));
  }
}

function sampleItems() {
  return [
    { id: "sample-t-shirt", name: "T-shirt", weightUnits: 25, quantity: 3, packed: true },
    { id: "sample-shoes", name: "Shoes", weightUnits: 80, quantity: 1, packed: false },
    { id: "sample-trousers", name: "Trousers", weightUnits: 50, quantity: 2, packed: true },
    { id: "sample-charger", name: "Charger", weightUnits: 15, quantity: 1, packed: false },
  ];
}

test("initializes missing storage with the exact samples and default limit", () => {
  const storage = new MemoryStorage();

  const state = loadState(storage);

  assert.deepEqual(state, {
    weightLimitUnits: DEFAULT_WEIGHT_LIMIT_UNITS,
    items: sampleItems(),
  });
  assert.equal(JSON.parse(storage.getItem(STORAGE_KEY)).version, 1);
});

test("saves and restores changed items and luggage limit", () => {
  const storage = new MemoryStorage();
  const state = {
    weightLimitUnits: 1850,
    items: [
      { id: "duplicate-a", name: "Travel mug", weightUnits: 275, quantity: 1, packed: false },
      { id: "duplicate-b", name: "Travel mug", weightUnits: 275, quantity: 2, packed: true },
    ],
  };

  saveState(state, storage);

  assert.deepEqual(loadState(storage), state);
});

test("preserves an intentionally empty list instead of restoring samples", () => {
  const storage = new MemoryStorage();
  const emptyState = {
    weightLimitUnits: DEFAULT_WEIGHT_LIMIT_UNITS,
    items: [],
  };
  saveState(emptyState, storage);

  assert.deepEqual(loadState(storage), emptyState);
  assert.deepEqual(loadState(storage), emptyState);
});

test("recovers corrupted JSON and saves the sample state", () => {
  const storage = new MemoryStorage();
  storage.setItem(STORAGE_KEY, "{not valid JSON");

  const state = loadState(storage);

  assert.deepEqual(state, {
    weightLimitUnits: DEFAULT_WEIGHT_LIMIT_UNITS,
    items: sampleItems(),
  });
  assert.deepEqual(JSON.parse(storage.getItem(STORAGE_KEY)).items, sampleItems());
});

test("recovers invalid or duplicate-ID stored records", () => {
  const storage = new MemoryStorage();
  storage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      version: 1,
      weightLimitUnits: 2000,
      items: [
        { id: "same", name: "Bag", weightUnits: 100, quantity: 1, packed: false },
        { id: "same", name: "Bag", weightUnits: 100, quantity: 1, packed: false },
      ],
    }),
  );

  assert.deepEqual(loadState(storage).items, sampleItems());
});

test("does not swallow browser storage failures", () => {
  const unavailableStorage = {
    getItem() {
      throw new Error("storage blocked");
    },
    setItem() {
      throw new Error("storage blocked");
    },
  };

  assert.throws(() => loadState(unavailableStorage), /storage blocked/);
  assert.throws(
    () => saveState({ weightLimitUnits: 2000, items: [] }, unavailableStorage),
    /storage blocked/,
  );
});
