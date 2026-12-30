import { Book } from "../models/Book.js";

/**
 * Factory for catalog entries. Keeps Book construction in one place
 * so services never call `new Book(...)` directly.
 */
export class BookFactory {
  /**
   * @param {{ isbn: string, title: string, author: string, copies?: number }} data
   */
  create(data) {
    return new Book(data);
  }
}
