
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import {
  createContactService,
} from "../src/services/contactService.js";

import {
  validateContactSubmission,
} from "../src/validators/contactValidator.js";

import {
  ContactPersistenceError,
} from "../src/errors/contactPersistenceError.js";

import type {
  ContactRepository,
} from "../src/repositories/contactRepository.js";

import type {
  ContactValues,
} from "../src/models/contact.js";

const validValues: ContactValues = {
  name: "Alex Example",
  email: "alex@example.com",
  message: "This is a sample enquiry.",
};

function createTestService() {
  const save = vi
    .fn<ContactRepository["save"]>()
    .mockImplementation(async (submission) => ({
      submissionId: submission.id,
      replayed: false,
    }));

  const validate = vi.fn(
    validateContactSubmission
  );

  const repository: ContactRepository = {
    save,
  };

  const service = createContactService({
    validate,
    repository,
  });

  return {
    service,
    save,
    validate,
  };
}

describe("Contact service — validation and creation", () => {
  it("rejects invalid input without invoking persistence", async () => {
    const {
      service,
      save,
      validate,
    } = createTestService();

    const invalidValues = {
      name: "",
      email: "invalid",
      message: "Hi",
    };

    const result = await service.create(
      invalidValues
    );

    expect(validate)
      .toHaveBeenCalledTimes(1);

    expect(validate)
      .toHaveBeenCalledWith(invalidValues);

    expect(result).toMatchObject({
      status: "invalid",

      errors: {
        name: "Name is required.",
        email: "Enter a valid email address.",
        message: "Message must contain at least 10 characters.",
      },
    });

    expect(save).not.toHaveBeenCalled();
  });

  it("persists normalized values and returns the generated ID", async () => {
    const {
      service,
      save,
    } = createTestService();

    const result = await service.create({
      name: "  Alex Example  ",
      email: "  alex@example.com  ",
      message: "  This is a sample enquiry.  ",
    });

    expect(save).toHaveBeenCalledTimes(1);

    expect(save).toHaveBeenCalledWith({
      ...validValues,
      id: expect.any(String),
      createdAt: expect.any(String),
    });

    const submission =
      save.mock.calls[0]?.[0];

    if (!submission) {
      throw new Error(
        "Expected a saved submission."
      );
    }

    // Verify UUID format

    expect(submission.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );

    // Verify ISO timestamp format

    expect(
      new Date(
        submission.createdAt
      ).toISOString()
    ).toBe(submission.createdAt);

    expect(result).toEqual({
      status: "created",
      submissionId: submission.id,
      replayed: false,
    });
  });
});

describe("Contact service — asynchronous persistence", () => {
  it("passes the idempotency key and returns the original replayed ID", async () => {
    const { service, save } = createTestService();

    save.mockResolvedValueOnce({
      submissionId: "original-submission-id",
      replayed: true,
    });

    await expect(
      service.create(validValues, "request-key"),
    ).resolves.toEqual({
      status: "created",
      submissionId: "original-submission-id",
      replayed: true,
    });

    expect(save).toHaveBeenCalledWith(
      expect.objectContaining(validValues),
      "request-key",
    );
  });

  it("waits for persistence before reporting success", async () => {
    const {
      service,
      save,
    } = createTestService();

    let resolveSave!: () => void;

    const pendingSave = new Promise<{
      submissionId: string;
      replayed: boolean;
    }>(
      (resolve) => {
        resolveSave = () =>
          resolve({ submissionId: "test-submission", replayed: false });
      }
    );

    save.mockReturnValueOnce(pendingSave);

    const onCompleted = vi.fn();

    const request = service.create(validValues);

    const completion = request.then(
      onCompleted
    );

    try {
      // Allow queued Promise callbacks to run

      await Promise.resolve();

      expect(save)
        .toHaveBeenCalledTimes(1);

      expect(onCompleted)
        .not.toHaveBeenCalled();
    } finally {
      // Always release the controlled Promise

      resolveSave();
    }

    await completion;

    expect(onCompleted)
      .toHaveBeenCalledTimes(1);

    expect(onCompleted)
      .toHaveBeenCalledWith({
        status: "created",
        submissionId: "test-submission",
        replayed: false,
      });
  });
});

describe("Contact service — persistence behavior", () => {
  it("converts storage failure into ContactPersistenceError", async () => {
    const {
      service,
      save,
    } = createTestService();

    save.mockRejectedValueOnce(
      new Error("Simulated storage failure")
    );

    await expect(
      service.create(validValues)
    ).rejects.toBeInstanceOf(
      ContactPersistenceError
    );

    expect(save)
      .toHaveBeenCalledTimes(1);
  });

  it("generates distinct IDs for separate submissions", async () => {
    const {
      service,
      save,
    } = createTestService();

    const first = await service.create(
      validValues
    );

    const second = await service.create(
      validValues
    );

    expect(first.status).toBe("created");
    expect(second.status).toBe("created");

    expect(save)
      .toHaveBeenCalledTimes(2);

    const firstId =
      save.mock.calls[0]?.[0].id;

    const secondId =
      save.mock.calls[1]?.[0].id;

    expect(firstId).toBeDefined();
    expect(secondId).toBeDefined();

    expect(firstId).not.toBe(secondId);

    expect(first).toEqual({
      status: "created",
      submissionId: firstId,
      replayed: false,
    });

    expect(second).toEqual({
      status: "created",
      submissionId: secondId,
      replayed: false,
    });
  });
});
