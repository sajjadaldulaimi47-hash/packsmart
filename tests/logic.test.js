import test from "node:test";
import assert from "node:assert/strict";

import {
  calculatePackingProgress,
  calculateTotalWeight,
  getWeightStatus,
} from "../logic.js";

test("calculates total weight for packed and unpacked items using quantities", () => {
  const items = [
    { weightUnits: 30, quantity: 2, packed: true },
    { weightUnits: 100, quantity: 1, packed: false },
  ];

  assert.equal(calculateTotalWeight(items), 160);
});

test("empty lists have zero weight and zero packing progress", () => {
  assert.equal(calculateTotalWeight([]), 0);
  assert.equal(getWeightStatus(0, 2000), "safe");
  assert.equal(calculatePackingProgress([]), 0);
});

test("non-empty lists with no packed entries have zero packing progress", () => {
  const items = [
    { weightUnits: 25, quantity: 3, packed: false },
    { weightUnits: 80, quantity: 1, packed: false },
  ];

  assert.equal(calculatePackingProgress(items), 0);
});

test("classifies values immediately below, at and above 80 percent", () => {
  const limit = 2000;

  assert.equal(getWeightStatus(1599, limit), "safe");
  assert.equal(getWeightStatus(1600, limit), "warning");
  assert.equal(getWeightStatus(1601, limit), "warning");
});

test("classifies values immediately below, at and above 100 percent", () => {
  const limit = 2000;

  assert.equal(getWeightStatus(1999, limit), "warning");
  assert.equal(getWeightStatus(2000, limit), "warning");
  assert.equal(getWeightStatus(2001, limit), "overweight");
});

test("rounds packing progress to the nearest whole percentage by entry", () => {
  const items = [
    { weightUnits: 10, quantity: 100, packed: true },
    { weightUnits: 10, quantity: 1, packed: false },
    { weightUnits: 10, quantity: 1, packed: false },
  ];
  const halfPercentCase = Array.from({ length: 40 }, (_, index) => ({
    weightUnits: 1,
    quantity: 1,
    packed: index === 0,
  }));

  assert.equal(calculatePackingProgress(items), 33);
  assert.equal(calculatePackingProgress(halfPercentCase), 3);
  assert.equal(calculatePackingProgress(items.slice(0, 1)), 100);
});

test("rejects malformed business-rule data rather than producing a result", () => {
  assert.throws(() => calculateTotalWeight(null), TypeError);
  assert.throws(
    () => calculateTotalWeight([{ weightUnits: 1, quantity: 0, packed: false }]),
    TypeError,
  );
  assert.throws(() => getWeightStatus(0, 0), TypeError);
  assert.throws(
    () => calculatePackingProgress([{ weightUnits: 1, quantity: 1, packed: 1 }]),
    TypeError,
  );
});
