
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import {
  ObjectId,
  type Collection,
} from "mongodb";
import { ContactSubmission } from "../src/models/contact.js";
import { ContactDocument } from "../src/database/models/contactDocument.js";
import { createMongoContactRepository } from "../src/repositories/mongoContactRepository.js";



const submission: ContactSubmission = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  name: "Alex Example",
  email: "alex@example.com",
  message: "This is a fictional test enquiry.",
  createdAt: "2026-12-10T07:33:00.000Z",
};

function createRepositoryFixture() {
  const insertOne = vi.fn<
    Collection<ContactDocument>["insertOne"]
  >();

  const repository =
    createMongoContactRepository({
      insertOne,
    });

  return {
    insertOne,
    repository,
  };
}

describe("Mongo contact repository", () => {
  it("inserts a mapped contact document", async () => {
    const { insertOne, repository } =
      createRepositoryFixture();

    insertOne.mockResolvedValue({
      acknowledged: true,
      insertedId: new ObjectId(),
    });

    await repository.save(submission);

    expect(insertOne).toHaveBeenCalledTimes(1);

    expect(insertOne).toHaveBeenCalledWith({
      id: submission.id,
      name: submission.name,
      email: submission.email,
      message: submission.message,
      createdAt: new Date(submission.createdAt),
    });
  });

  it("propagates database insertion failures", async () => {
    const { insertOne, repository } =
      createRepositoryFixture();

    const error = new Error(
      "Database unavailable"
    );

    insertOne.mockRejectedValue(error);

    await expect(
      repository.save(submission)
    ).rejects.toBe(error);
  });

  it("rejects unacknowledged writes", async () => {
    const { insertOne, repository } =
      createRepositoryFixture();

    insertOne.mockResolvedValue({
      acknowledged: false,
      insertedId: new ObjectId(),
    });

    await expect(
      repository.save(submission)
    ).rejects.toThrow(
      "Contact submission write was not acknowledged."
    );
  });

  it("does not insert an invalid document", async () => {
    const { insertOne, repository } =
      createRepositoryFixture();

    await expect(
      repository.save({
        ...submission,
        createdAt: "invalid-date",
      })
    ).rejects.toThrow(
      "Invalid contact submission timestamp."
    );

    expect(insertOne).not.toHaveBeenCalled();
  });
});