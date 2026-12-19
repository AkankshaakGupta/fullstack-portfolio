import type { Project } from "@portfolio/contracts";
import { memo, useId } from "react";
import { Link, useLocation } from "react-router";

type ProjectCardProps = {
  project: Project;
};

function ProjectCardComponent({ project }: ProjectCardProps) {
  const titleId = useId();

  const location = useLocation();

  return (
    <article className="work-card" aria-labelledby={titleId}>
      {project.context && (
        <p className="work-context">{project.context}</p>
      )}

      <h3 id={titleId}>{project.title}</h3>

      <p>{project.description}</p>

      <ul className="work-technologies" aria-label="Project technologies">
        {project.technologies.map((technology) => (
          <li key={technology}>{technology}</li>
        ))}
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
