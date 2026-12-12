
import type {
  ContactValues,
  ContactSubmissionSuccess,
  ContactValidationFailure,
  ContactServerFailure,
  ContactRateLimitFailure,
} from "@portfolio/contracts";

export function createContactValues(
  overrides: Partial<ContactValues> = {}
): ContactValues {
  return {
    name: "Alex Example",
    email: "alex@example.com",
    message: "This is a fictional test enquiry.",

    ...overrides,
  };
}

export function createContactSuccess():
  ContactSubmissionSuccess {
  return {
    success: true,
    message: "Message submitted successfully.",
    submissionId:
      "550e8400-e29b-41d4-a716-446655440000",
  };
}

export function createContactValidationFailure():
  ContactValidationFailure {
  return {
    success: false,
    code: "VALIDATION_ERROR",
    message: "Please correct the highlighted fields.",

    errors: {
      email: "Invalid email address.",
    },
  };
}

export function createContactServerFailure():
  ContactServerFailure {
  return {
    success: false,
    code: "SERVER_ERROR",
    message: "Unable to save your submission.",
  };
}

export function createContactRateLimitFailure():
  ContactRateLimitFailure {
  return {
    success: false,
    code: "RATE_LIMITED",
    message:
      "Too many contact requests. Please try again later.",
  };
}
