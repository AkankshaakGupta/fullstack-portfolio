import { Link, useParams, useLocation } from "react-router";

import { useProject } from "../hooks/useProject";

import "./ProjectDetailsPage.css";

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

  return (
    <main className="project-details-page">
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

          <p role="status">Loading project...</p>
        </section>
      )}

      {state.status === "error" && (
        <section className="project-page-error">
          <h1>Unable to load project</h1>

          <p role="alert">{state.message}</p>

          {state.canRetry && (
            <button
              type="button"
              className="project-page-retry"
              onClick={retry}
            >
              Try Again
            </button>
          )}
        </section>
      )}

      {state.status === "success" && (
        <article aria-labelledby="project-heading">
          <p className="project-page-label">FEATURED PROJECT</p>

          <h1 id="project-heading">{state.project.title}</h1>

          <p className="project-description">{state.project.description}</p>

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
    </main>
  );
}

export function ProjectDetailsPage() {
  const { id } = useParams<"id">();

  const location = useLocation();

  const returnSearch = getPortfolioSearch(location.state);

  if (!id) {
    return (
      <main className="project-details-page">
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
      </main>
    );
  }

  return <ProjectDetails key={id} id={id} returnSearch={returnSearch} />;
}
