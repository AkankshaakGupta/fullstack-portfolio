import "./Skills.css";
import { memo } from "react";

export type SkillGroup = {
  id: string;
  title: string;
  skills: string[];
};

type SkillsProps = {
  groups: SkillGroup[];
};

function SkillsComponent({ groups }: SkillsProps) {
  return (
    <section
      id="skills"
      className="skills-section"
      aria-labelledby="skills-heading"
      tabIndex={-1}
    >
      <p className="skills-label">Technical expertise</p>

      <h2 id="skills-heading">Skills & technologies</h2>

      <p className="skills-description">
        Technologies, engineering practices and ways of working from
        professional work and personal projects.
      </p>

      <div className="skills-grid">
        {groups.map((group) => (
          <article key={group.id} className="skill-group">
            <h3>{group.title}</h3>

            <ul className="skill-list">
              {group.skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

export const Skills = memo(SkillsComponent);
