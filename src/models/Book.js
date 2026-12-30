import { LibraryError } from "../errors/LibraryError.js";
import { requireNonEmptyString, requirePositiveInteger } from "../utils/validation.js";

/** Catalog title. Available copies stay private so only checkout/checkin can change them. */
export class Book {
  #availableCopies;

  /**
   * @param {object} input
   * @param {string} input.isbn
   * @param {string} input.title
   * @param {string} input.author
   * @param {number} [input.copies]
   */
  constructor({ isbn, title, author, copies = 1 }) {
    this.isbn = requireNonEmptyString(isbn, "ISBN");
    this.title = requireNonEmptyString(title, "Book title");
    this.author = requireNonEmptyString(author, "Book author");
    this.totalCopies = requirePositiveInteger(copies, "Copies");
    this.#availableCopies = this.totalCopies;
  }

  get availableCopies() {
    return this.#availableCopies;
  }

  get isAvailable() {
    return this.#availableCopies > 0;
  }

  checkout() {
    if (!this.isAvailable) {
      throw new LibraryError(`"${this.title}" is not available.`, "BOOK_UNAVAILABLE");
    }
    this.#availableCopies -= 1;
  }

  checkin() {
    if (this.#availableCopies >= this.totalCopies) {
      throw new LibraryError(
        `All copies of "${this.title}" are already on the shelf.`,
        "BOOK_ALREADY_SHELVED",
      );
    }
    this.#availableCopies += 1;
  }
}
