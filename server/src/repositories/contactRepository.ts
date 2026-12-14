import { createHash } from "node:crypto";
import {
  link,
  mkdir,
  mkdtemp,
  readFile,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import { join } from "node:path";

import { ContactIdempotencyConflictError } from "../errors/contactIdempotencyConflict.js";
import type { ContactSubmission } from "../models/contact.js";
import { hasSameContactValues } from "../utils/contactIdempotency.js";

export type ContactRepositorySaveResult = {
  submissionId: string;
  replayed: boolean;
};

export interface ContactRepository {
  save(
    submission: ContactSubmission,
    idempotencyKey?: string,
  ): Promise<ContactRepositorySaveResult>;
}

export function createFileContactRepository(
  storageDir: string,
): ContactRepository {
  return {
    async save(
      submission: ContactSubmission,
      idempotencyKey?: string,
    ): Promise<ContactRepositorySaveResult> {
      await mkdir(storageDir, {
        recursive: true,
        mode: 0o700,
      });

      const temporaryDir = await mkdtemp(
        join(storageDir, ".pending-"),
      );
      const temporaryPath = join(temporaryDir, "submission.json");
      const finalPath =
        idempotencyKey === undefined
          ? join(storageDir, `${submission.id}.json`)
          : join(
              storageDir,
              `idempotency-${createHash("sha256")
                .update(idempotencyKey)
                .digest("hex")}.json`,
            );
      const storedSubmission =
        idempotencyKey === undefined
          ? submission
          : { ...submission, idempotencyKey };

      try {
        await writeFile(
          temporaryPath,
          JSON.stringify(storedSubmission, null, 2),
          {
            encoding: "utf8",
            flag: "wx",
            mode: 0o600,
          },
        );

        if (idempotencyKey === undefined) {
          await rename(temporaryPath, finalPath);
          return { submissionId: submission.id, replayed: false };
        }

        try {
          await link(temporaryPath, finalPath);
          return { submissionId: submission.id, replayed: false };
        } catch (error) {
          if (!hasErrorCode(error, "EEXIST")) {
            throw error;
          }

          const existingSubmission =
            await readStoredSubmission(finalPath);

          if (!hasSameContactValues(existingSubmission, submission)) {
            throw new ContactIdempotencyConflictError();
          }

          return {
            submissionId: existingSubmission.id,
            replayed: true,
          };
        }
      } finally {
        try {
          await rm(temporaryDir, {
            recursive: true,
            force: true,
          });
        } catch {
          console.error(
            "Unable to clean up temporary submission directory.",
          );
        }
      }
    },
  };
}

function hasErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

async function readStoredSubmission(
  path: string,
): Promise<ContactSubmission> {
  const parsed: unknown = JSON.parse(await readFile(path, "utf8"));

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("id" in parsed) ||
    typeof parsed.id !== "string" ||
    !("name" in parsed) ||
    typeof parsed.name !== "string" ||
    !("email" in parsed) ||
    typeof parsed.email !== "string" ||
    !("message" in parsed) ||
    typeof parsed.message !== "string" ||
    !("createdAt" in parsed) ||
    typeof parsed.createdAt !== "string"
  ) {
    throw new Error("Stored contact idempotency record is invalid.");
  }

  return {
    id: parsed.id,
    name: parsed.name,
    email: parsed.email,
    message: parsed.message,
    createdAt: parsed.createdAt,
  };
}
