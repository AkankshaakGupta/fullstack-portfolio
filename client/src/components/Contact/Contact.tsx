import "./Contact.css";
import { ContactForm } from "./ContactForm";

type ContactProps = {
  heading: string;
  description: string;
  linkedinUrl: string;
  githubUrl: string;
  resumeUrl?: string;
};

export function Contact({
  heading,
  description,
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
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-button"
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
      </div>
      <ContactForm />
    </section>
  );
}
