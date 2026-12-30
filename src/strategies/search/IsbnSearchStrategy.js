/** SearchStrategy: match a query against ISBN values. */
export class IsbnSearchStrategy {
  /**
   * @param {{ isbn: string }[]} books
   * @param {string} query
   */
  search(books, query) {
    const needle = query.trim().toLowerCase();
    if (needle === "") {
      return [...books];
    }
    return books.filter((book) => book.isbn.toLowerCase().includes(needle));
  }
}
