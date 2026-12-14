import { describe, expect, it } from "vitest";

import {
  isValidContactIdempotencyKey,
} from "../src/utils/contactIdempotency.js";

describe("contact idempotency key validation", () => {
  it("accepts the 128-character limit and rejects invalid boundaries", () => {
    expect(isValidContactIdempotencyKey("a")).toBe(true);
    expect(isValidContactIdempotencyKey("a".repeat(128))).toBe(true);

    expect(isValidContactIdempotencyKey("")).toBe(false);
    expect(isValidContactIdempotencyKey("a".repeat(129))).toBe(false);
    expect(isValidContactIdempotencyKey("key/with/slashes")).toBe(false);
  });
});
