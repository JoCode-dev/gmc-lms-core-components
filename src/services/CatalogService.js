import {
  assertBookRepository,
  assertSearchStrategy,
} from "../contracts/contracts.js";
import { LibraryError } from "../errors/LibraryError.js";

/** Catalog use cases: add titles and search with a swappable strategy. */
export class CatalogService {
  /**
   * @param {object} deps
   * @param {object} deps.books
   * @param {{ create: Function }} deps.bookFactory
   * @param {{ publish: Function }} deps.events
   * @param {{ search: Function }} deps.searchStrategy
   * @param {{ now: () => Date }} deps.clock
   */
  constructor({ books, bookFactory, events, searchStrategy, clock }) {
    assertBookRepository(books);
    assertSearchStrategy(searchStrategy);
    this.books = books;
    this.bookFactory = bookFactory;
    this.events = events;
    this.searchStrategy = searchStrategy;
    this.clock = clock;
  }

  /**
   * @param {{ isbn: string, title: string, author: string, copies?: number }} input
   */
  addBook(input) {
    const book = this.bookFactory.create(input);
    this.books.add(book);
    this.events.publish({
      type: "book.added",
      occurredAt: this.clock.now().toISOString(),
      payload: {
        isbn: book.isbn,
        title: book.title,
        message: `"${book.title}" was added to the catalog.`,
      },
    });
    return book;
  }

  /** @param {string} isbn */
  requireBook(isbn) {
    const book = this.books.findByIsbn(isbn);
    if (!book) {
      throw new LibraryError(`Unknown ISBN: "${isbn}".`, "BOOK_NOT_FOUND");
    }
    return book;
  }

  listBooks() {
    return this.books.list();
  }

  /**
   * @param {string} query
   * @param {{ search: Function }} [strategy]
   */
  search(query, strategy = this.searchStrategy) {
    assertSearchStrategy(strategy);
    return strategy.search(this.books.list(), query);
  }
}
