import { describe, it, expect } from "vitest";

import { submitContact } from "./contactApi";

import {
  jsonResponse,
  setupFetchMock,
  pendingUntilAborted,
} from "../test/apiTestUtils";

import type {
  ContactFormValues,
  ContactSubmissionResponse,
} from "../types/contact";

const fetchMock = setupFetchMock();

const validValues: ContactFormValues = {
  name: "Alex Example",
  email: "alex@example.com",
  message: "This is a sample enquiry.",
};

const successResponse = {
  success: true,
  message: "Your enquiry has been received.",
  submissionId: "test-001",
} as const;

describe("submitContact", () => {
  it("sends the correct POST request and returns success", async () => {
    const controller = new AbortController();

    fetchMock.mockResolvedValueOnce(jsonResponse(successResponse, 201));

    const result = await submitContact(validValues, controller.signal);

    expect(result).toEqual(successResponse);

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, options] = fetchMock.mock.calls[0];

    expect(url).toBe("/api/contact");

    expect(options?.method).toBe("POST");

    expect(options?.signal).toBe(controller.signal);

    const headers = new Headers(options?.headers);

    expect(headers.get("Content-Type")).toBe("application/json");

    expect(headers.get("Accept")).toBe("application/json");

    expect(JSON.parse(String(options?.body))).toEqual(validValues);
  });

  it("sends an optional idempotency key and accepts a replay response", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(successResponse, 200));

    await expect(
      submitContact(validValues, undefined, "retry-key"),
    ).resolves.toEqual(successResponse);

    const [, options] = fetchMock.mock.calls[0];
    expect(new Headers(options?.headers).get("Idempotency-Key")).toBe(
      "retry-key",
    );
  });

  const errorCases: {
    status: number;
    response: ContactSubmissionResponse;
  }[] = [
    {
      status: 400,

      response: {
        success: false,
        code: "VALIDATION_ERROR",
        message: "Invalid input.",
        errors: {
          email: "Invalid email.",
        },
      },
    },
    {
      status: 500,

      response: {
        success: false,
        code: "SERVER_ERROR",
        message: "Unable to submit.",
      },
    },
    {
      status: 429,

      response: {
        success: false,
        code: "RATE_LIMITED",
        message: "Too many contact requests. Please try again later.",
      },
    },
  ];

  it.each(errorCases)(
    "returns a typed error for HTTP $status",
    async ({ status, response }) => {
      fetchMock.mockResolvedValueOnce(jsonResponse(response, status));

      await expect(submitContact(validValues)).resolves.toEqual(response);

      expect(fetchMock).toHaveBeenCalledTimes(1);
    },
  );

  it("rejects an invalid JSON response", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response("not valid JSON", {
        status: 201,
        headers: {
          "Content-Type": "application/json",
        },
      }),
    );

    await expect(submitContact(validValues)).rejects.toThrow(/invalid JSON/i);
  });

  it("rejects an unexpected response structure", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        {
          success: true,
          message: "Accepted",
          submissionId: 123,
        },
        201,
      ),
    );

    await expect(submitContact(validValues)).rejects.toThrow(
      /unexpected response/i,
    );
  });

  it("rejects an inconsistent HTTP status and response", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(successResponse, 500));

    await expect(submitContact(validValues)).rejects.toThrow(
      /inconsistent response/i,
    );
  });

  it("propagates network failures", async () => {
    const error = new Error("Network failure");

    fetchMock.mockRejectedValueOnce(error);

    await expect(submitContact(validValues)).rejects.toBe(error);
  });

  it("supports request cancellation", async () => {
    const controller = new AbortController();

    fetchMock.mockImplementationOnce(pendingUntilAborted);

    const request = submitContact(validValues, controller.signal);

    const reason = new DOMException("Request aborted", "AbortError");

    const assertion = expect(request).rejects.toBe(reason);

    controller.abort(reason);

    await assertion;

    expect(controller.signal.aborted).toBe(true);
  });
});
