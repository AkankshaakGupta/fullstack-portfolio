import { useState } from "react";
import styles from "./Hero.module.css";

type HeroProps = {
  name: string;
  role: string;
  headline: string;
  summary: string;
  lookingFor?: string;
  photoUrl?: string;
  resumeUrl?: string;
  email?: string;
  githubUrl: string;
  linkedinUrl: string;
};

export function Hero({
  name,
  role,
  headline,
  summary,
  lookingFor,
  photoUrl,
  resumeUrl,
  email,
  githubUrl,
  linkedinUrl,
}: HeroProps) {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    if (!email) {
      return;
    }

    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  return (
    <section
      id="home"
      className={styles.hero}
      aria-labelledby="hero-title"
      tabIndex={-1}
    >
      <div className={styles.inner}>
        <div className={styles.identity}>
          {photoUrl && (
            <img
              src={photoUrl}
              alt={`Photo of ${name}`}
              className={styles.photo}
              width={88}
              height={88}
              decoding="async"
            />
          )}
          <p className={styles.greeting}>
            <span className={styles.greetingName}>{name} · </span>
            {role}
          </p>
        </div>

        <h1 id="hero-title">{headline}</h1>

        <p className={styles.description}>{summary}</p>

        {lookingFor && (
          <div className={styles.lookingFor}>
            <p className={styles.lookingForLabel}>Looking for</p>
            <p>{lookingFor}</p>
          </div>
        )}

        <div className={styles.actions}>
          <a href="#work" className={styles.cta}>
            See my work
          </a>

          {resumeUrl && (
            <a
              href={resumeUrl}
              className={styles.secondary}
              target="_blank"
              rel="noopener noreferrer"
            >
              Download résumé (PDF){" "}
              <span className="visually-hidden">(opens in a new tab)</span>
            </a>
          )}

          {email && (
            <button
              type="button"
              className={styles.secondary}
              onClick={copyEmail}
            >
              <span aria-live="polite">
                {copied ? "Email copied" : "Copy email"}
              </span>
            </button>
          )}

          <a
            href={githubUrl}
            className={styles.textLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub <span aria-hidden="true">↗</span>{" "}
            <span className="visually-hidden">(opens in a new tab)</span>
          </a>

          <a
            href={linkedinUrl}
            className={styles.textLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn <span aria-hidden="true">↗</span>{" "}
            <span className="visually-hidden">(opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
