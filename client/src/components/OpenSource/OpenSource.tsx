import "./OpenSource.css";
import { memo } from "react";

export type Contribution = {
  id: string;
  project: string;
  summary: string;
  stack: string;
  pullRequests: readonly { number: number; url: string }[];
};

type OpenSourceProps = {
  contributions: readonly Contribution[];
};

function OpenSourceComponent({ contributions }: OpenSourceProps) {
  if (contributions.length === 0) {
    return null;
  }

  return (
    <section
      id="open-source"
      className="open-source-section"
      aria-labelledby="open-source-heading"
      tabIndex={-1}
    >
      <p className="open-source-label">MERGED CONTRIBUTIONS</p>

      <h2 id="open-source-heading">Open Source</h2>

      <ul className="open-source-list">
        {contributions.map((contribution) => (
          <li key={contribution.id} className="open-source-card">
            <h3>{contribution.project}</h3>

            <p>{contribution.summary}</p>

            <p className="open-source-stack">{contribution.stack}</p>

            <p className="open-source-links">
              {contribution.pullRequests.map((pullRequest) => (
                <a
                  key={pullRequest.number}
                  href={pullRequest.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Pull request #${pullRequest.number} on ${contribution.project} (opens in a new tab)`}
                >
                  PR #{pullRequest.number}
                  <span aria-hidden="true"> ↗</span>
                </a>
              ))}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export const OpenSource = memo(OpenSourceComponent);
