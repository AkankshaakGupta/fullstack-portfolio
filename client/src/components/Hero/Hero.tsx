
import styles from './Hero.module.css'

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
    <section id = "home" className={styles.hero} aria-labelledby="hero-title">
      <p className={styles.greeting}>{greeting}</p>

      <h1 id="hero-title">{name}</h1>

      <h2>{role}</h2>

      <p className={styles.description}>
        {description}
      </p>

      <div className={styles.skills}>
        {technologies.map((technology) => (
          <span key={technology}>
            {technology}
          </span>
        ))}
      </div>

<a href="#work" className={styles.cta}>
  View My Work
</a>

    </section>
  );
}
