import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { EventBus } from "../src/observers/EventBus.js";
import { LibraryError } from "../src/errors/LibraryError.js";

describe("EventBus", () => {
  it("notifies every subscriber of a typed event", () => {
    const bus = new EventBus();
    const received = [];
    const observer = {
      update(event) {
        received.push(event.payload.message);
      },
    };

    bus.subscribe("loan.overdue", observer);
    bus.publish({
      type: "loan.overdue",
      occurredAt: "2026-12-30T09:00:00.000Z",
      payload: { message: "Clean Code is overdue." },
    });
    bus.publish({
      type: "loan.opened",
      occurredAt: "2026-12-30T09:00:00.000Z",
      payload: { message: "ignored" },
    });

    assert.deepEqual(received, ["Clean Code is overdue."]);
  });

  it("rejects an object that does not implement Observer", () => {
    const bus = new EventBus();
    assert.throws(() => bus.subscribe("loan.overdue", {}), LibraryError);
  });
});
