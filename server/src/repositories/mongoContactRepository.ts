
import type { Collection, Filter, WithId } from "mongodb";
import { toContactDocument } from "../database/mappers/contactMapper.js";
import type { ContactDocument } from "../database/models/contactDocument.js";
import { ContactIdempotencyConflictError } from "../errors/contactIdempotencyConflict.js";
import type { ContactSubmission } from "../models/contact.js";
import { hasSameContactValues } from "../utils/contactIdempotency.js";
import type {
  ContactRepository,
  ContactRepositorySaveResult,
} from "./contactRepository.js";

type ContactCollectionWriter = {
  insertOne: Collection<ContactDocument>["insertOne"];
  findOne: (
    filter: Filter<ContactDocument>,
  ) => Promise<WithId<ContactDocument> | null>;
};

export function createMongoContactRepository(
  collection: ContactCollectionWriter
): ContactRepository {
  return {
    async save(
      submission: ContactSubmission,
      idempotencyKey?: string,
    ): Promise<ContactRepositorySaveResult> {
      const document = toContactDocument(
        idempotencyKey === undefined
          ? submission
          : { ...submission, idempotencyKey },
      );

      try {
        const result = await collection.insertOne(document);

        if (!result.acknowledged) {
          throw new Error(
            "Contact submission write was not acknowledged.",
          );
        }

        return { submissionId: submission.id, replayed: false };
      } catch (error) {
        if (
          idempotencyKey === undefined ||
          !isDuplicateKeyError(error)
        ) {
          throw error;
        }

        const existing = await collection.findOne({ idempotencyKey });

        if (!existing) {
          throw error;
        }

        if (!hasSameContactValues(existing, submission)) {
          throw new ContactIdempotencyConflictError();
        }

        return { submissionId: existing.id, replayed: true };
      }
    },
  };
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}