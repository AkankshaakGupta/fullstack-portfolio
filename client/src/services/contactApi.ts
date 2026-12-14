
import type {
  ContactSubmissionRequest,
  ContactSubmissionResponse,
} from "../types/contact";

import {
  isContactSubmissionResponse,
} from "../utils/apiGuards";

// Submit a contact enquiry
export async function submitContact(
  values: ContactSubmissionRequest,
  signal?: AbortSignal,
  idempotencyKey?: string,
): Promise<ContactSubmissionResponse> {
  const response = await fetch("/api/contact", {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(idempotencyKey
        ? { "Idempotency-Key": idempotencyKey }
        : {}),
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
    (response.status === 200 || response.status === 201) &&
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

