import { LibraryError } from "../errors/LibraryError.js";

/** In-memory BookRepository. Swap this class to persist elsewhere. */
export class InMemoryBookRepository {
  #books = new Map();

  /** @param {{ isbn: string }} book */
  add(book) {
    if (this.#books.has(book.isbn)) {
      throw new LibraryError(`ISBN "${book.isbn}" is already in the catalog.`, "DUPLICATE_BOOK");
    }
    this.#books.set(book.isbn, book);
  }

  /** @param {string} isbn */
  findByIsbn(isbn) {
    return this.#books.get(isbn);
  }

  list() {
    return [...this.#books.values()];
  }
}
