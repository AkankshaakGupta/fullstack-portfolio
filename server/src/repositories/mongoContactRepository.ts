
import type { Collection } from "mongodb";
import { toContactDocument } from "../database/mappers/contactMapper.js";
import { ContactDocument } from "../database/models/contactDocument.js";
import { ContactRepository } from "./contactRepository.js";



type ContactCollectionWriter = Pick<
  Collection<ContactDocument>,
  "insertOne"
>;

export function createMongoContactRepository(
  collection: ContactCollectionWriter
): ContactRepository {
  return {
    async save(submission): Promise<void> {
      const document = toContactDocument(submission);

      const result = await collection.insertOne(
        document
      );

      if (!result.acknowledged) {
        throw new Error(
          "Contact submission write was not acknowledged."
        );
      }
    },
  };
}