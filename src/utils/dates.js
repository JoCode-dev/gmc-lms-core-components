import { LibraryError } from "../errors/LibraryError.js";

/**
 * @param {unknown} value
 * @returns {value is Date}
 */
export function isValidDate(value) {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

/**
 * @param {unknown} value
 * @param {string} label
 * @returns {Date}
 */
export function requireDate(value, label) {
  if (!isValidDate(value)) {
    throw new LibraryError(`Invalid ${label} date.`, "INVALID_DATE");
  }
  return value;
}

/**
 * @param {Date} date
 * @param {number} days
 * @returns {Date}
 */
export function addDays(date, days) {
  const next = new Date(requireDate(date, "source").getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

/**
 * Whole UTC days from `from` to `to`. Negative when `to` is earlier.
 *
 * @param {Date} from
 * @param {Date} to
 * @returns {number}
 */
export function daysBetween(from, to) {
  const start = Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate());
  const end = Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate());
  return Math.round((end - start) / 86_400_000);
}

/**
 * @param {Date} date
 * @returns {string}
 */
export function toIsoDate(date) {
  return requireDate(date, "format").toISOString().slice(0, 10);
}

/** Clock used in production. Tests inject a frozen clock instead. */
export const systemClock = {
  now() {
    return new Date();
  },
};

/**
 * @param {string | Date} instant
 * @returns {{ now: () => Date }}
 */
export function fixedClock(instant) {
  const frozen = instant instanceof Date ? new Date(instant.getTime()) : new Date(instant);
  requireDate(frozen, "clock");
  return {
    now() {
      return new Date(frozen.getTime());
    },
  };
}
