
import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
} from "vitest";

import {
  mkdir,
  mkdtemp,
  readFile,
  writeFile,
  readdir,
  rm,
} from "node:fs/promises";

import { tmpdir } from "node:os";

import { join } from "node:path";

import { randomUUID } from "node:crypto";

import {
  createFileContactRepository,
} from "../src/repositories/contactRepository.js";

import type {
  ContactSubmission,
} from "../src/models/contact.js";

let testRoot = "";

let storageDir: string;

beforeEach(async () => {
  testRoot = await mkdtemp(
    join(tmpdir(), "portfolio-repository-test-")
  );

  storageDir = join(
    testRoot,
    "contact-submissions"
  );
});

afterEach(async () => {
  if (testRoot) {
    await rm(testRoot, {
      recursive: true,
      force: true,
    });

    testRoot = "";
  }
});

// Reusable fictional submission factory

function createSubmission(
  overrides: Partial<ContactSubmission> = {}
): ContactSubmission {
  return {
    id: randomUUID(),
    name: "Alex Example",
    email: "alex@example.com",
    message: "This is a sample enquiry.",
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("Contact repository — persistence", () => {
  it("creates the storage directory and persists a submission", async () => {
    // Arrange

    const repository =
      createFileContactRepository(storageDir);

    const submission = createSubmission();

    // Act

    await repository.save(submission);

    // Assert

    const filePath = join(
      storageDir,
      `${submission.id}.json`
    );

    const content = await readFile(
      filePath,
      "utf8"
    );

    const stored = JSON.parse(content);

    expect(stored).toEqual(submission);

    const files = await readdir(storageDir);

    expect(files).toEqual([
      `${submission.id}.json`,
    ]);
  });

  it("supports an existing storage directory", async () => {
    await mkdir(storageDir, {
      recursive: true,
    });

    const repository =
      createFileContactRepository(storageDir);

    const first = createSubmission();

    const second = createSubmission();

    await repository.save(first);

    await repository.save(second);

    const files = await readdir(storageDir);

    expect(files.sort()).toEqual(
      [
        `${first.id}.json`,
        `${second.id}.json`,
      ].sort()
    );

    const firstContent = await readFile(
      join(storageDir, `${first.id}.json`),
      "utf8"
    );

    const secondContent = await readFile(
      join(storageDir, `${second.id}.json`),
      "utf8"
    );

    expect(JSON.parse(firstContent))
      .toEqual(first);

    expect(JSON.parse(secondContent))
      .toEqual(second);
  });

  it("preserves records across repository instances", async () => {
    const firstRepository =
      createFileContactRepository(storageDir);

    const first = createSubmission();

    await firstRepository.save(first);

    // Simulate creating a new repository instance

    const secondRepository =
      createFileContactRepository(storageDir);

    const second = createSubmission();

    await secondRepository.save(second);

    const firstContent = await readFile(
      join(storageDir, `${first.id}.json`),
      "utf8"
    );

    const secondContent = await readFile(
      join(storageDir, `${second.id}.json`),
      "utf8"
    );

    expect(JSON.parse(firstContent))
      .toEqual(first);

    expect(JSON.parse(secondContent))
      .toEqual(second);
  });

  it("preserves Unicode and multiline content", async () => {
    const repository =
      createFileContactRepository(storageDir);

    const submission = createSubmission({
      name: "आर्या Example",
      message:
        'नमस्ते!\nThis is a "quoted" message.\nThank you. 😊',
    });

    await repository.save(submission);

    const content = await readFile(
      join(storageDir, `${submission.id}.json`),
      "utf8"
    );

    expect(JSON.parse(content))
      .toEqual(submission);
  });
});

describe("Contact repository — concurrent writes", () => {
  it("replays one record for concurrent requests with the same key and values", async () => {
    const repository =
      createFileContactRepository(storageDir);
    const first = createSubmission();
    const second = createSubmission();

    const results = await Promise.all([
      repository.save(first, "retry-key"),
      repository.save(second, "retry-key"),
    ]);

    expect(results.map((result) => result.replayed).sort()).toEqual([
      false,
      true,
    ]);
    expect(results[0]?.submissionId).toBe(results[1]?.submissionId);
    expect(await readdir(storageDir)).toEqual([
      expect.stringMatching(/^idempotency-[a-f0-9]{64}\.json$/),
    ]);
  });

  it("rejects reuse of a key with different values", async () => {
    const repository =
      createFileContactRepository(storageDir);

    await repository.save(createSubmission(), "retry-key");

    await expect(
      repository.save(
        createSubmission({ message: "A different enquiry message." }),
        "retry-key",
      ),
    ).rejects.toThrow("already used with different contact values");
  });

  it("persists concurrent submissions without leaving temporary files", async () => {
    const repository =
      createFileContactRepository(storageDir);

    const submissions = Array.from(
      { length: 5 },
      (_, index) =>
        createSubmission({
          message:
            `Concurrent test submission ${index + 1}.`,
        })
    );

    // Start five overlapping save operations

    const results = await Promise.allSettled(
      submissions.map((submission) =>
        repository.save(submission)
      )
    );

    // Every operation must succeed

    expect(
      results.map((result) => result.status)
    ).toEqual(
      Array(5).fill("fulfilled")
    );

    // Verify each persisted record

    for (const submission of submissions) {
      const content = await readFile(
        join(
          storageDir,
          `${submission.id}.json`
        ),
        "utf8"
      );

      expect(JSON.parse(content))
        .toEqual(submission);
    }

    const files = await readdir(storageDir);

    // Only the five final JSON files should exist

    expect(files.sort()).toEqual(
      submissions
        .map(
          (submission) =>
            `${submission.id}.json`
        )
        .sort()
    );

    expect(
      files.filter((name) =>
        name.startsWith(".pending-")
      )
    ).toEqual([]);
  });
});

describe("Contact repository — failure handling", () => {
  it("rejects when the storage path is a regular file", async () => {
    // Create a file where the directory should exist

    await writeFile(
      storageDir,
      "Existing test content",
      "utf8"
    );

    const repository =
      createFileContactRepository(storageDir);

    const submission = createSubmission();

    await expect(
      repository.save(submission)
    ).rejects.toThrow();

    // Verify the existing file was not modified

    const content = await readFile(
      storageDir,
      "utf8"
    );

    expect(content).toBe(
      "Existing test content"
    );
  });

  it("cleans temporary files when final rename fails", async () => {
    const submission = createSubmission();

    const blockedDestination = join(
      storageDir,
      `${submission.id}.json`
    );

    // A non-empty directory blocks the final rename

    await mkdir(blockedDestination, {
      recursive: true,
    });

    const markerPath = join(
      blockedDestination,
      "keep.txt"
    );

    await writeFile(
      markerPath,
      "Existing test content",
      "utf8"
    );

    const repository =
      createFileContactRepository(storageDir);

    // The real rename operation should fail

    await expect(
      repository.save(submission)
    ).rejects.toThrow();

    // Existing destination must remain intact

    expect(
      await readFile(markerPath, "utf8")
    ).toBe("Existing test content");

    // Temporary artifacts must be cleaned up

    const remaining = await readdir(
      storageDir
    );

    expect(remaining).toEqual([
      `${submission.id}.json`,
    ]);

    expect(
      remaining.filter((name) =>
        name.startsWith(".pending-")
      )
    ).toEqual([]);
  });
});
