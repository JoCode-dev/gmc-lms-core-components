/** SearchStrategy: match a query against book authors. */
export class AuthorSearchStrategy {
  /**
   * @param {{ author: string }[]} books
   * @param {string} query
   */
  search(books, query) {
    const needle = query.trim().toLowerCase();
    if (needle === "") {
      return [...books];
    }
    return books.filter((book) => book.author.toLowerCase().includes(needle));
  }
}
