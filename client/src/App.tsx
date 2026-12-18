import { PORTFOLIO_PROJECTS } from "@portfolio/contracts";
import { Header } from "./components/Header/Header";
import { Hero } from "./components/Hero/Hero";
import { AtAGlance } from "./components/AtAGlance/AtAGlance";
import { Experience, type Job, type Strength } from "./components/Experience/Experience";
import { BuildProof } from "./components/BuildProof/BuildProof";
import { Footer } from "./components/Footer/Footer";
import { FeaturedWork } from "./components/FeaturedWork/FeaturedWork";
import { Skills, type SkillGroup } from "./components/Skills/Skills";
import { Contact } from "./components/Contact/Contact";
import { RouteMetadata } from "./components/RouteMetadata/RouteMetadata";
import "./App.css";

const GITHUB_URL = "https://github.com/AkankshaakGupta";
const LINKEDIN_URL =
  "https://www.linkedin.com/in/akanksha-gupta-frontend-engineer/";
const REPOSITORY_URL =
  "https://github.com/AkankshaakGupta/akanksha-gupta-portfolio";

// Set to "/resume.pdf" once the PDF is in client/public.
const RESUME_URL: string | undefined = undefined;

// Add roles here; the Experience section stays hidden while this is empty.
const jobs: Job[] = [];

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

const engineeringPractices = [
  "Shared TypeScript API contracts",
  "Lint, type checks and tests on every push",
  "Performance budgets enforced in CI",
  "Accessible: keyboard, contrast, reduced motion",
];

const portfolioMetrics =
  PORTFOLIO_PROJECTS.find((project) => project.repositoryUrl)?.metrics ?? [];

const glanceMetrics = [
  { value: "3.5+", label: "years in fintech frontend" },
  ...portfolioMetrics,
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
            headline="I ship reliable fintech UIs in React, Angular and TypeScript."
            summary="3.5+ years building payment workflows, transaction management and reusable UI, with tests, accessibility and performance built in."
            lookingFor="Frontend engineering roles in fintech and enterprise products"
            resumeUrl={RESUME_URL}
            githubUrl={GITHUB_URL}
            linkedinUrl={LINKEDIN_URL}
          />

          <AtAGlance metrics={glanceMetrics} />

          <FeaturedWork />

          <BuildProof
            summary="A React and Express app with MongoDB and shared TypeScript contracts, tested in CI, with projects that render instantly even while the free-tier API wakes up."
            practices={engineeringPractices}
            repositoryUrl={REPOSITORY_URL}
          />

          <Experience jobs={jobs} strengths={strengths} />

          <Skills groups={skillGroups} />

          <Contact
            heading="Hiring a frontend engineer?"
            description="I usually reply within a day. Connect on LinkedIn, or send a message with the form below."
            linkedinUrl={LINKEDIN_URL}
            githubUrl={GITHUB_URL}
            resumeUrl={RESUME_URL}
          />
        </main>

        <Footer name="Akanksha Gupta" role="Frontend Engineer · Angular, React, TypeScript" />
      </div>
    </>
  );
}

export default App;
