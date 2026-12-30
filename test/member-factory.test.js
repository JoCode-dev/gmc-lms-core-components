import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MemberFactory } from "../src/factories/MemberFactory.js";
import { LibraryError } from "../src/errors/LibraryError.js";
import { createSequentialIdGenerator } from "../src/utils/ids.js";

describe("MemberFactory", () => {
  const factory = new MemberFactory({ ids: createSequentialIdGenerator("member") });

  it("creates a student without exposing the concrete class to the caller", () => {
    const member = factory.create("student", {
      name: "Aminata Diallo",
      email: "aminata.diallo@example.com",
    });

    assert.equal(member.role, "student");
    assert.equal(member.borrowLimit, 3);
    assert.equal(member.loanDays, 14);
    assert.equal(member.id, "member-1");
  });

  it("creates teacher and staff policies", () => {
    const teacher = factory.create("teacher", {
      id: "teacher-1",
      name: "Mamadou Ndiaye",
      email: "mamadou.ndiaye@example.com",
    });
    const staff = factory.create("staff", {
      id: "staff-1",
      name: "Fatou Sow",
      email: "fatou.sow@example.com",
    });

    assert.equal(teacher.borrowLimit, 10);
    assert.equal(staff.loanDays, 21);
  });

  it("rejects an unknown role", () => {
    assert.throws(
      () => factory.create("guest", { name: "Invité", email: "guest@example.com" }),
      LibraryError,
    );
  });
});
