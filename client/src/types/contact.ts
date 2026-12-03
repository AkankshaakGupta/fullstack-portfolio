
/* Contact form values */

export type ContactFormValues = {
  name: string;
  email: string;
  message: string;
};

/* Supported form fields */

export type ContactField =
  keyof ContactFormValues;

/* Field-specific validation errors */

export type ContactFieldErrors =
  Partial<Record<ContactField, string>>;

/* Request body */

export type ContactSubmissionRequest =
  ContactFormValues;

/* Successful API response */

export type ContactSubmissionSuccess = {
  success: true;
  message: string;
  submissionId: string;
};

/* Validation failure response */

export type ContactValidationError = {
  success: false;
  code: 'VALIDATION_ERROR';
  message: string;
  errors: ContactFieldErrors;
};

/* Server failure response */

export type ContactServerError = {
  success: false;
  code: 'SERVER_ERROR';
  message: string;
};

/* All supported API error responses */

export type ContactSubmissionError =
  | ContactValidationError
  | ContactServerError;

/* Complete API response contract */

export type ContactSubmissionResponse =
  | ContactSubmissionSuccess
  | ContactSubmissionError;
