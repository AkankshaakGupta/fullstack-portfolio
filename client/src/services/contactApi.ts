
import type {
  ContactFieldErrors,
  ContactSubmissionRequest,
  ContactSubmissionResponse,
} from "../types/contact";

// Check whether a value is a JSON object

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

// Validate field-specific error messages

function isContactFieldErrors(
  value: unknown
): value is ContactFieldErrors {
  if (!isRecord(value)) {
    return false;
  }

  return Object.entries(value).every(
    ([key, message]) =>
      (
        key === "name" ||
        key === "email" ||
        key === "message"
      ) &&
      typeof message === "string"
  );
}

// Validate the API response contract

function isContactSubmissionResponse(
  value: unknown
): value is ContactSubmissionResponse {
  if (
    !isRecord(value) ||
    typeof value.message !== "string"
  ) {
    return false;
  }

  // Successful response

  if (value.success === true) {
    return (
      typeof value.submissionId === "string" &&
      value.submissionId.length > 0
    );
  }

  // Error response

  if (value.success !== false) {
    return false;
  }

  if (value.code === "VALIDATION_ERROR") {
    return isContactFieldErrors(value.errors);
  }

  return value.code === "SERVER_ERROR";
}

// Submit a contact enquiry


export async function submitContact(
  values: ContactSubmissionRequest,
  signal?: AbortSignal
): Promise<ContactSubmissionResponse> {
  const response = await fetch("/api/contact", {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },

    body: JSON.stringify(values),

    ...(signal ? { signal } : {}),
  });

  let data: unknown;

  try {
    data = await response.json();
  } catch {
    // Preserve cancellation errors
    if (signal?.aborted) {
      throw signal.reason;
    }

    throw new Error(
      "The server returned an invalid JSON response."
    );
  }

  if (!isContactSubmissionResponse(data)) {
    throw new Error(
      "The server returned an unexpected response."
    );
  }

  if (
    response.status === 201 &&
    data.success === true
  ) {
    return data;
  }

  if (
    !response.ok &&
    data.success === false
  ) {
    return data;
  }

  throw new Error(
    "The server returned an inconsistent response."
  );
}

