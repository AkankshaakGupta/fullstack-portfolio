import { ContactSubmission } from "../../models/contact.js";
import { ContactDocument } from "../models/contactDocument.js";


export function toContactDocument(
  submission: ContactSubmission
): ContactDocument {
  const createdAt = new Date(
    submission.createdAt
  );

  if (!Number.isFinite(createdAt.getTime())) {
    throw new Error(
      "Invalid contact submission timestamp."
    );
  }

  return {
    id: submission.id,
    name: submission.name,
    email: submission.email,
    message: submission.message,
    createdAt,
    ...(submission.idempotencyKey
      ? { idempotencyKey: submission.idempotencyKey }
      : {}),
  };
}
