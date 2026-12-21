import type { Project } from "@portfolio/contracts";
import { memo, useId } from "react";
import { Link, useLocation } from "react-router";

// Cards show the first few technologies; the project page lists them all.
const CARD_TECHNOLOGY_LIMIT = 6;

type ProjectCardProps = {
  project: Project;
};

function ProjectCardComponent({ project }: ProjectCardProps) {
  const titleId = useId();

  const location = useLocation();

  // A "+1 more" chip takes the same room as the chip it hides.
  const shownTechnologies =
    project.technologies.length > CARD_TECHNOLOGY_LIMIT + 1
      ? project.technologies.slice(0, CARD_TECHNOLOGY_LIMIT)
      : project.technologies;

  const hiddenTechnologyCount =
    project.technologies.length - shownTechnologies.length;

  return (
    <article className="work-card" aria-labelledby={titleId}>
      {project.context && <p className="work-context">{project.context}</p>}

      <h3 id={titleId}>{project.title}</h3>

      <p>{project.description}</p>

      <ul className="work-technologies" aria-label="Project technologies">
        {shownTechnologies.map((technology) => (
          <li key={technology}>{technology}</li>
        ))}
        {hiddenTechnologyCount > 0 && (
          <li className="work-technologies-more">
            +{hiddenTechnologyCount} more
          </li>
        )}
      </ul>

      <div className="work-card-actions">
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
    </article>
  );
}

export const ProjectCard = memo(ProjectCardComponent);
