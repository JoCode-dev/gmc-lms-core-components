import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { FineStrategyRegistry } from "../src/strategies/fine/FineStrategyRegistry.js";
import { StaffFineStrategy } from "../src/strategies/fine/StaffFineStrategy.js";
import { StandardFineStrategy } from "../src/strategies/fine/StandardFineStrategy.js";
import { StudentFineStrategy } from "../src/strategies/fine/StudentFineStrategy.js";
import { AuthorSearchStrategy } from "../src/strategies/search/AuthorSearchStrategy.js";
import { IsbnSearchStrategy } from "../src/strategies/search/IsbnSearchStrategy.js";
import { TitleSearchStrategy } from "../src/strategies/search/TitleSearchStrategy.js";

const books = [
  { isbn: "978-0132350884", title: "Clean Code", author: "Robert C. Martin" },
  { isbn: "978-0134757599", title: "Refactoring", author: "Martin Fowler" },
];

describe("Fine strategies", () => {
  it("applies a different rule per role", () => {
    assert.equal(new StandardFineStrategy().calculate(3), 300);
    assert.equal(new StudentFineStrategy().calculate(3), 150);
    assert.equal(new StudentFineStrategy().calculate(20), 500);
    assert.equal(new StaffFineStrategy().calculate(20), 250);
  });

  it("lets the registry swap a strategy without changing callers", () => {
    const registry = new FineStrategyRegistry({
      student: { calculate: () => 0 },
    });
    assert.equal(registry.forRole("student").calculate(12), 0);
  });
});

describe("Search strategies", () => {
  it("filters by title, author, or ISBN", () => {
    assert.equal(new TitleSearchStrategy().search(books, "clean")[0].title, "Clean Code");
    assert.equal(new AuthorSearchStrategy().search(books, "fowler")[0].title, "Refactoring");
    assert.equal(new IsbnSearchStrategy().search(books, "0134757599")[0].title, "Refactoring");
  });
});
