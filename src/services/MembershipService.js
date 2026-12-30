import { assertMemberRepository } from "../contracts/contracts.js";
import { LibraryError } from "../errors/LibraryError.js";

/** Membership use cases: register members through the factory. */
export class MembershipService {
  /**
   * @param {object} deps
   * @param {object} deps.members
   * @param {{ create: Function }} deps.memberFactory
   * @param {{ publish: Function }} deps.events
   * @param {{ now: () => Date }} deps.clock
   */
  constructor({ members, memberFactory, events, clock }) {
    assertMemberRepository(members);
    this.members = members;
    this.memberFactory = memberFactory;
    this.events = events;
    this.clock = clock;
  }

  /**
   * @param {string} role
   * @param {{ name: string, email: string, id?: string }} data
   */
  register(role, data) {
    const member = this.memberFactory.create(role, data);
    this.members.add(member);
    this.events.publish({
      type: "member.registered",
      occurredAt: this.clock.now().toISOString(),
      payload: {
        memberId: member.id,
        role: member.role,
        message: `${member.name} registered as ${member.role}.`,
      },
    });
    return member;
  }

  /** @param {string} memberId */
  requireMember(memberId) {
    const member = this.members.findById(memberId);
    if (!member) {
      throw new LibraryError(`Unknown member: "${memberId}".`, "MEMBER_NOT_FOUND");
    }
    return member;
  }

  listMembers() {
    return this.members.list();
  }
}
