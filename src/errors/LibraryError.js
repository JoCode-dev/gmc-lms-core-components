/**
 * Domain error used by every library component.
 * Callers can distinguish business failures from unexpected runtime errors.
 */
export class LibraryError extends Error {
  /**
   * @param {string} message
   * @param {string} [code]
   */
  constructor(message, code = "LIBRARY_ERROR") {
    super(message);
    this.name = "LibraryError";
    this.code = code;
  }
}
