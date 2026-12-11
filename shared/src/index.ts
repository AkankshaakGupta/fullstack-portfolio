
// ============================
// Project contracts
// ============================

export type Project = {
  id: number;
  title: string;
  description: string;
  technologies: string[];
  highlights: string[];
};


// ============================
// Contact request contracts
// ============================

export type ContactValues = {
  name: string;
  email: string;
  message: string;
};

export type ContactField =
  keyof ContactValues;

export type ContactFieldErrors =
  Partial<Record<ContactField, string>>;

export type ContactSubmissionRequest =
  ContactValues;


// ============================
// Contact response contracts
// ============================

export type ContactSubmissionSuccess = {
  success: true;
  message: string;
  submissionId: string;
};

export type ContactValidationFailure = {
  success: false;
  code: "VALIDATION_ERROR";
  message: string;
  errors: ContactFieldErrors;
};

export type ContactServerFailure = {
  success: false;
  code: "SERVER_ERROR";
  message: string;
};

export type ContactRateLimitFailure = {
  success: false;
  code: "RATE_LIMITED";
  message: string;
};

export type ContactSubmissionResponse =
  | ContactSubmissionSuccess
  | ContactValidationFailure
  | ContactServerFailure
  | ContactRateLimitFailure;


// ============================
// Shared validation constraints
// ============================

export const CONTACT_FIELD_LIMITS = {
  name: 100,
  email: 254,
  message: 1000,
} as const satisfies Readonly<
  Record<ContactField, number>
>;

export const CONTACT_MESSAGE_MIN_LENGTH = 10;
