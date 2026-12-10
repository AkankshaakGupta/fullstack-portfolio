
import type {
  Collection,
  Db,
} from "mongodb";

import type {
  ContactDocument,
} from "./models/contactDocument.js";

import type {
  ProjectDocument,
} from "./models/projectDocument.js";

export const COLLECTION_NAMES = {
  CONTACT_SUBMISSIONS: "contact_submissions",
  PROJECTS: "projects",
} as const;

export function getContactCollection(
  db: Db
): Collection<ContactDocument> {
  return db.collection<ContactDocument>(
    COLLECTION_NAMES.CONTACT_SUBMISSIONS
  );
}

export function getProjectCollection(
  db: Db
): Collection<ProjectDocument> {
  return db.collection<ProjectDocument>(
    COLLECTION_NAMES.PROJECTS
  );
}
