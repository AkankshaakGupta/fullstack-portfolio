import styles from "./Hero.module.css";

type HeroProps = {
  name: string;
  role: string;
  greeting: string;
  description: string;
  technologies: string[];
};

export function Hero({
  name,
  role,
  greeting,
  description,
  technologies,
}: HeroProps) {
  return (
    <section
      id="home"
      className={styles.hero}
      aria-labelledby="hero-title"
      tabIndex={-1}
    >
      <p className={styles.greeting}>{greeting}</p>

      <h1 id="hero-title">{name}</h1>

      <h2>{role}</h2>

      <p className={styles.description}>{description}</p>

      <ul className={styles.skills} aria-label="Core technologies">
        {technologies.map((technology) => (
          <li key={technology}>{technology}</li>
        ))}
      </ul>

      <a href="#work" className={styles.cta}>
        View My Work
      </a>
    </section>
  );
}
