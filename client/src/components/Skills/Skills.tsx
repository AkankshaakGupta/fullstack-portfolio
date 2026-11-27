
import './Skills.css';

export type SkillGroup = {
  id: string;
  title: string;
  skills: string[];
};

type SkillsProps = {
  groups: SkillGroup[];
};

export function Skills({ groups }: SkillsProps) {
  return (
    <section
      id="skills"
      className="skills-section"
      aria-labelledby="skills-heading"
    >
      <p className="skills-label">
        TECHNICAL EXPERTISE
      </p>

      <h2 id="skills-heading">
        Skills & Technologies
      </h2>

      <p className="skills-description">
        Technologies and engineering practices
        I've used across professional work
        and personal projects.
      </p>

      <div className="skills-grid">
        {groups.map((group) => (
          <article
            key={group.id}
            className="skill-group"
          >
            <h3>{group.title}</h3>

            <ul className="skill-list">
              {group.skills.map((skill) => (
                <li key={skill}>
                  {skill}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
