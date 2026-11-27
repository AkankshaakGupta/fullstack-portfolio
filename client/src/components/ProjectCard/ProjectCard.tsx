
import { useState } from 'react';

export type WorkItem = {
  id: number;
  title: string;
  description: string;
  technologies: string[];
  highlights: string[];
};

type ProjectCardProps = {
  project: WorkItem;
};

export function ProjectCard({
  project,
}: ProjectCardProps) {
  const [showDetails, setShowDetails] = useState(false);

  function toggleDetails() {
    setShowDetails((previous) => !previous);
  }

  return (
    <article className="work-card">
      <h3>{project.title}</h3>

      <p>{project.description}</p>

      <div className="work-technologies">
        {project.technologies.map((technology) => (
          <span key={technology}>
            {technology}
          </span>
        ))}
      </div>

      <button
        type="button"
        className="work-details-toggle"
        onClick={toggleDetails}
        aria-expanded={showDetails}
      >
        {showDetails ? 'Hide Details' : 'View Details'}
      </button>

      {showDetails && (
        <div className="work-details">
          <h4>Key Contributions</h4>

          <ul>
            {project.highlights.map((highlight) => (
              <li key={highlight}>
                {highlight}
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
