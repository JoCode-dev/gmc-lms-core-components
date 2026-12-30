/**
 * Facade over catalog, membership, and lending.
 * Application code talks to this object; tests can still target a single service.
 */
export class LibraryFacade {
  /**
   * @param {object} deps
   * @param {import("./CatalogService.js").CatalogService} deps.catalog
   * @param {import("./MembershipService.js").MembershipService} deps.membership
   * @param {import("./LoanService.js").LoanService} deps.loans
   * @param {{ subscribe: Function }} deps.events
   */
  constructor({ catalog, membership, loans, events }) {
    this.catalog = catalog;
    this.membership = membership;
    this.loans = loans;
    this.events = events;
  }

  addBook(input) {
    return this.catalog.addBook(input);
  }

  listBooks() {
    return this.catalog.listBooks();
  }

  searchBooks(query, strategy) {
    return this.catalog.search(query, strategy);
  }

  registerMember(role, data) {
    return this.membership.register(role, data);
  }

  listMembers() {
    return this.membership.listMembers();
  }

  borrowBook(memberId, isbn, borrowedAt) {
    return this.loans.borrow(memberId, isbn, borrowedAt);
  }

  returnBook(memberId, isbn, returnedAt) {
    return this.loans.giveBack(memberId, isbn, returnedAt);
  }

  listActiveLoans(memberId) {
    return this.loans.listActive(memberId);
  }

  notifyOverdue(asOf) {
    return this.loans.notifyOverdue(asOf);
  }

  flagAsOverdue(loanId) {
    return this.loans.flagAsOverdue(loanId);
  }

  getNotifications(memberId) {
    return this.membership.requireMember(memberId).notifications;
  }

  subscribe(eventType, observer) {
    return this.events.subscribe(eventType, observer);
  }
}
