
export class ContactPersistenceError extends Error {
  constructor() {
    super("Contact persistence failed.");

    this.name = "ContactPersistenceError";
  }
}
