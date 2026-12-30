import { assertFineStrategy } from "../../contracts/contracts.js";
import { LibraryError } from "../../errors/LibraryError.js";
import { StaffFineStrategy } from "./StaffFineStrategy.js";
import { StandardFineStrategy } from "./StandardFineStrategy.js";
import { StudentFineStrategy } from "./StudentFineStrategy.js";

/**
 * Selects a FineStrategy from the member role.
 * LoanService depends on this registry, not on concrete fine classes.
 */
export class FineStrategyRegistry {
  /**
   * @param {Record<string, { calculate: (daysLate: number) => number }>} [strategies]
   */
  constructor(strategies = FineStrategyRegistry.defaults()) {
    this.strategies = {};
    for (const [role, strategy] of Object.entries(strategies)) {
      assertFineStrategy(strategy);
      this.strategies[role] = strategy;
    }
  }

  static defaults() {
    return {
      student: new StudentFineStrategy(),
      teacher: new StandardFineStrategy(),
      staff: new StaffFineStrategy(),
    };
  }

  /**
   * @param {string} role
   */
  forRole(role) {
    const strategy = this.strategies[role];
    if (!strategy) {
      throw new LibraryError(`No fine strategy registered for role "${role}".`, "UNKNOWN_STRATEGY");
    }
    return strategy;
  }
}
