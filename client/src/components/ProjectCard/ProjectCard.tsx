import type { Project } from "@portfolio/contracts";
import { memo, useState, useId } from "react";
import { Link, useLocation } from "react-router";
import { ProjectMetrics } from "./ProjectMetrics";

type ProjectCardProps = {
  project: Project;
};

// function ProjectCard({ project }: ProjectCardProps) {
function ProjectCardComponent({ project }: ProjectCardProps) {
  const [showDetails, setShowDetails] = useState(false);

  const detailsId = useId();
  const titleId = useId();
  const contributionsId = useId();

  const location = useLocation();

  function toggleDetails() {
    setShowDetails((previous) => !previous);
  }

  return (
    <article className="work-card" aria-labelledby={titleId}>
      <h3 id={titleId}>{project.title}</h3>

      <p>{project.description}</p>

      <ProjectMetrics metrics={project.metrics} className="work-metrics" />

      <ul className="work-technologies" aria-label="Project technologies">
        {project.technologies.map((technology) => (
          <li key={technology}>{technology}</li>
        ))}
      </ul>

      <div className="work-card-actions">
        <button
          type="button"
          className="work-details-toggle"
          onClick={toggleDetails}
          aria-expanded={showDetails}
          aria-controls={detailsId}
        >
          {showDetails ? "Hide Details" : "View Details"}
        </button>

        <Link
          to={`/projects/${project.id}`}
          state={{
            portfolioSearch: location.search,
          }}
          className="project-page-link"
          aria-label={`Open Project: ${project.title}`}
        >
          Open Project →
        </Link>

        {project.repositoryUrl && (
          <a
            href={project.repositoryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="work-external-link"
            aria-label={`Source code for ${project.title} on GitHub (opens in a new tab)`}
          >
            Source code ↗
          </a>
        )}
      </div>

      <div id={detailsId} className="work-details" hidden={!showDetails}>
        {(project.problem || project.role) && (
          <dl className="work-story">
            {project.problem && (
              <div>
                <dt>Problem</dt>
                <dd>{project.problem}</dd>
              </div>
            )}
            {project.role && (
              <div>
                <dt>My role</dt>
                <dd>{project.role}</dd>
              </div>
            )}
          </dl>
        )}

        <h4 id={contributionsId}>Key Contributions</h4>

        <ul aria-labelledby={contributionsId}>
          {project.highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export const ProjectCard = memo(ProjectCardComponent);
