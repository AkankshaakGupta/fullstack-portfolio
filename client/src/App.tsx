import { Hero } from "./components/Hero/Hero";
import { Header } from "./components/Header/Header";
import { Footer } from "./components/Footer/Footer";
import { FeaturedWork } from "./components/FeaturedWork/FeaturedWork";
import { About, type Strength } from "./components/About/About";
import { Skills, type SkillGroup } from "./components/Skills/Skills";
import { Contact } from "./components/Contact/Contact";
import { RouteMetadata } from "./components/RouteMetadata/RouteMetadata";
import "./App.css";

const technologies = [
  "Angular",
  "React",
  "TypeScript",
  "JavaScript",
  "RxJS",
  "HTML/CSS",
];

const skillGroups: SkillGroup[] = [
  {
    id: "core-frontend",
    title: "Core Frontend",
    skills: ["Angular", "TypeScript", "JavaScript", "RxJS", "HTML5", "CSS3"],
  },
  {
    id: "react-ui",
    title: "React & UI Development",
    skills: ["React", "Component Design", "Responsive Design", "CSS Modules"],
  },
  {
    id: "engineering",
    title: "Engineering & Integration",
    skills: ["REST APIs", "Git", "Unit Testing", "Feature Flags"],
  },
];

const aboutSummary =
  "I'm a frontend engineer with 3.5+ years of experience " +
  "developing enterprise applications in the fintech domain. " +
  "My work includes payment workflows, transaction management, " +
  "API integration, and reusable UI components.";

const strengths: Strength[] = [
  {
    id: "ownership",
    title: "Feature Ownership",
    description: "Frontend development from requirements through testing.",
  },
  {
    id: "enterprise-ui",
    title: "Enterprise UI",
    description: "Reusable components and complex transaction workflows.",
  },
  {
    id: "performance",
    title: "Performance",
    description: "Transaction search, filtering, and pagination improvements.",
  },
  {
    id: "collaboration",
    title: "Collaboration",
    description: "Backend coordination, code reviews, and sprint delivery.",
  },
];

function App() {
  return (
    <>
      <RouteMetadata
        title="Akanksha Gupta | Frontend Engineer"
        description="Akanksha Gupta is a frontend engineer with 3.5+ years of fintech experience, building scalable web applications with React, Angular, and TypeScript."
      />
      <div className="app">
        <a
          href="#main-content"
          className="skip-link"
          onClick={() =>
            document.getElementById("main-content")?.focus()
          }
        >
          Skip to main content
        </a>
        <Header />

        <main id="main-content" tabIndex={-1}>
          <Hero
            name="Akanksha Gupta"
            role="Frontend Engineer"
            greeting="Hello, I'm a Frontend Engineer"
            description="Frontend Engineer with 3.5+ years of experience building scalable web applications in the fintech domain."
            technologies={technologies}
          />

          <Skills groups={skillGroups} />

         <FeaturedWork />

          <About summary={aboutSummary} strengths={strengths} />

          <Contact
            heading="Interested in working together?"
            description="I'm open to discussing frontend engineering opportunities, technical challenges, and professional collaborations."
            linkedinUrl="https://www.linkedin.com/in/akanksha-gupta-frontend-engineer/"
            githubUrl="https://github.com/AkankshaakGupta"
          />
        </main>

        <Footer name="Akanksha Gupta" role="Frontend Engineer" />
      </div>
    </>
  );
}

export default App;
