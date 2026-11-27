import { Hero } from "./components/Hero";
import { Header } from "./components/Header/Header";
import { Footer } from "./components/Footer/Footer";
import { FeaturedWork } from "./components/FeaturedWork/FeaturedWork";
import { About, type Strength } from "./components/About/About";
import { Skills, type SkillGroup } from "./components/Skills/Skills";
import { Contact } from "./components/Contact/Contact";
import "./App.css";

function App() {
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

  const featuredProjects = [
    {
      id: 1,
      title: "Multiple Partial Capture",
      description:
        "Built payment capture workflows with frontend validation and REST API integration while preserving existing payment flows.",
      technologies: ["Angular", "TypeScript", "REST APIs"],
      highlights: [
        "Developed a dedicated UI for multiple partial captures.",
        "Integrated API changes and frontend validations.",
        "Preserved the existing full-capture workflow.",
        "Supported controlled rollout using feature flags.",
      ],
    },
    {
      id: 2,
      title: "Runtime Configuration Manager",
      description:
        "Developed configuration management UI and runtime configuration loading features for enterprise applications.",
      technologies: ["React", "TypeScript", "REST APIs"],
      highlights: [
        "Developed configuration management UI features using React.",
        "Worked with environment-specific configuration loading.",
        "Implemented retry and fallback handling.",
      ],
    },
    {
      id: 3,
      title: "Transaction List Optimization",
      description:
        "Improved transaction browsing through search, date-based filtering, and pagination.",
      technologies: ["Angular", "TypeScript", "REST APIs"],
      highlights: [
        "Implemented search and filtering functionality.",
        "Added pagination for large transaction datasets.",
        "Improved loading, empty, and error states.",
      ],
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
      description:
        "Transaction search, filtering, and pagination improvements.",
    },
    {
      id: "collaboration",
      title: "Collaboration",
      description: "Backend coordination, code reviews, and sprint delivery.",
    },
  ];

  return (
    <>
      <Header />

      <main className="app">
        <Hero
          name="Akanksha Gupta"
          role="Frontend Engineer"
          greeting="Hello, I'm a Frontend Engineer"
          description="Frontend Engineer with 3.5+ years of experience building scalable web applications in the fintech domain."
          technologies={technologies}
        />

        <Skills groups={skillGroups} />

        <FeaturedWork projects={featuredProjects} />

        <About summary={aboutSummary} strengths={strengths} />

        <Contact
          heading="Interested in working together?"
          description="I'm open to discussing frontend engineering opportunities, technical challenges, and professional collaborations."
          linkedinUrl="https://www.linkedin.com/in/akanksha-gupta-frontend-engineer/"
        />
      </main>

      <Footer name="Akanksha Gupta" role="Frontend Engineer" />
    </>
  );
}

export default App;
