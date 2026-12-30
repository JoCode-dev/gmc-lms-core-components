import { Member } from "./Member.js";

/** Teacher loan policy: 10 books, 30 days. */
export class TeacherMember extends Member {
  get role() {
    return "teacher";
  }

  get borrowLimit() {
    return 10;
  }

  get loanDays() {
    return 30;
  }
}
