import { Member } from "./Member.js";

/** Staff loan policy: 5 books, 21 days. */
export class StaffMember extends Member {
  get role() {
    return "staff";
  }

  get borrowLimit() {
    return 5;
  }

  get loanDays() {
    return 21;
  }
}
