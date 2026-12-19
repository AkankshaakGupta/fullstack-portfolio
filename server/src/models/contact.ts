import { ContactFieldErrors, ContactValues } from "@portfolio/contracts";

export type {
  ContactField,
  ContactFieldErrors,
  ContactValues,
} from "@portfolio/contracts";

// Complete stored submission

export type ContactSubmission = ContactValues & {
  id: string;
  createdAt: string;
  idempotencyKey?: string;
};

// Runtime validation result

export type ContactValidationResult =
  | {
      valid: true;
      values: ContactValues;
    }
  | {
      valid: false;
      message: string;
      errors: ContactFieldErrors;
    };
