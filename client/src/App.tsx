import { Header } from "./components/Header/Header";
import { Hero } from "./components/Hero/Hero";
import { AtAGlance } from "./components/AtAGlance/AtAGlance";
import { Experience, type Job } from "./components/Experience/Experience";
import { BuildProof } from "./components/BuildProof/BuildProof";
import { Footer } from "./components/Footer/Footer";
import { FeaturedWork } from "./components/FeaturedWork/FeaturedWork";
import { Skills, type SkillGroup } from "./components/Skills/Skills";
import {
  OpenSource,
  type Contribution,
} from "./components/OpenSource/OpenSource";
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

// Public résumé: trimmed copy, no phone number.
const RESUME_URL = "/Akanksha_Gupta_Resume.pdf";

const jobs: Job[] = [
  {
    id: "career-break",
    dates: "Mar 2026 – Present",
    role: "Career break",
    company: "Gurugram, India",
    impact:
      "Deepening React and Node.js skills, building and deploying this full-stack portfolio (React, Express, MongoDB) in Dec 2026, and contributing to open-source projects.",
    highlights: [
      {
        text: "Built and deployed this portfolio with 691 tests in CI.",
        projectId: 4,
      },
    ],
    stack: "React · Node.js · Express · MongoDB · Vitest · GitHub Actions",
  },
  {
    id: "verifone",
    dates: "Jun 2022 – Feb 2026",
    role: "Software Development Engineer I → II",
    company: "Verifone",
    impact:
      "Frontend engineer on Verifone Central, the Angular merchant and payments portal.",
    highlights: [
      {
        text: "Owned frontend delivery of Multiple Partial Capture, letting merchants capture one authorization in 2–99 sequential steps.",
        projectId: 1,
      },
      {
        text: "Built user-level transaction retrieval that avoids broad requests for accounts with more than 10,000 entities.",
        projectId: 2,
      },
      {
        text: "Extended the internal Configuration Manager and built runtime S3 configuration loading for the portal (staged for release).",
        projectId: 3,
      },
      {
        text: "Delivered the US English version, a new language and theming fixes across 3–4 white-labeled brands.",
        projectId: 5,
      },
      {
        text: "Raised one module's UI automation coverage from 0% to ~90%.",
        projectId: 6,
      },
      {
        text: "Helped cut the portal's open bug count from about 500 to 10 in a team hackathon.",
        projectId: 7,
      },
      {
        text: "Coordinated sprint planning and code reviews during the technical lead's extended leave as the team grew from 5 to 10–12 engineers, and shipped Angular i18n and Jenkins releases.",
      },
    ],
    stack:
      "Angular · TypeScript · RxJS · Jest · Selenium · Node.js · AWS S3 · Jenkins",
  },
];

const recognition = [
  "Rated Outstanding Contributor (5/5) for FY2024 and Highly Effective Contributor (4/5) for FY2023 at Verifone.",
  "Leadership kudos (Aug 2025) for keeping critical projects on schedule during the technical lead's absence.",
];

const contributions: Contribution[] = [
  {
    id: "unslop-anything",
    project: "unslop-anything",
    summary:
      "Fixed a static-analysis rule so it catches greetings built by string concatenation across TypeScript, Kotlin, Dart and Swift, with a regression test.",
    stack: "TypeScript",
    pullRequests: [
      {
        number: 1184,
        url: "https://github.com/erkamyaman/unslop-anything/pull/1184",
      },
    ],
  },
  {
    id: "panic-support-website",
    project: "panic-support-website",
    summary:
      "Built a 30-day mood and episode trend chart in React (inline SVG, filters, hover details, screen-reader summary) with 20 Vitest tests, and set up the project's test environment.",
    stack: "React · Vitest",
    pullRequests: [
      {
        number: 137,
        url: "https://github.com/hasan2733/panic-support-website/pull/137",
      },
      {
        number: 116,
        url: "https://github.com/hasan2733/panic-support-website/pull/116",
      },
    ],
  },
  {
    id: "podium",
    project: "Podium",
    summary:
      "Added accessible labels to the gallery filter controls of an open-source hackathon platform.",
    stack: "Next.js · React",
    pullRequests: [
      {
        number: 19,
        url: "https://github.com/ScalerOpenSourceLabsOrg/podium/pull/19",
      },
    ],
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
    title: "Core frontend",
    skills: [
      "Angular",
      "TypeScript",
      "JavaScript",
      "RxJS",
      "Angular Material",
      "HTML5",
      "CSS3",
      "SCSS",
    ],
  },
  {
    id: "react-ui",
    title: "React & UI development",
    skills: [
      "React",
      "React Router",
      "Vite",
      "Component Design",
      "Responsive Design",
      "CSS Modules",
      "SCSS Modules",
    ],
  },
  {
    id: "backend-cloud",
    title: "Backend & cloud",
    skills: [
      "Node.js",
      "Express",
      "MongoDB",
      "REST APIs",
      "AWS S3",
      "Jenkins CI/CD",
      "GitHub Actions",
    ],
  },
  {
    id: "testing",
    title: "Testing & quality",
    skills: [
      "Jest",
      "Spectator",
      "Vitest",
      "React Testing Library",
      "Supertest",
      "Selenium (Java)",
      "Maven",
      "Postman",
      "Accessibility (ARIA)",
    ],
  },
  {
    id: "engineering",
    title: "Engineering practices",
    skills: [
      "Git",
      "Feature Flags",
      "RBAC",
      "Angular i18n",
      "Crowdin",
      "Code Reviews",
    ],
  },
];

const engineeringPractices = [
  "Shared TypeScript API contracts",
  "Lint, type checks and tests on every push",
  "Performance budgets enforced in CI",
  "Accessible: keyboard, contrast, reduced motion",
];

const glanceMetrics = [
  { value: "3.5+", label: "years in fintech frontend" },
  { value: "5/5", label: "Outstanding Contributor rating, FY2024" },
  { value: ">95%", label: "on-time delivery goal met, FY2023" },
  { value: "691", label: "automated tests in this portfolio" },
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
            summary="3.5+ years building payment workflows, transaction management and shared UI components, with tests, accessibility and performance built in."
            lookingFor="Frontend engineering roles · Gurugram, Delhi NCR or remote · open to relocation · available immediately"
            photoUrl="/images/headshot.webp"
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

          <Experience jobs={jobs} recognition={recognition} />

          <OpenSource contributions={contributions} />

          <Skills groups={skillGroups} />

          <Certifications certifications={certifications} />

          <Contact
            heading="Hiring a frontend engineer?"
            description="I usually reply within a day. Email me or connect on LinkedIn."
            email={CONTACT_EMAIL}
            linkedinUrl={LINKEDIN_URL}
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
