
import './Contact.css';

type ContactProps = {
  heading: string;
  description: string;
  linkedinUrl: string;
};

export function Contact({
  heading,
  description,
  linkedinUrl,
}: ContactProps) {
  return (
    <section
      id="contact"
      className="contact-section"
      aria-labelledby="contact-heading"
    >
      <div className="contact-container">
        <p className="contact-label">
          LET'S CONNECT
        </p>

        <h2 id="contact-heading">
          {heading}
        </h2>

        <p className="contact-description">
          {description}
        </p>

        <a
          href={linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="contact-button"
        >
          Connect on LinkedIn
          <span aria-hidden="true"> ↗</span>
        </a>
      </div>
    </section>
  );
}
