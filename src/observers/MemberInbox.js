/**
 * Observer that forwards overdue notices to the matching member.
 * The inbox stays subscribed to `loan.overdue` and looks members up by id.
 */
export class MemberInbox {
  /**
   * @param {{ members: { findById: (id: string) => { update: Function } | undefined } }} deps
   */
  constructor({ members }) {
    this.members = members;
  }

  /** @param {{ payload: { memberId?: string, message?: string } }} event */
  update(event) {
    const memberId = event.payload?.memberId;
    if (typeof memberId !== "string") {
      return;
    }

    const member = this.members.findById(memberId);
    member?.update(event);
  }
}
