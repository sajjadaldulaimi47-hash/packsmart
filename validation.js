const WEIGHT_UNITS_PER_KG = 100;

function invalid(error) {
  return { valid: false, error };
}

function valid(value) {
  return { valid: true, value };
}

function parseWeightUnits(input) {
  if (typeof input !== "string") {
    return null;
  }

  const text = input.trim();
  if (!/^(?:\d+(?:[.,]\d{1,2})?|[.,]\d{1,2})$/.test(text)) {
    return null;
  }

  const [wholePart = "0", fractionalPart = ""] = text.replace(",", ".").split(".");

  const units =
    BigInt(wholePart || "0") * BigInt(WEIGHT_UNITS_PER_KG) +
    BigInt((fractionalPart + "00").slice(0, 2));
  if (units > BigInt(Number.MAX_SAFE_INTEGER)) {
    return null;
  }

  return Number(units);
}

function validateWeight(input, minimumUnits, maximumUnits, fieldName) {
  const units = parseWeightUnits(input);
  if (units === null) {
    return invalid(
      `${fieldName} must be a number with at most two decimal places. Use a decimal point or comma; scientific notation is not allowed.`,
    );
  }

  if (units < minimumUnits || units > maximumUnits) {
    const minimum = (minimumUnits / WEIGHT_UNITS_PER_KG).toFixed(2);
    const maximum = (maximumUnits / WEIGHT_UNITS_PER_KG).toFixed(2);
    return invalid(`${fieldName} must be between ${minimum} and ${maximum} kg.`);
  }

  return valid(units);
}

export function validateItemName(input) {
  if (typeof input !== "string") {
    return invalid("Item name must be text.");
  }

  const name = input.trim();
  if (name.length < 1 || name.length > 50) {
    return invalid("Item name must contain 1 to 50 characters.");
  }

  return valid(name);
}

export function validateItemWeight(input) {
  return validateWeight(input, 1, 50 * WEIGHT_UNITS_PER_KG, "Item weight");
}

export function validateWeightLimit(input) {
  return validateWeight(input, 1, 100 * WEIGHT_UNITS_PER_KG, "Weight limit");
}

export function validateQuantity(input) {
  if (typeof input !== "string" || !/^\d+$/.test(input.trim())) {
    return invalid("Quantity must be a whole number from 1 to 100.");
  }

  const quantity = Number(input.trim());
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 100) {
    return invalid("Quantity must be a whole number from 1 to 100.");
  }

  return valid(quantity);
}

export function validateItemInput(input) {
  const source = input !== null && typeof input === "object" ? input : {};
  const name = validateItemName(source.name);
  const weight = validateItemWeight(source.weight);
  const quantity = validateQuantity(source.quantity);
  const errors = {};

  if (!name.valid) errors.name = name.error;
  if (!weight.valid) errors.weight = weight.error;
  if (!quantity.valid) errors.quantity = quantity.error;
  if (typeof source.packed !== "boolean") {
    errors.packed = "Packed state must be true or false.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    value: {
      name: name.value,
      weightUnits: weight.value,
      quantity: quantity.value,
      packed: source.packed,
    },
  };
}
