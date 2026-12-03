
import {
  mkdir,
  mkdtemp,
  writeFile,
  rename,
  rm,
} from "node:fs/promises";

import { join } from "node:path";

import type {
  ContactSubmission,
} from "../models/contact.js";

// Repository contract

export interface ContactRepository {
  save(submission: ContactSubmission): Promise<void>;
}

// File-based repository implementation

export function createFileContactRepository(
  storageDir: string
): ContactRepository {
  return {
    async save(
      submission: ContactSubmission
    ): Promise<void> {

      // Ensure storage directory exists

      await mkdir(storageDir, {
        recursive: true,
        mode: 0o700,
      });

      // Create a unique temporary directory

      const temporaryDir = await mkdtemp(
        join(storageDir, ".pending-")
      );

      const temporaryPath = join(
        temporaryDir,
        "submission.json"
      );

      const finalPath = join(
        storageDir,
        `${submission.id}.json`
      );

      try {
        // Serialize the submission

        const content = JSON.stringify(
          submission,
          null,
          2
        );

        // Write to temporary storage

        await writeFile(
          temporaryPath,
          content,
          {
            encoding: "utf8",
            flag: "wx",
            mode: 0o600,
          }
        );

        // Move completed file to its final location

        await rename(
          temporaryPath,
          finalPath
        );

      } finally {
        // Clean up temporary resources

        try {
          await rm(temporaryDir, {
            recursive: true,
            force: true,
          });
        } catch {
          console.error(
            "Unable to clean up temporary submission directory."
          );
        }
      }
    },
  };
}
