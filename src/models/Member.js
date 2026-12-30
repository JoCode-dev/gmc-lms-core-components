import { LibraryError } from "../errors/LibraryError.js";
import { requireEmail, requireNonEmptyString } from "../utils/validation.js";

/**
 * Shared member behavior. Concrete roles supply the loan policy.
 * A member is also an Observer and stores the notices it receives.
 */
export class Member {
  #notices = [];

  /**
   * @param {object} input
   * @param {string} input.id
   * @param {string} input.name
   * @param {string} input.email
   */
  constructor({ id, name, email }) {
    if (new.target === Member) {
      throw new LibraryError("Member is abstract. Use MemberFactory.", "ABSTRACT_MEMBER");
    }

    this.id = requireNonEmptyString(id, "Member id");
    this.name = requireNonEmptyString(name, "Member name");
    this.email = requireEmail(email);
  }

  /** @returns {string} */
  get role() {
    throw new LibraryError("A member role must be defined by a subclass.", "ABSTRACT_MEMBER");
  }

  /** @returns {number} */
  get borrowLimit() {
    throw new LibraryError("A borrow limit must be defined by a subclass.", "ABSTRACT_MEMBER");
  }

  /** @returns {number} */
  get loanDays() {
    throw new LibraryError("A loan duration must be defined by a subclass.", "ABSTRACT_MEMBER");
  }

  /** @param {import("../contracts/contracts.js").LibraryEvent | string} event */
  update(event) {
    const message = typeof event === "string" ? event : event.payload?.message;
    if (typeof message === "string" && message.trim() !== "") {
      this.#notices.push(message);
    }
  }

  get notifications() {
    return [...this.#notices];
  }
}
