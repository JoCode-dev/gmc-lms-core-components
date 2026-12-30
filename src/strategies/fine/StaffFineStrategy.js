import { requireNonNegativeInteger } from "../../utils/validation.js";

/** Staff policy: 25 FCFA per late day, capped at 250 FCFA. */
export class StaffFineStrategy {
  /**
   * @param {number} daysLate
   * @returns {number}
   */
  calculate(daysLate) {
    return Math.min(requireNonNegativeInteger(daysLate) * 25, 250);
  }
}
