import { Link, useParams, useLocation } from "react-router";

import { useProject } from "../hooks/useProject";
import { ProjectMetrics } from "../components/ProjectCard/ProjectMetrics";
import { StatusMessage } from "../components/ui/StatusMessage/StatusMessage";
import { RouteMetadata } from "../components/RouteMetadata/RouteMetadata";
import { bundledProjects } from "../data/bundledProjects";
import { CONTACT_EMAIL, RESUME_URL, SITE_NAME } from "../data/site";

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

// Previous and next projects, in the homepage's card order.
function getAdjacentProjects(projectId: number) {
  const ordered = [...bundledProjects].sort((a, b) => a.id - b.id);
  const index = ordered.findIndex((project) => project.id === projectId);

  return index === -1
    ? { previous: undefined, next: undefined }
    : { previous: ordered[index - 1], next: ordered[index + 1] };
}

type ListSectionProps = {
  title: string;
  items?: readonly string[];
};

// An optional bulleted section, omitted when there is nothing to list.
function ListSection({ title, items }: ListSectionProps) {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <section className="project-page-section">
      <h2>{title}</h2>

      <ul className="project-page-highlights">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

type ProjectPagerProps = {
  projectId: number;
  returnSearch: string;
};

function ProjectPager({ projectId, returnSearch }: ProjectPagerProps) {
  const { previous, next } = getAdjacentProjects(projectId);

  if (!previous && !next) {
    return null;
  }

  return (
    <nav className="project-page-pager" aria-label="More projects">
      {previous && (
        <Link
          to={`/projects/${previous.id}`}
          state={{ portfolioSearch: returnSearch }}
          className="project-pager-link"
          aria-label={`Previous project: ${previous.title}`}
        >
          <span className="project-pager-direction">← Previous</span>
          <span className="project-pager-title">{previous.title}</span>
        </Link>
      )}
      {next && (
        <Link
          to={`/projects/${next.id}`}
          state={{ portfolioSearch: returnSearch }}
          className="project-pager-link project-pager-next"
          aria-label={`Next project: ${next.title}`}
        >
          <span className="project-pager-direction">Next →</span>
          <span className="project-pager-title">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}

// Gives a reader who finished the case study a direct way to get in touch.
function ProjectContactStrip() {
  return (
    <aside
      className="project-contact"
      aria-labelledby="project-contact-heading"
    >
      <h2 id="project-contact-heading">Hiring a frontend engineer?</h2>
      <p>I'm available immediately, in Gurugram, Delhi NCR or remote.</p>
      <div className="project-contact-actions">
        <a href={`mailto:${CONTACT_EMAIL}`} className="project-contact-primary">
          Email me
        </a>
        <a
          href={RESUME_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="work-external-link"
        >
          Download résumé (PDF){" "}
          <span className="visually-hidden">(opens in a new tab)</span>
        </a>
      </div>
    </aside>
  );
}

function ProjectDetails({ id, returnSearch }: ProjectDetailsProps) {
  const { state, retry } = useProject(id);
  const metadata =
    state.status === "success"
      ? {
          title: `${state.project.title} | ${SITE_NAME}`,
          description: state.project.description,
          type: "article" as const,
        }
      : state.status === "error"
        ? {
            title:
              state.statusCode === 404
                ? `Project not found | ${SITE_NAME}`
                : state.statusCode === 400
                  ? `Invalid project ID | ${SITE_NAME}`
                  : `Unable to load project | ${SITE_NAME}`,
            description: state.message,
            robots: "noindex, nofollow",
          }
        : {
            title: `Project details | ${SITE_NAME}`,
            description: `Explore featured frontend engineering projects by ${SITE_NAME}.`,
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
          <h1>Project details</h1>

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
          <p className="project-page-label">
            {state.project.facts
              ? "Case study"
              : (state.project.context ?? "Featured project")}
          </p>

          <h1 id="project-heading">{state.project.title}</h1>

          <p className="project-description">{state.project.description}</p>

          {state.project.facts && (
            <dl className="project-page-facts">
              <div>
                <dt>Company</dt>
                <dd>{state.project.facts.company}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{state.project.facts.role}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{state.project.facts.status}</dd>
              </div>
              <div>
                <dt>Stack</dt>
                <dd>{state.project.technologies.slice(0, 3).join(", ")}</dd>
              </div>
            </dl>
          )}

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
                  Source code on GitHub <span aria-hidden="true">↗</span>{" "}
                  <span className="visually-hidden">(opens in a new tab)</span>
                </a>
              )}
              {state.project.liveUrl && (
                <a
                  href={state.project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="work-external-link"
                >
                  Live site <span aria-hidden="true">↗</span>{" "}
                  <span className="visually-hidden">(opens in a new tab)</span>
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

          {state.project.aiUsage && (
            <section className="project-page-section">
              <h2>How I used AI</h2>
              <p>{state.project.aiUsage}</p>
            </section>
          )}

          {state.project.diagram && (
            <section className="project-page-section">
              <h2>How it works</h2>

              <figure className="project-page-diagram">
                <a
                  href={state.project.diagram.src}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src={state.project.diagram.src}
                    alt={state.project.diagram.alt}
                    width={1600}
                    height={534}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="visually-hidden">
                    (opens full size in a new tab)
                  </span>
                </a>
                {state.project.diagram.caption && (
                  <figcaption>{state.project.diagram.caption}</figcaption>
                )}
              </figure>
            </section>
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
            <h2>Key contributions</h2>

            <ul className="project-page-highlights">
              {state.project.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          </section>

          <ListSection title="Impact" items={state.project.impact} />
          <ListSection title="Key decisions" items={state.project.decisions} />
          <ListSection title="How I tested it" items={state.project.testing} />
          <ListSection
            title="What I'd do next"
            items={state.project.nextSteps}
          />

          <ProjectContactStrip />

          <ProjectPager
            projectId={state.project.id}
            returnSearch={returnSearch}
          />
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
          title={`Invalid project | ${SITE_NAME}`}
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
