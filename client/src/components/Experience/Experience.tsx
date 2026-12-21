import { Link } from "react-router";
import "./Experience.css";

export type Job = {
  id: string;
  dates: string;
  role: string;
  company: string;
  impact: string;
  highlights?: readonly JobHighlight[];
  stack?: string;
};

export type JobHighlight = {
  text: string;
  projectId?: number;
};

export type Strength = {
  id: string;
  title: string;
  description: string;
};

type ExperienceProps = {
  jobs: readonly Job[];
  strengths?: readonly Strength[];
  recognition?: readonly string[];
};

export function Experience({
  jobs,
  strengths = [],
  recognition = [],
}: ExperienceProps) {
  if (jobs.length === 0 && strengths.length === 0) {
    return null;
  }

  const hasJobs = jobs.length > 0;

  return (
    <section
      id="experience"
      className="experience-section"
      aria-labelledby="experience-heading"
      tabIndex={-1}
    >
      <h2 id="experience-heading">{hasJobs ? "Experience" : "What I bring"}</h2>

      <div className="experience-layout">
        <div className="experience-main">
          {hasJobs && (
            <ol className="experience-list">
              {jobs.map((job) => (
                <li key={job.id} className="experience-item">
                  <p className="experience-dates">{job.dates}</p>
                  <h3>
                    {job.role} · {job.company}
                  </h3>
                  <p>{job.impact}</p>
                  {job.highlights && job.highlights.length > 0 && (
                    <ul className="experience-highlights">
                      {job.highlights.map((highlight) => (
                        <li key={highlight.text}>
                          {highlight.text}
                          {highlight.projectId !== undefined && (
                            <>
                              {" "}
                              <Link to={`/projects/${highlight.projectId}`}>
                                Case study
                                <span className="visually-hidden">
                                  : {highlight.text}
                                </span>
                              </Link>
                            </>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                  {job.stack && <p className="experience-stack">{job.stack}</p>}
                </li>
              ))}
            </ol>
          )}

          {recognition.length > 0 && (
            <div className="experience-recognition">
              <h3>Recognition</h3>
              <ul>
                {recognition.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {strengths.length > 0 && (
          <ul className="strength-grid" aria-label="Strengths">
            {strengths.map((strength) => (
              <li key={strength.id} className="strength-card">
                <h3>{strength.title}</h3>
                <p>{strength.description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
