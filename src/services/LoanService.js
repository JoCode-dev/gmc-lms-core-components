import {
  assertBookRepository,
  assertClock,
  assertIdGenerator,
  assertLoanRepository,
  assertMemberRepository,
} from "../contracts/contracts.js";
import { LibraryError } from "../errors/LibraryError.js";
import { Loan } from "../models/Loan.js";
import { requireDate } from "../utils/dates.js";

/**
 * Lending use cases. Repositories, clock, ids, events, and fine strategies
 * are injected so tests can replace any collaborator.
 */
export class LoanService {
  /**
   * @param {object} deps
   */
  constructor({ books, members, loans, events, clock, ids, fineStrategies }) {
    assertBookRepository(books);
    assertMemberRepository(members);
    assertLoanRepository(loans);
    assertClock(clock);
    assertIdGenerator(ids);

    this.books = books;
    this.members = members;
    this.loans = loans;
    this.events = events;
    this.clock = clock;
    this.ids = ids;
    this.fineStrategies = fineStrategies;
  }

  /**
   * @param {string} memberId
   * @param {string} isbn
   * @param {Date} [borrowedAt]
   */
  borrow(memberId, isbn, borrowedAt = this.clock.now()) {
    const member = this.#requireMember(memberId);
    const book = this.#requireBook(isbn);
    const openedAt = requireDate(borrowedAt, "borrow");

    const active = this.loans.listActive(member.id);
    if (active.length >= member.borrowLimit) {
      throw new LibraryError(
        `${member.name} has reached the limit of ${member.borrowLimit} borrowed book(s).`,
        "BORROW_LIMIT",
      );
    }
    if (this.loans.findActive(member.id, book.isbn)) {
      throw new LibraryError(`${member.name} already has "${book.title}" on loan.`, "DUPLICATE_LOAN");
    }

    book.checkout();

    const loan = new Loan({
      id: this.ids.next(),
      memberId: member.id,
      isbn: book.isbn,
      borrowedAt: openedAt,
      loanDays: member.loanDays,
    });
    this.loans.add(loan);

    this.events.publish({
      type: "loan.opened",
      occurredAt: openedAt.toISOString(),
      payload: {
        loanId: loan.id,
        memberId: member.id,
        isbn: book.isbn,
        message: `${member.name} borrowed "${book.title}".`,
      },
    });

    return loan;
  }

  /**
   * @param {string} memberId
   * @param {string} isbn
   * @param {Date} [returnedAt]
   */
  giveBack(memberId, isbn, returnedAt = this.clock.now()) {
    const member = this.#requireMember(memberId);
    const book = this.#requireBook(isbn);
    const closedAt = requireDate(returnedAt, "return");
    const loan = this.loans.findActive(member.id, book.isbn);

    if (!loan) {
      throw new LibraryError(`${member.name} has no active loan for "${book.title}".`, "LOAN_NOT_FOUND");
    }

    const daysLate = loan.daysLate(closedAt);
    const fine = this.fineStrategies.forRole(member.role).calculate(daysLate);
    loan.close(closedAt, fine);
    book.checkin();

    this.events.publish({
      type: "loan.closed",
      occurredAt: closedAt.toISOString(),
      payload: {
        loanId: loan.id,
        memberId: member.id,
        isbn: book.isbn,
        fine,
        daysLate,
        message: `${member.name} returned "${book.title}" with a fine of ${fine} FCFA.`,
      },
    });

    return loan;
  }

  /**
   * Marks loans past due and publishes one overdue event per loan.
   *
   * @param {Date} [asOf]
   * @returns {object[]}
   */
  notifyOverdue(asOf = this.clock.now()) {
    const reference = requireDate(asOf, "reference");
    const delivered = [];

    for (const loan of this.loans.listActive()) {
      loan.markOverdueIfDue(reference);
      if (!loan.needsNotification) {
        continue;
      }

      const member = this.#requireMember(loan.memberId);
      const book = this.#requireBook(loan.isbn);
      const due = loan.dueDate.toISOString().slice(0, 10);
      const message = `"${book.title}" is overdue (due ${due}).`;

      this.events.publish({
        type: "loan.overdue",
        occurredAt: reference.toISOString(),
        payload: {
          loanId: loan.id,
          memberId: member.id,
          isbn: book.isbn,
          message,
        },
      });

      loan.confirmNotified();
      delivered.push({ loan, member, book, message });
    }

    return delivered;
  }

  /**
   * @param {string} loanId
   */
  flagAsOverdue(loanId) {
    const loan = this.loans.findById(loanId);
    if (!loan) {
      throw new LibraryError(`Unknown loan: "${loanId}".`, "LOAN_NOT_FOUND");
    }

    loan.markOverdue();
    if (!loan.needsNotification) {
      throw new LibraryError("This loan was already reported.", "ALREADY_NOTIFIED");
    }

    const member = this.#requireMember(loan.memberId);
    const book = this.#requireBook(loan.isbn);
    const due = loan.dueDate.toISOString().slice(0, 10);
    const message = `"${book.title}" is overdue (due ${due}).`;

    this.events.publish({
      type: "loan.overdue",
      occurredAt: this.clock.now().toISOString(),
      payload: {
        loanId: loan.id,
        memberId: member.id,
        isbn: book.isbn,
        message,
      },
    });

    loan.confirmNotified();
    return { loan, member, book, message };
  }

  /** @param {string} [memberId] */
  listActive(memberId) {
    if (memberId !== undefined) {
      this.#requireMember(memberId);
    }
    return this.loans.listActive(memberId);
  }

  #requireMember(memberId) {
    const member = this.members.findById(memberId);
    if (!member) {
      throw new LibraryError(`Unknown member: "${memberId}".`, "MEMBER_NOT_FOUND");
    }
    return member;
  }

  #requireBook(isbn) {
    const book = this.books.findByIsbn(isbn);
    if (!book) {
      throw new LibraryError(`Unknown ISBN: "${isbn}".`, "BOOK_NOT_FOUND");
    }
    return book;
  }
}
