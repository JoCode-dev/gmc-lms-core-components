import { LibraryError } from "../errors/LibraryError.js";
import { addDays, daysBetween, requireDate } from "../utils/dates.js";

/** One checkout of a title by a member. */
export class Loan {
  #returnedAt = null;
  #overdue = false;
  #notified = false;
  #fine = 0;

  /**
   * @param {object} input
   * @param {string} input.id
   * @param {string} input.memberId
   * @param {string} input.isbn
   * @param {Date} input.borrowedAt
   * @param {number} input.loanDays
   */
  constructor({ id, memberId, isbn, borrowedAt, loanDays }) {
    this.id = id;
    this.memberId = memberId;
    this.isbn = isbn;
    this.borrowedAt = requireDate(borrowedAt, "borrow");
    this.dueDate = addDays(this.borrowedAt, loanDays);
  }

  get isActive() {
    return this.#returnedAt === null;
  }

  get returnedAt() {
    return this.#returnedAt;
  }

  get isOverdue() {
    return this.#overdue;
  }

  get needsNotification() {
    return this.#overdue && !this.#notified;
  }

  get fine() {
    return this.#fine;
  }

  /**
   * @param {Date} asOf
   * @returns {boolean}
   */
  markOverdueIfDue(asOf) {
    if (!this.isActive) {
      return false;
    }
    if (requireDate(asOf, "reference").getTime() > this.dueDate.getTime()) {
      this.#overdue = true;
    }
    return this.#overdue;
  }

  markOverdue() {
    if (!this.isActive) {
      throw new LibraryError("A closed loan cannot be flagged as overdue.", "LOAN_CLOSED");
    }
    this.#overdue = true;
  }

  confirmNotified() {
    this.#notified = true;
  }

  /**
   * @param {Date} returnedAt
   * @param {number} fine
   */
  close(returnedAt, fine) {
    const closedAt = requireDate(returnedAt, "return");
    if (!this.isActive) {
      throw new LibraryError("This loan is already closed.", "LOAN_CLOSED");
    }
    if (closedAt.getTime() < this.borrowedAt.getTime()) {
      throw new LibraryError("Return date cannot be earlier than the borrow date.", "INVALID_DATE");
    }
    this.#returnedAt = closedAt;
    this.#fine = fine;
    if (closedAt.getTime() > this.dueDate.getTime()) {
      this.#overdue = true;
    }
  }

  /**
   * @param {Date} asOf
   * @returns {number}
   */
  daysLate(asOf) {
    const reference = this.#returnedAt ?? requireDate(asOf, "reference");
    return Math.max(0, daysBetween(this.dueDate, reference));
  }
}
