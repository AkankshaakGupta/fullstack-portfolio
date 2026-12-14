export class ContactIdempotencyConflictError extends Error {
  constructor() {
    super("Idempotency key was already used with different contact values.");
    this.name = "ContactIdempotencyConflictError";
  }
}
