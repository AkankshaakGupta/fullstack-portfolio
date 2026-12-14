
import type {
  ContactSubmission,
} from "../../models/contact.js"

export type ContactDocument = Pick<
  ContactSubmission,
  "id" | "name" | "email" | "message" | "idempotencyKey"
> & {
  createdAt: Date;
};
