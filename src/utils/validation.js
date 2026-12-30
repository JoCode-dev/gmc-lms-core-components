import { LibraryError } from "../errors/LibraryError.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * @param {unknown} value
 * @param {string} label
 * @returns {string}
 */
export function requireNonEmptyString(value, label) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new LibraryError(`${label} is required.`, "VALIDATION_ERROR");
  }
  return value.trim();
}

/**
 * @param {unknown} value
 * @returns {string}
 */
export function requireEmail(value) {
  const email = requireNonEmptyString(value, "Email").toLowerCase();
  if (!EMAIL_PATTERN.test(email)) {
    throw new LibraryError(`Invalid email: "${value}".`, "VALIDATION_ERROR");
  }
  return email;
}

/**
 * @param {unknown} value
 * @param {string} label
 * @param {number} [minimum]
 * @returns {number}
 */
export function requirePositiveInteger(value, label, minimum = 1) {
  if (!Number.isInteger(value) || value < minimum) {
    throw new LibraryError(`${label} must be an integer >= ${minimum}.`, "VALIDATION_ERROR");
  }
  return value;
}

/**
 * @param {unknown} value
 * @returns {number}
 */
export function requireNonNegativeInteger(value) {
  if (!Number.isInteger(value) || value < 0) {
    throw new LibraryError("Days late must be a non-negative integer.", "VALIDATION_ERROR");
  }
  return value;
}
