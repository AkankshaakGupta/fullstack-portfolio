// ============================
// Project contracts
// ============================

export type ProjectMetric = {
  value: string;
  label: string;
};

// A same-origin image explaining how a project works.
export type ProjectDiagram = {
  src: string;
  alt: string;
  caption?: string;
};

// Short at-a-glance facts for a project page.
export type ProjectFacts = {
  company: string;
  role: string;
  status: string;
};

export type Project = {
  id: number;
  title: string;
  description: string;
  technologies: string[];
  highlights: string[];
  // Where and in what state, e.g. "Verifone · Production".
  context?: string;
  problem?: string;
  role?: string;
  // How AI tools were used, and what was done without them.
  aiUsage?: string;
  metrics?: ProjectMetric[];
  decisions?: string[];
  nextSteps?: string[];
  diagram?: ProjectDiagram;
  impact?: string[];
  testing?: string[];
  facts?: ProjectFacts;
  repositoryUrl?: string;
  liveUrl?: string;
};

// ============================
// Project pagination contracts
// ============================

export const PROJECT_QUERY_LIMITS = {
  defaultPage: 1,
  defaultPageSize: 10,
  maxPage: 1000,
  maxPageSize: 25,
  maxSearchLength: 100,
} as const;

export type ProjectTechnologyFilter = "All" | "Angular" | "React";

export type ProjectPageQuery = {
  page: number;
  pageSize: number;
  search: string;
  technology: ProjectTechnologyFilter;
};

export type ProjectPagination = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type ProjectPageResponse = {
  items: Project[];
  pagination: ProjectPagination;
};

export type ProjectQueryFailure = {
  code: "INVALID_PROJECT_QUERY";
  message: string;
};

export type ProjectQueryField = keyof ProjectPageQuery;

export type ProjectQueryErrors = Partial<
  Record<ProjectQueryField | "query", string>
>;

export type ProjectQueryValidationFailure = {
  code: "VALIDATION_ERROR";
  message: string;
  errors: ProjectQueryErrors;
};

// ============================
// Contact request contracts
// ============================

export type ContactValues = {
  name: string;
  email: string;
  message: string;
};

export type ContactField = keyof ContactValues;

export type ContactFieldErrors = Partial<Record<ContactField, string>>;

export type ContactSubmissionRequest = ContactValues;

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

export type ContactIdempotencyConflict = {
  success: false;
  code: "IDEMPOTENCY_CONFLICT";
  message: string;
};

export type InvalidContactIdempotencyKey = {
  success: false;
  code: "INVALID_IDEMPOTENCY_KEY";
  message: string;
};

export type ContactSubmissionResponse =
  | ContactSubmissionSuccess
  | ContactValidationFailure
  | ContactServerFailure
  | ContactRateLimitFailure
  | ContactIdempotencyConflict
  | InvalidContactIdempotencyKey;

// ============================
// Shared validation constraints
// ============================

export const CONTACT_FIELD_LIMITS = {
  name: 100,
  email: 254,
  message: 1000,
} as const satisfies Readonly<Record<ContactField, number>>;

export const CONTACT_MESSAGE_MIN_LENGTH = 10;

export * from "./projects.js";
