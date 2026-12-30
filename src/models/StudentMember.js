import { Member } from "./Member.js";

/** Student loan policy: 3 books, 14 days. */
export class StudentMember extends Member {
  get role() {
    return "student";
  }

  get borrowLimit() {
    return 3;
  }

  get loanDays() {
    return 14;
  }
}
