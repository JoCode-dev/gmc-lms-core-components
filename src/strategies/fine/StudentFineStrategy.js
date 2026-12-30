import { requireNonNegativeInteger } from "../../utils/validation.js";

/** Student policy: 50 FCFA per late day, capped at 500 FCFA. */
export class StudentFineStrategy {
  /**
   * @param {number} daysLate
   * @returns {number}
   */
  calculate(daysLate) {
    return Math.min(requireNonNegativeInteger(daysLate) * 50, 500);
  }
}
