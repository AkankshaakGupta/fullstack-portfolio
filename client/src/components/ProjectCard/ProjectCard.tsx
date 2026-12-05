import type { WorkItem } from "../../types/project";
import { Link, useLocation } from "react-router";
import { useState } from "react";
import { memo } from "react";

type ProjectCardProps = {
  project: WorkItem;
};

// function ProjectCard({ project }: ProjectCardProps) {
function ProjectCardComponent({ project }: ProjectCardProps) {
  const [showDetails, setShowDetails] = useState(false);

  const location = useLocation();

  function toggleDetails() {
    setShowDetails((previous) => !previous);
  }

  return (
    <article className="work-card">
      <h3>{project.title}</h3>

      <p>{project.description}</p>

      <div className="work-technologies">
        {project.technologies.map((technology) => (
          <span key={technology}>{technology}</span>
        ))}
      </div>

      <div className="work-card-actions">
        <button
          type="button"
          className="work-details-toggle"
          onClick={toggleDetails}
          aria-expanded={showDetails}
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
      </div>

      {showDetails && (
        <div className="work-details">
          <h4>Key Contributions</h4>

          <ul>
            {project.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

export const ProjectCard = memo(ProjectCardComponent);

// export default memo(ProjectCard);
