
import './About.css';

export type Strength = {
  id: string;
  title: string;
  description: string;
};

type AboutProps = {
  summary: string;
  strengths: Strength[];
};

export function About({
  summary,
  strengths,
}: AboutProps) {
  return (
    <section
      id="about"
      className="about-section"
      aria-labelledby="about-heading"
      tabIndex={-1}
    >
      <p className="about-label">ABOUT ME</p>

      <h2 id="about-heading">
        Building reliable frontend experiences
      </h2>

      <p className="about-summary">
        {summary}
      </p>

      <h3>What I bring to the team</h3>

      <div className="strength-grid">
        {strengths.map((strength) => (
          <article
            key={strength.id}
            className="strength-card"
          >
            <h4>{strength.title}</h4>

            <p>{strength.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
