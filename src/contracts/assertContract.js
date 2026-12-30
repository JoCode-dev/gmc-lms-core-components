import { LibraryError } from "../errors/LibraryError.js";

/**
 * Runtime stand-in for a TypeScript interface.
 * JavaScript has no interfaces, so collaborators are checked by the methods they expose.
 *
 * @param {unknown} candidate
 * @param {string} contractName
 * @param {string[]} methods
 */
export function assertContract(candidate, contractName, methods) {
  if (candidate === null || typeof candidate !== "object") {
    throw new LibraryError(`${contractName} must be an object.`, "INVALID_CONTRACT");
  }

  for (const method of methods) {
    if (typeof candidate[method] !== "function") {
      throw new LibraryError(
        `${contractName} must implement ${method}().`,
        "INVALID_CONTRACT",
      );
    }
  }
}
