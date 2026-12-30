import { requireNonNegativeInteger } from "../../utils/validation.js";

/** Teacher / default policy: 100 FCFA per late day, no cap. */
export class StandardFineStrategy {
  /**
   * @param {number} daysLate
   * @returns {number}
   */
  calculate(daysLate) {
    return requireNonNegativeInteger(daysLate) * 100;
  }
}
