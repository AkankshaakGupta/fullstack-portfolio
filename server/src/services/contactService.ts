
import { randomUUID } from "node:crypto";

import type {
  ContactSubmission,
  ContactFieldErrors,
  ContactValidationResult,
} from "../models/contact.js";
import { ContactPersistenceError } from "../errors/contactPersistenceError.js";
import { ContactRepository } from "../repositories/contactRepository.js";

// Dependencies required by the service
type ContactServiceDependencies = {
  validate: (
    body: unknown
  ) => ContactValidationResult;

  repository: ContactRepository;
};

// Application-level operation result

export type ContactCreationResult =
  | {
      status: "created";
      submissionId: string;
    }
  | {
      status: "invalid";
      message: string;
      errors: ContactFieldErrors;
    };

// Public service contract

export type ContactService = {
  create: (
    body: unknown
  ) => Promise<ContactCreationResult>;
};

// Service factory
export function createContactService({
  validate,
  repository,
}: ContactServiceDependencies): ContactService {
  return {
    async create(
      body: unknown
    ): Promise<ContactCreationResult> {
      // Validate and normalize input

      const validation = validate(body);

      if (!validation.valid) {
        return {
          status: "invalid",
          message: validation.message,
          errors: validation.errors,
        };
      }

      // Create the submission resource

      const { name, email, message } =
        validation.values;

      const submission: ContactSubmission = {
        id: randomUUID(),
        name,
        email,
        message,
        createdAt: new Date().toISOString(),
      };

      // Persist the resource

try {
  await repository.save(submission);
} catch {
  throw new ContactPersistenceError();
}
      return {
        status: "created",
        submissionId: submission.id,
      };
    },
  };
}
