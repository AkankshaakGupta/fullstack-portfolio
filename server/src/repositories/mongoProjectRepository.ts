
import type {
  Collection,
  Filter,
} from "mongodb";

import type {
  ProjectPageQuery,
} from "@portfolio/contracts";

import type {
  ProjectDocument,
} from "../database/models/projectDocument.js";

import {
  toProject,
} from "../database/mappers/projectMapper.js";

import type {
  ProjectRepository,
} from "./projectRepository.js";

import {
  escapeRegex,
} from "../utils/escapeRegex.js";

export type ProjectCollectionReader = Pick<
  Collection<ProjectDocument>,
  "find" | "findOne" | "countDocuments"
>;

function buildProjectFilter(
  query: ProjectPageQuery,
): Filter<ProjectDocument> {
  const filter: Filter<ProjectDocument> = {};

  // Technology filtering

  if (query.technology !== "All") {
    filter.technologies =
      query.technology;
  }

  // Literal, case-insensitive search

  if (query.search !== "") {
    const pattern = new RegExp(
      escapeRegex(query.search),
      "i",
    );

    filter.$or = [
      {
        title: pattern,
      },
      {
        description: pattern,
      },
      {
        technologies: pattern,
      },
    ];
  }

  return filter;
}

export function createMongoProjectRepository(
  collection: ProjectCollectionReader,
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
      const document =
        await collection.findOne({
          id,
        });

      return document === null
        ? null
        : toProject(document);
    },

    async findPage(query) {
      const filter =
        buildProjectFilter(query);

      const offset =
        (query.page - 1) *
        query.pageSize;

      const [documents, total] =
        await Promise.all([
          collection
            .find(filter)
            .sort({ id: 1 })
            .skip(offset)
            .limit(query.pageSize)
            .toArray(),

          collection.countDocuments(
            filter,
          ),
        ]);

      return {
        items: documents.map(toProject),
        total,
      };
    },
  };
}
