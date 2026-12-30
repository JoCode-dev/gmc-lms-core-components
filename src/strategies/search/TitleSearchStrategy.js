/** SearchStrategy: match a query against book titles. */
export class TitleSearchStrategy {
  /**
   * @param {{ title: string }[]} books
   * @param {string} query
   */
  search(books, query) {
    const needle = query.trim().toLowerCase();
    if (needle === "") {
      return [...books];
    }
    return books.filter((book) => book.title.toLowerCase().includes(needle));
  }
}
