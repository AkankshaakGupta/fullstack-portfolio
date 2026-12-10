
import type { Collection } from "mongodb";

import type {
  ProjectDocument,
} from "../database/models/projectDocument.js";

import {
  toProject,
} from "../database/mappers/projectMapper.js";

import type {
  ProjectRepository,
} from "./projectRepository.js";

 export type ProjectCollectionReader = Pick<
  Collection<ProjectDocument>,
  "find" | "findOne"
>;

export function createMongoProjectRepository(
  collection: ProjectCollectionReader
): ProjectRepository {
  return {
    async findAll() {
      const documents = await collection
        .find({})
        .sort({ id: 1 })
        .toArray();

      return documents.map(toProject);
    },

    async findById(id) {
      const document = await collection.findOne({
        id,
      });

      return document === null
        ? null
        : toProject(document);
    },
  };
}
