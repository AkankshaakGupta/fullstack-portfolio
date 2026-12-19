import type { Project } from "@portfolio/contracts";

export type ProjectDocument = Pick<
  Project,
  | "id"
  | "title"
  | "description"
  | "technologies"
  | "highlights"
  | "context"
  | "problem"
  | "role"
  | "metrics"
  | "decisions"
  | "nextSteps"
  | "diagram"
  | "impact"
  | "testing"
  | "facts"
  | "repositoryUrl"
  | "liveUrl"
>;
