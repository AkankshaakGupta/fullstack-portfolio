import { useState } from "react";

import { ProjectCard, type WorkItem } from "../ProjectCard/ProjectCard";

import "./FeaturedWork.css";

type FeaturedWorkProps = {
  projects: WorkItem[];
};

const filters = ["All", "Angular", "React"] as const;

type FilterOption = (typeof filters)[number];

export function FeaturedWork({ projects }: FeaturedWorkProps) {
  const [selectedFilter, setSelectedFilter] = useState<FilterOption>("All");

  const [searchQuery, setSearchQuery] = useState("");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProjects = projects.filter((project) => {
    // Check technology filter
    const matchesFilter =
      selectedFilter === "All" || project.technologies.includes(selectedFilter);

    // Combine searchable project information
    const searchableText = [
      project.title,
      project.description,
      ...project.technologies,
    ]
      .join(" ")
      .toLowerCase();

    // Check search query
    const matchesSearch =
      normalizedQuery === "" || searchableText.includes(normalizedQuery);

    return matchesFilter && matchesSearch;
  });

  return (
    <section id="work" className="featured-work" aria-labelledby="work-heading">
      <h2 id="work-heading">Featured Work</h2>

      <p className="work-intro">
        Selected engineering projects and contributions.
      </p>

      <div
        className="work-filters"
        role="group"
        aria-label="Filter projects by technology"
      >
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            className={
              selectedFilter === filter
                ? "filter-button active"
                : "filter-button"
            }
            onClick={() => setSelectedFilter(filter)}
            aria-pressed={selectedFilter === filter}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="work-search">
        <label htmlFor="project-search">Search Projects</label>

        <div className="search-controls">
          <input
            id="project-search"
            type="search"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />

          {searchQuery && (
            <button type="button" onClick={() => setSearchQuery("")}>
              Clear
            </button>
          )}
        </div>
      </div>

      <p className="work-count" role="status">
        Showing {filteredProjects.length} of {projects.length} projects
      </p>

      {filteredProjects.length === 0 ? (
        <p className="work-empty">
          No matching projects found. Try another search term or filter.
        </p>
      ) : (
        <div className="work-grid">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}
