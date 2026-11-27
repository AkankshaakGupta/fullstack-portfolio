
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
    <section id = "home" className="hero" aria-labelledby="hero-title">
      <p className="hero-greeting">{greeting}</p>

      <h1 id="hero-title">{name}</h1>

      <h2>{role}</h2>

      <p className="hero-description">
        {description}
      </p>

      <div className="hero-skills">
        {technologies.map((technology) => (
          <span key={technology}>
            {technology}
          </span>
        ))}
      </div>

<a href="#work" className="hero-cta">
  View My Work
</a>

    </section>
  );
}
