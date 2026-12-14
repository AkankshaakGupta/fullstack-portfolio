import type { ContactValues } from "../models/contact.js";

export const MAX_CONTACT_IDEMPOTENCY_KEY_LENGTH = 128;

const CONTACT_IDEMPOTENCY_KEY_PATTERN = /^[A-Za-z0-9._~-]+$/;

export function isValidContactIdempotencyKey(
  value: string,
): boolean {
  return (
    value.length > 0 &&
    value.length <= MAX_CONTACT_IDEMPOTENCY_KEY_LENGTH &&
    CONTACT_IDEMPOTENCY_KEY_PATTERN.test(value)
  );
}

export function hasSameContactValues(
  first: ContactValues,
  second: ContactValues,
): boolean {
  return (
    first.name === second.name &&
    first.email === second.email &&
    first.message === second.message
  );
}
