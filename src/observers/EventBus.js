import { assertObserver } from "../contracts/contracts.js";

/**
 * Subject of the Observer pattern.
 * Publishers emit typed events; subscribers never talk to each other.
 */
export class EventBus {
  #subscribers = new Map();

  /**
   * @param {string} eventType
   * @param {{ update: (event: object) => void }} observer
   */
  subscribe(eventType, observer) {
    assertObserver(observer);
    const listeners = this.#subscribers.get(eventType) ?? new Set();
    listeners.add(observer);
    this.#subscribers.set(eventType, listeners);
    return () => this.unsubscribe(eventType, observer);
  }

  /**
   * @param {string} eventType
   * @param {{ update: (event: object) => void }} observer
   */
  unsubscribe(eventType, observer) {
    this.#subscribers.get(eventType)?.delete(observer);
  }

  /**
   * @param {{ type: string, occurredAt: string, payload: Record<string, unknown> }} event
   */
  publish(event) {
    const listeners = this.#subscribers.get(event.type);
    if (!listeners) {
      return 0;
    }

    for (const observer of listeners) {
      observer.update(event);
    }
    return listeners.size;
  }
}
