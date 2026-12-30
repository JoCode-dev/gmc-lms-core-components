/** In-memory LoanRepository. */
export class InMemoryLoanRepository {
  #loans = new Map();

  /** @param {{ id: string }} loan */
  add(loan) {
    this.#loans.set(loan.id, loan);
  }

  /** @param {string} id */
  findById(id) {
    return this.#loans.get(id);
  }

  /**
   * @param {string} [memberId]
   */
  listActive(memberId) {
    return this.#all().filter(
      (loan) => loan.isActive && (memberId === undefined || loan.memberId === memberId),
    );
  }

  /**
   * @param {string} memberId
   * @param {string} isbn
   */
  findActive(memberId, isbn) {
    return this.listActive(memberId).find((loan) => loan.isbn === isbn);
  }

  #all() {
    return [...this.#loans.values()];
  }
}
