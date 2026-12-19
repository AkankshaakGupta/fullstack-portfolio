import { Link, useParams, useLocation } from "react-router";

import { useProject } from "../hooks/useProject";
import { ProjectMetrics } from "../components/ProjectCard/ProjectMetrics";
import { StatusMessage } from "../components/ui/StatusMessage/StatusMessage";
import { RouteMetadata } from "../components/RouteMetadata/RouteMetadata";

type ProjectDetailsProps = {
  id: string;
  returnSearch: string;
};

function getPortfolioSearch(state: unknown): string {
  if (
    typeof state === "object" &&
    state !== null &&
    "portfolioSearch" in state &&
    typeof state.portfolioSearch === "string" &&
    (state.portfolioSearch === "" || state.portfolioSearch.startsWith("?"))
  ) {
    return state.portfolioSearch;
  }

  return "";
}

function ProjectDetails({ id, returnSearch }: ProjectDetailsProps) {
  const { state, retry } = useProject(id);
  const metadata =
    state.status === "success"
      ? {
          title: `${state.project.title} | Akanksha Gupta`,
          description: state.project.description,
          type: "article" as const,
        }
      : state.status === "error"
        ? {
            title:
              state.statusCode === 404
                ? "Project Not Found | Akanksha Gupta"
                : state.statusCode === 400
                  ? "Invalid Project ID | Akanksha Gupta"
                  : "Unable to Load Project | Akanksha Gupta",
            description: state.message,
            robots: "noindex, nofollow",
          }
        : {
            title: "Project Details | Akanksha Gupta",
            description:
              "Explore featured frontend engineering projects by Akanksha Gupta.",
          };

  return (
    <>
      <RouteMetadata {...metadata} />
      <Link
        to={{
          pathname: "/",
          search: returnSearch,
        }}
        className="back-link"
      >
        ← Back to portfolio
      </Link>

      {state.status === "loading" && (
        <section>
          <h1>Project Details</h1>

          <StatusMessage
            status="loading"
            message="Loading project..."
            description="Retrieving project details."
          />
        </section>
      )}

      {state.status === "error" && (
        <section>
          <h1>Unable to load project</h1>

          <StatusMessage
            status="error"
            message={state.message}
            onRetry={state.canRetry ? retry : undefined}
          />
        </section>
      )}

      {state.status === "success" && (
        <article aria-labelledby="project-heading">
          <p className="project-page-label">FEATURED PROJECT</p>

          <h1 id="project-heading">{state.project.title}</h1>

          <p className="project-description">{state.project.description}</p>

          <ProjectMetrics
            metrics={state.project.metrics}
            className="work-metrics project-page-metrics"
          />

          {(state.project.repositoryUrl || state.project.liveUrl) && (
            <p className="project-page-external-links">
              {state.project.repositoryUrl && (
                <a
                  href={state.project.repositoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="work-external-link"
                >
                  Source code on GitHub ↗
                </a>
              )}
              {state.project.liveUrl && (
                <a
                  href={state.project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="work-external-link"
                >
                  Live site ↗
                </a>
              )}
            </p>
          )}

          {(state.project.problem || state.project.role) && (
            <div className="project-page-story">
              {state.project.problem && (
                <section className="project-page-section">
                  <h2>Problem</h2>
                  <p>{state.project.problem}</p>
                </section>
              )}
              {state.project.role && (
                <section className="project-page-section">
                  <h2>My role</h2>
                  <p>{state.project.role}</p>
                </section>
              )}
            </div>
          )}

          <section className="project-page-section">
            <h2>Technologies</h2>

            <ul className="project-page-technologies">
              {state.project.technologies.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          </section>

          <section className="project-page-section">
            <h2>Key Contributions</h2>

            <ul className="project-page-highlights">
              {state.project.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          </section>
        </article>
      )}
    </>
  );
}

export function ProjectDetailsContent() {
  const { id } = useParams<"id">();

  const location = useLocation();

  const returnSearch = getPortfolioSearch(location.state);

  if (!id) {
    return (
      <>
        <RouteMetadata
          title="Invalid Project | Akanksha Gupta"
          description="The requested project ID is invalid."
          robots="noindex, nofollow"
        />
        <h1>Invalid project ID</h1>

        <Link
          to={{
            pathname: "/",
            search: returnSearch,
          }}
          className="back-link"
        >
          ← Back to portfolio
        </Link>
      </>
    );
  }

  return <ProjectDetails key={id} id={id} returnSearch={returnSearch} />;
}
