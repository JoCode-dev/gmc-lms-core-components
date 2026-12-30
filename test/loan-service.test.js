import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createLibrary } from "../src/composition/createLibrary.js";
import { LibraryError } from "../src/errors/LibraryError.js";
import { FineStrategyRegistry } from "../src/strategies/fine/FineStrategyRegistry.js";
import { fixedClock, toIsoDate } from "../src/utils/dates.js";
import { createSequentialIdGenerator } from "../src/utils/ids.js";

function silentLibrary(overrides = {}) {
  return createLibrary({
    clock: fixedClock("2026-12-30T09:00:00.000Z"),
    ids: createSequentialIdGenerator("loan"),
    consoleNotifier: false,
    ...overrides,
  });
}

describe("LoanService with injected collaborators", () => {
  it("uses the injected clock to compute due dates", () => {
    const library = silentLibrary();
    const student = library.registerMember("student", {
      id: "s1",
      name: "Aminata Diallo",
      email: "aminata.diallo@example.com",
    });
    library.addBook({ isbn: "111", title: "Clean Code", author: "Robert C. Martin" });

    const loan = library.borrowBook(student.id, "111");
    assert.equal(toIsoDate(loan.dueDate), "2027-01-13");
  });

  it("computes a student fine through the injected strategy registry", () => {
    const library = silentLibrary({
      fineStrategies: new FineStrategyRegistry({
        student: { calculate: (daysLate) => daysLate * 10 },
        teacher: { calculate: () => 0 },
        staff: { calculate: () => 0 },
      }),
    });

    const student = library.registerMember("student", {
      id: "s1",
      name: "Aminata Diallo",
      email: "aminata.diallo@example.com",
    });
    library.addBook({ isbn: "111", title: "Clean Code", author: "Robert C. Martin" });
    library.borrowBook(student.id, "111", new Date("2026-12-01T09:00:00.000Z"));

    const closed = library.returnBook(student.id, "111", new Date("2026-12-20T09:00:00.000Z"));
    assert.equal(closed.fine, 50);
  });

  it("delivers overdue notices through the Observer inbox", () => {
    const library = silentLibrary();
    const teacher = library.registerMember("teacher", {
      id: "t1",
      name: "Mamadou Ndiaye",
      email: "mamadou.ndiaye@example.com",
    });
    library.addBook({
      isbn: "222",
      title: "Domain-Driven Design",
      author: "Eric Evans",
    });
    library.borrowBook(teacher.id, "222", new Date("2026-11-01T09:00:00.000Z"));

    const notices = library.notifyOverdue(new Date("2026-12-30T09:00:00.000Z"));
    assert.equal(notices.length, 1);
    assert.equal(library.getNotifications(teacher.id).length, 1);
    assert.equal(library.notifyOverdue(new Date("2026-12-30T09:00:00.000Z")).length, 0);
  });

  it("rejects a fourth student loan", () => {
    const library = silentLibrary();
    const student = library.registerMember("student", {
      id: "s1",
      name: "Aminata Diallo",
      email: "aminata.diallo@example.com",
    });
    library.addBook({ isbn: "1", title: "A", author: "Author" });
    library.addBook({ isbn: "2", title: "B", author: "Author" });
    library.addBook({ isbn: "3", title: "C", author: "Author" });
    library.addBook({ isbn: "4", title: "D", author: "Author" });
    library.borrowBook(student.id, "1");
    library.borrowBook(student.id, "2");
    library.borrowBook(student.id, "3");

    assert.throws(() => library.borrowBook(student.id, "4"), LibraryError);
  });
});
