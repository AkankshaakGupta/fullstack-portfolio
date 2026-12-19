import "./Certifications.css";
import { memo } from "react";

export type Certification = {
  id: string;
  title: string;
  issuer: string;
  issued: string;
  url: string;
  linkLabel: string;
};

type CertificationsProps = {
  certifications: Certification[];
};

function CertificationsComponent({ certifications }: CertificationsProps) {
  return (
    <section
      id="certifications"
      className="certifications-section"
      aria-labelledby="certifications-heading"
      tabIndex={-1}
    >
      <p className="certifications-label">Continuous learning</p>

      <h2 id="certifications-heading">Certifications</h2>

      <ul className="certifications-list">
        {certifications.map((certification) => (
          <li key={certification.id} className="certification-card">
            <h3>{certification.title}</h3>

            <p className="certification-meta">
              {certification.issuer} · {certification.issued}
            </p>

            <a
              href={certification.url}
              target="_blank"
              rel="noopener noreferrer"
              className="certification-link"
              aria-label={`${certification.linkLabel}: ${certification.title} (opens in a new tab)`}
            >
              {certification.linkLabel}
              <span aria-hidden="true"> ↗</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export const Certifications = memo(CertificationsComponent);
