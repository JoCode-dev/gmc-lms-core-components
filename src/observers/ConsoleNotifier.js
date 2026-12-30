/** Observer that writes library events to the console. */
export class ConsoleNotifier {
  /**
   * @param {{ log?: (message: string) => void }} [options]
   */
  constructor({ log = console.log } = {}) {
    this.log = log;
  }

  /** @param {{ type: string, payload: { message?: string } }} event */
  update(event) {
    const message = event.payload?.message ?? event.type;
    this.log(`[${event.type}] ${message}`);
  }
}
