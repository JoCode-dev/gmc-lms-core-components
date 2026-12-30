/** Production identifier source. */
export function createUuidGenerator() {
  return {
    next() {
      return crypto.randomUUID();
    },
  };
}

/**
 * Deterministic identifiers for tests and demos.
 *
 * @param {string} [prefix]
 */
export function createSequentialIdGenerator(prefix = "id") {
  let sequence = 0;
  return {
    next() {
      sequence += 1;
      return `${prefix}-${sequence}`;
    },
  };
}
