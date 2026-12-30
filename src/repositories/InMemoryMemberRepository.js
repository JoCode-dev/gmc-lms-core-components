import { LibraryError } from "../errors/LibraryError.js";

/** In-memory MemberRepository. */
export class InMemoryMemberRepository {
  #members = new Map();

  /** @param {{ id: string, email: string }} member */
  add(member) {
    if (this.#members.has(member.id)) {
      throw new LibraryError(`Member id "${member.id}" is already registered.`, "DUPLICATE_MEMBER");
    }
    if (this.findByEmail(member.email)) {
      throw new LibraryError(`Email "${member.email}" is already registered.`, "DUPLICATE_EMAIL");
    }
    this.#members.set(member.id, member);
  }

  /** @param {string} id */
  findById(id) {
    return this.#members.get(id);
  }

  /** @param {string} email */
  findByEmail(email) {
    const needle = email.trim().toLowerCase();
    return this.list().find((member) => member.email === needle);
  }

  list() {
    return [...this.#members.values()];
  }
}
