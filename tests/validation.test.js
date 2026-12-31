import test from "node:test";
import assert from "node:assert/strict";

import {
  validateItemInput,
  validateItemName,
  validateItemWeight,
  validateQuantity,
  validateWeightLimit,
} from "../validation.js";

test("trims item names and accepts the 1 and 50 character boundaries", () => {
  assert.deepEqual(validateItemName("  A  "), { valid: true, value: "A" });
  assert.equal(validateItemName("x".repeat(50)).valid, true);
  assert.equal(validateItemName("").valid, false);
  assert.equal(validateItemName("   ").valid, false);
  assert.equal(validateItemName("x".repeat(51)).valid, false);
});

test("accepts item weight boundaries and both decimal separators", () => {
  assert.deepEqual(validateItemWeight("0.01"), { valid: true, value: 1 });
  assert.deepEqual(validateItemWeight("50"), { valid: true, value: 5000 });
  assert.deepEqual(validateItemWeight("1,25"), { valid: true, value: 125 });
  assert.deepEqual(validateItemWeight(".5"), { valid: true, value: 50 });
  assert.deepEqual(validateItemWeight(",5"), { valid: true, value: 50 });
});

test("rejects item weights outside limits and invalid decimal formats", () => {
  for (const input of ["0", "0.00", "50.01", "-1", "1e2", "1.234", "1,234", "1.2,3", ""]) {
    assert.equal(validateItemWeight(input).valid, false, `Expected ${input} to be invalid`);
  }
  assert.equal(validateItemWeight(1).valid, false);
});

test("accepts weight-limit boundaries and decimal comma input", () => {
  assert.deepEqual(validateWeightLimit("0,01"), { valid: true, value: 1 });
  assert.deepEqual(validateWeightLimit("100"), { valid: true, value: 10000 });
  assert.equal(validateWeightLimit("100.01").valid, false);
  assert.equal(validateWeightLimit("0").valid, false);
});

test("accepts quantity boundaries and rejects non-whole or out-of-range values", () => {
  assert.deepEqual(validateQuantity("1"), { valid: true, value: 1 });
  assert.deepEqual(validateQuantity("100"), { valid: true, value: 100 });

  for (const input of ["0", "101", "1.5", "1.0", "1e2", "-1", ""]) {
    assert.equal(validateQuantity(input).valid, false, `Expected ${input} to be invalid`);
  }
});

test("validates all item fields and returns normalized integer weight units", () => {
  assert.deepEqual(
    validateItemInput({
      name: "  T-shirt ",
      weight: "0,25",
      quantity: "3",
      packed: true,
    }),
    {
      valid: true,
      value: {
        name: "T-shirt",
        weightUnits: 25,
        quantity: 3,
        packed: true,
      },
    },
  );
});

test("returns field-specific errors for invalid item input", () => {
  const result = validateItemInput({
    name: " ",
    weight: "1.234",
    quantity: "101",
    packed: "yes",
  });

  assert.equal(result.valid, false);
  assert.deepEqual(Object.keys(result.errors).sort(), ["name", "packed", "quantity", "weight"]);
});
