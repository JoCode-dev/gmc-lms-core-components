import { assertIdGenerator } from "../contracts/contracts.js";
import { LibraryError } from "../errors/LibraryError.js";
import { StaffMember } from "../models/StaffMember.js";
import { StudentMember } from "../models/StudentMember.js";
import { TeacherMember } from "../models/TeacherMember.js";

const MEMBER_TYPES = {
  student: StudentMember,
  teacher: TeacherMember,
  staff: StaffMember,
};

/**
 * Factory: callers ask for a role and receive the matching Member subclass
 * without constructing StudentMember, TeacherMember, or StaffMember themselves.
 */
export class MemberFactory {
  /**
   * @param {{ ids: { next: () => string } }} deps
   */
  constructor({ ids }) {
    assertIdGenerator(ids);
    this.ids = ids;
  }

  /**
   * @param {string} role
   * @param {{ name: string, email: string, id?: string }} data
   */
  create(role, data) {
    const MemberType = MEMBER_TYPES[role];
    if (!MemberType) {
      throw new LibraryError(`Unsupported member role: "${role}".`, "UNKNOWN_ROLE");
    }

    const id = data.id?.trim() || this.ids.next();
    return new MemberType({ id, name: data.name, email: data.email });
  }
}
