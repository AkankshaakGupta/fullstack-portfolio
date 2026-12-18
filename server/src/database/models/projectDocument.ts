
import type {
  Project,
} from "@portfolio/contracts";

export type ProjectDocument = Pick<
  Project,
  | "id"
  | "title"
  | "description"
  | "technologies"
  | "highlights"
  | "problem"
  | "role"
  | "metrics"
  | "repositoryUrl"
  | "liveUrl"
>;
