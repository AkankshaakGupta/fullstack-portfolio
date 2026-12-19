import "./Contact.css";

type ContactProps = {
  heading: string;
  description: string;
  email: string;
  linkedinUrl: string;
  githubUrl: string;
  resumeUrl?: string;
};

export function Contact({
  heading,
  description,
  email,
  linkedinUrl,
  githubUrl,
  resumeUrl,
}: ContactProps) {
  return (
    <section
      id="contact"
      className="contact-section"
      aria-labelledby="contact-heading"
      tabIndex={-1}
    >
      <div className="contact-container">
        <p className="contact-label">LET'S CONNECT</p>

        <h2 id="contact-heading">{heading}</h2>

        <p className="contact-description">{description}</p>

        <div className="contact-links">
          <a href={`mailto:${email}`} className="contact-button">
            Email me
          </a>

          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-button contact-button-secondary"
          >
            Connect on LinkedIn
            <span aria-hidden="true"> ↗</span>
          </a>

          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-button contact-button-secondary"
          >
            View GitHub
            <span aria-hidden="true"> ↗</span>
          </a>

          {resumeUrl && (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-button contact-button-secondary"
            >
              Download résumé (PDF)
            </a>
          )}
        </div>

        <p className="contact-email">
          Or write to <a href={`mailto:${email}`}>{email}</a>
        </p>
      </div>
    </section>
  );
}
