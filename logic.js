function assertItems(items) {
  if (!Array.isArray(items)) {
    throw new TypeError("Items must be an array.");
  }

  for (const item of items) {
    if (
      item === null ||
      typeof item !== "object" ||
      !Number.isSafeInteger(item.weightUnits) ||
      item.weightUnits < 1 ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      typeof item.packed !== "boolean"
    ) {
      throw new TypeError("Each item must have valid weightUnits, quantity and packed values.");
    }
  }
}

function assertWeightUnits(value, name, allowZero = false) {
  if (
    !Number.isSafeInteger(value) ||
    (allowZero ? value < 0 : value < 1)
  ) {
    throw new TypeError(`${name} must be a ${allowZero ? "non-negative" : "positive"} safe integer.`);
  }
}

export function calculateTotalWeight(items) {
  assertItems(items);

  let totalWeightUnits = 0;
  for (const item of items) {
    totalWeightUnits += item.weightUnits * item.quantity;
    if (!Number.isSafeInteger(totalWeightUnits)) {
      throw new RangeError("Total weight exceeds the safe integer range.");
    }
  }

  return totalWeightUnits;
}

export function getWeightStatus(totalWeightUnits, limitWeightUnits) {
  assertWeightUnits(totalWeightUnits, "Total weight", true);
  assertWeightUnits(limitWeightUnits, "Weight limit");

  if (BigInt(totalWeightUnits) * 5n < BigInt(limitWeightUnits) * 4n) {
    return "safe";
  }

  if (totalWeightUnits > limitWeightUnits) {
    return "overweight";
  }

  return "warning";
}

export function calculatePackingProgress(items) {
  assertItems(items);

  if (items.length === 0) {
    return 0;
  }

  const packedCount = items.reduce((count, item) => count + Number(item.packed), 0);
  const itemCount = BigInt(items.length);
  const roundedProgress =
    (BigInt(packedCount) * 100n + itemCount / 2n) / itemCount;

  return Number(roundedProgress);
}
