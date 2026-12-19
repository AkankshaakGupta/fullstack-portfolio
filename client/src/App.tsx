import { PORTFOLIO_PROJECTS } from "@portfolio/contracts";
import { Header } from "./components/Header/Header";
import { Hero } from "./components/Hero/Hero";
import { AtAGlance } from "./components/AtAGlance/AtAGlance";
import {
  Experience,
  type Job,
  type Strength,
} from "./components/Experience/Experience";
import { BuildProof } from "./components/BuildProof/BuildProof";
import { Footer } from "./components/Footer/Footer";
import { FeaturedWork } from "./components/FeaturedWork/FeaturedWork";
import { Skills, type SkillGroup } from "./components/Skills/Skills";
import {
  Certifications,
  type Certification,
} from "./components/Certifications/Certifications";
import { Contact } from "./components/Contact/Contact";
import { RouteMetadata } from "./components/RouteMetadata/RouteMetadata";
import "./App.css";

const GITHUB_URL = "https://github.com/AkankshaakGupta";
const CONTACT_EMAIL = "akankshaak.gupta@gmail.com";
const LINKEDIN_URL = "https://www.linkedin.com/in/akanksha-gupta-659998244/";
const REPOSITORY_URL =
  "https://github.com/AkankshaakGupta/akanksha-gupta-portfolio";

// Set to "/resume.pdf" once the PDF is in client/public.
const RESUME_URL: string | undefined = undefined;

const jobs: Job[] = [
  {
    id: "verifone-sde2",
    dates: "Nov 2024 – Feb 2026",
    role: "Software Development Engineer II",
    company: "Verifone",
    impact:
      "Owned frontend delivery of Multiple Partial Capture for merchant-facing, white-label payment apps. Lifted one module's UI automation coverage from 0% to about 90% in a month and fixed theming across 3–4 customer brands.",
    stack: "Angular · TypeScript · RxJS · Jest · Selenium · Node.js · AWS S3",
  },
  {
    id: "verifone-sde1",
    dates: "Jun 2022 – Oct 2024",
    role: "Software Development Engineer I",
    company: "Verifone",
    impact:
      "Acted as interim technical lead, running sprints and code reviews as the team grew from 5 to 10–12 engineers. Shipped Angular i18n, production UI fixes and Jenkins releases.",
    stack: "Angular · TypeScript · Jenkins · Crowdin i18n",
  },
];

const certifications: Certification[] = [
  {
    id: "angular-complete-guide",
    title: "Angular – The Complete Guide (2023 Edition)",
    issuer: "Udemy",
    issued: "July 2023",
    url: "https://ude.my/UC-3498ad56-e927-4e99-a553-1a5ace9f827f",
    linkLabel: "Verify certificate",
  },
  {
    id: "ai-solutions-builder",
    title: "Certified AI Solutions Builder",
    issuer: "be10x",
    issued: "December 2026",
    url: "/certificates/ai-solutions-builder.pdf",
    linkLabel: "View certificate",
  },
  {
    id: "ai-content-creator",
    title: "Certified AI Content Creator",
    issuer: "be10x",
    issued: "December 2026",
    url: "/certificates/ai-content-creator.pdf",
    linkLabel: "View certificate",
  },
  {
    id: "voice-ai-ads-specialist",
    title: "Certified Voice AI & Ads Specialist",
    issuer: "be10x",
    issued: "December 2026",
    url: "/certificates/voice-ai-ads-specialist.pdf",
    linkLabel: "View certificate",
  },
  {
    id: "ai-tools-claude-workshop",
    title: "AI Tools & Claude Workshop",
    issuer: "be10x",
    issued: "November 2026",
    url: "/certificates/ai-tools-claude-workshop.pdf",
    linkLabel: "View certificate",
  },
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
  {
    id: "soft-skills",
    title: "Soft Skills",
    skills: [
      "Team Leadership",
      "Sprint Planning",
      "Code Reviews",
      "Stakeholder Collaboration",
      "Ownership",
      "Problem Solving",
    ],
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
          onClick={() => document.getElementById("main-content")?.focus()}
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
            lookingFor="Frontend engineering roles · Gurugram or Bengaluru (hybrid) · available immediately"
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

          <Certifications certifications={certifications} />

          <Contact
            heading="Hiring a frontend engineer?"
            description="I usually reply within a day. Email me or connect on LinkedIn."
            email={CONTACT_EMAIL}
            linkedinUrl={LINKEDIN_URL}
            githubUrl={GITHUB_URL}
            resumeUrl={RESUME_URL}
          />
        </main>

        <Footer
          name="Akanksha Gupta"
          role="Frontend Engineer · Angular, React, TypeScript"
        />
      </div>
    </>
  );
}

export default App;
