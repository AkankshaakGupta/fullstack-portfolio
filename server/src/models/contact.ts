
// Client-submitted contact values

export type ContactValues = {
  name: string;
  email: string;
  message: string;
};

// Supported contact field names

export type ContactField = keyof ContactValues;

// Field-specific validation errors

export type ContactFieldErrors = Partial<
  Record<ContactField, string>
>;

// Complete stored submission

export type ContactSubmission = ContactValues & {
  id: string;
  createdAt: string;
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
