import { Hero } from "./components/Hero/Hero";
import { Header } from "./components/Header/Header";
import { Footer } from "./components/Footer/Footer";
import { FeaturedWork } from "./components/FeaturedWork/FeaturedWork";
import { About, type Strength } from "./components/About/About";
import { Skills, type SkillGroup } from "./components/Skills/Skills";
import { Contact } from "./components/Contact/Contact";
import { useProjects } from "./hooks/useProjects";
import { StatusMessage } from "./components/ui/StatusMessage/StatusMessage";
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

  const {
    projects: featuredProjects,
    status: projectsStatus,
    retry: retryProjects,
  } = useProjects();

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
    <div className="app">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Header />

      <main id="main-content" tabIndex={-1} >
        <Hero
          name="Akanksha Gupta"
          role="Frontend Engineer"
          greeting="Hello, I'm a Frontend Engineer"
          description="Frontend Engineer with 3.5+ years of experience building scalable web applications in the fintech domain."
          technologies={technologies}
        />

        <Skills groups={skillGroups} />

        {projectsStatus === "loading" && (
          <section
            id="work"
            className="featured-work"
            aria-labelledby="work-loading-heading"
          >
            <h2 id="work-loading-heading">Featured Work</h2>

            <StatusMessage
              status="loading"
              message="Loading projects..."
              description="Retrieving project information."
            />
          </section>
        )}

        {projectsStatus === "error" && (
          <section
            id="work"
            className="featured-work"
            aria-labelledby="work-error-heading"
          >
            <h2 id="work-error-heading">Featured Work</h2>

            <StatusMessage
              status="error"
              message="Unable to load projects."
              description="Something went wrong while retrieving projects. Please try again."
              onRetry={retryProjects}
            />
          </section>
        )}

        {projectsStatus === "success" && (
          <FeaturedWork projects={featuredProjects} />
        )}

        <About summary={aboutSummary} strengths={strengths} />

        <Contact
          heading="Interested in working together?"
          description="I'm open to discussing frontend engineering opportunities, technical challenges, and professional collaborations."
          linkedinUrl="https://www.linkedin.com/in/akanksha-gupta-frontend-engineer/"
        />
      </main>

      <Footer name="Akanksha Gupta" role="Frontend Engineer" />
      </div>
    </>
  );
}

export default App;
