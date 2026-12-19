import "./BuildProof.css";

type BuildProofProps = {
  summary: string;
  practices: readonly string[];
  repositoryUrl: string;
};

export function BuildProof({
  summary,
  practices,
  repositoryUrl,
}: BuildProofProps) {
  return (
    <section
      id="proof"
      className="build-proof"
      aria-labelledby="proof-heading"
      tabIndex={-1}
    >
      <div className="build-proof-text">
        <h2 id="proof-heading">How I build: this site is the proof</h2>
        <p>{summary}</p>
        <a href={repositoryUrl} target="_blank" rel="noopener noreferrer">
          Read the code on GitHub <span aria-hidden="true">↗</span>{" "}
          <span className="visually-hidden">(opens in a new tab)</span>
        </a>
      </div>

      <ul className="build-proof-practices" aria-label="Engineering practices">
        {practices.map((practice) => (
          <li key={practice}>{practice}</li>
        ))}
      </ul>
    </section>
  );
}
