
import type { Db, Document } from "mongodb";

import {
  COLLECTION_NAMES,
  getContactCollection,
  getProjectCollection,
} from "./collections.js";

import {
  projectValidator,
  contactValidator,
} from "./schemas.js";

const definitions = [
  {
    name: COLLECTION_NAMES.PROJECTS,
    validator: projectValidator,
  },
  {
    name: COLLECTION_NAMES.CONTACT_SUBMISSIONS,
    validator: contactValidator,
  },
];

async function collectionExists(
  db: Db,
  name: string
): Promise<boolean> {
  const collections = await db
    .listCollections({ name }, { nameOnly: true })
    .toArray();

  return collections.length > 0;
}

async function checkExistingDocuments(
  db: Db,
  name: string,
  validator: Document
): Promise<void> {
  if (!(await collectionExists(db, name))) {
    return;
  }

  const invalidCount = await db
    .collection(name)
    .countDocuments({
      $nor: [validator],
    });

  if (invalidCount > 0) {
    console.error(
      `${name}: ${invalidCount} invalid documents.`
    );

    throw new Error(
      "Existing documents violate the proposed schema."
    );
  }

  const duplicates = await db
    .collection(name)
    .aggregate([
      {
        $group: {
          _id: "$id",
          count: { $sum: 1 },
        },
      },
      {
        $match: {
          count: { $gt: 1 },
        },
      },
      { $limit: 1 },
    ])
    .toArray();

  if (duplicates.length > 0) {
    console.error(
      `${name}: duplicate application IDs detected.`
    );

    throw new Error(
      "Existing documents violate uniqueness."
    );
  }
}

async function ensureCollection(
  db: Db,
  name: string,
  validator: Document
): Promise<void> {
  const options = {
    validator,
    validationLevel: "strict" as const,
    validationAction: "error" as const,
  };

  if (await collectionExists(db, name)) {
    await db.command({
      collMod: name,
      ...options,
    });
  } else {
    await db.createCollection(name, options);
  }
}

export async function ensureDatabase(
  db: Db
): Promise<void> {
  // Preflight checks before changing collection rules.
  for (const definition of definitions) {
    await checkExistingDocuments(
      db,
      definition.name,
      definition.validator
    );
  }

  for (const definition of definitions) {
    await ensureCollection(
      db,
      definition.name,
      definition.validator
    );
  }

  await getProjectCollection(db).createIndex(
    { id: 1 },
    {
      unique: true,
      name: "uniq_project_id",
    }
  );

  await getContactCollection(db).createIndex(
    { id: 1 },
    {
      unique: true,
      name: "uniq_contact_id",
    }
  );

  await getContactCollection(db).createIndex(
    { idempotencyKey: 1 },
    {
      unique: true,
      name: "uniq_contact_idempotency_key",
      partialFilterExpression: {
        idempotencyKey: { $type: "string" },
      },
    },
  );
}