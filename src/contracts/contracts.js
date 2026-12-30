import { assertContract } from "./assertContract.js";

/**
 * Interface-like contracts. Implementations only need to expose these methods.
 *
 * @typedef {object} Observer
 * @property {(event: LibraryEvent) => void} update
 *
 * @typedef {object} FineStrategy
 * @property {(daysLate: number) => number} calculate
 *
 * @typedef {object} SearchStrategy
 * @property {(books: object[], query: string) => object[]} search
 *
 * @typedef {object} Clock
 * @property {() => Date} now
 *
 * @typedef {object} IdGenerator
 * @property {() => string} next
 *
 * @typedef {object} BookRepository
 * @property {(book: object) => void} add
 * @property {(isbn: string) => object | undefined} findByIsbn
 * @property {() => object[]} list
 *
 * @typedef {object} MemberRepository
 * @property {(member: object) => void} add
 * @property {(id: string) => object | undefined} findById
 * @property {(email: string) => object | undefined} findByEmail
 * @property {() => object[]} list
 *
 * @typedef {object} LoanRepository
 * @property {(loan: object) => void} add
 * @property {(id: string) => object | undefined} findById
 * @property {(memberId?: string) => object[]} listActive
 * @property {(memberId: string, isbn: string) => object | undefined} findActive
 *
 * @typedef {object} LibraryEvent
 * @property {string} type
 * @property {string} occurredAt
 * @property {Record<string, unknown>} payload
 */

export const CONTRACTS = {
  observer: ["update"],
  fineStrategy: ["calculate"],
  searchStrategy: ["search"],
  clock: ["now"],
  idGenerator: ["next"],
  bookRepository: ["add", "findByIsbn", "list"],
  memberRepository: ["add", "findById", "findByEmail", "list"],
  loanRepository: ["add", "findById", "listActive", "findActive"],
};

/** @param {unknown} observer */
export function assertObserver(observer) {
  assertContract(observer, "Observer", CONTRACTS.observer);
}

/** @param {unknown} strategy */
export function assertFineStrategy(strategy) {
  assertContract(strategy, "FineStrategy", CONTRACTS.fineStrategy);
}

/** @param {unknown} strategy */
export function assertSearchStrategy(strategy) {
  assertContract(strategy, "SearchStrategy", CONTRACTS.searchStrategy);
}

/** @param {unknown} clock */
export function assertClock(clock) {
  assertContract(clock, "Clock", CONTRACTS.clock);
}

/** @param {unknown} ids */
export function assertIdGenerator(ids) {
  assertContract(ids, "IdGenerator", CONTRACTS.idGenerator);
}

/** @param {unknown} repository */
export function assertBookRepository(repository) {
  assertContract(repository, "BookRepository", CONTRACTS.bookRepository);
}

/** @param {unknown} repository */
export function assertMemberRepository(repository) {
  assertContract(repository, "MemberRepository", CONTRACTS.memberRepository);
}

/** @param {unknown} repository */
export function assertLoanRepository(repository) {
  assertContract(repository, "LoanRepository", CONTRACTS.loanRepository);
}
