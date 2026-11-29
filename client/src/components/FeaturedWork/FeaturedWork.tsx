
import { useSearchParams } from 'react-router';

import { ProjectCard } from '../ProjectCard/ProjectCard';
import type { WorkItem } from '../../types/project';

import './FeaturedWork.css';

type FeaturedWorkProps = {
  projects: WorkItem[];
};

const filters = ['All', 'Angular', 'React'] as const;

type FilterOption = (typeof filters)[number];

export function FeaturedWork({
  projects,
}: FeaturedWorkProps) {
  const [searchParams, setSearchParams] =
    useSearchParams();

  const technologyParam =
    searchParams.get('technology');

  const selectedFilter: FilterOption =
    technologyParam === 'Angular' ||
    technologyParam === 'React'
      ? technologyParam
      : 'All';

  const searchQuery =
    searchParams.get('search') ?? '';

  function updateFilter(filter: FilterOption) {
    const nextParams =
      new URLSearchParams(searchParams);

    if (filter === 'All') {
      nextParams.delete('technology');
    } else {
      nextParams.set('technology', filter);
    }

    setSearchParams(nextParams);
  }

  function updateSearch(query: string) {
    const nextParams =
      new URLSearchParams(searchParams);

    if (query === '') {
      nextParams.delete('search');
    } else {
      nextParams.set('search', query);
    }

    setSearchParams(nextParams, {
      replace: true,
    });
  }

  function resetFilters() {
    const nextParams =
      new URLSearchParams(searchParams);

    nextParams.delete('technology');
    nextParams.delete('search');

    setSearchParams(nextParams);
  }

  const normalizedQuery =
    searchQuery.trim().toLowerCase();

  const filteredProjects = projects.filter((project) => {
    const matchesFilter =
      selectedFilter === 'All' ||
      project.technologies.includes(selectedFilter);

    const searchableText = [
      project.title,
      project.description,
      ...project.technologies,
    ]
      .join(' ')
      .toLowerCase();

    const matchesSearch =
      normalizedQuery === '' ||
      searchableText.includes(normalizedQuery);

    return matchesFilter && matchesSearch;
  });

  return (
    <section
      id="work"
      className="featured-work"
      aria-labelledby="work-heading"
    >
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
                ? 'filter-button active'
                : 'filter-button'
            }
            onClick={() => updateFilter(filter)}
            aria-pressed={selectedFilter === filter}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="work-search">
        <label htmlFor="project-search">
          Search Projects
        </label>

        <div className="search-controls">
          <input
            id="project-search"
            type="search"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(event) =>
              updateSearch(event.target.value)
            }
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => updateSearch('')}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="work-results-bar">
        <p className="work-count" role="status">
          Showing {filteredProjects.length} of{' '}
          {projects.length} projects
        </p>

        {(selectedFilter !== 'All' ||
          searchQuery !== '') && (
          <button
            type="button"
            className="reset-filters-button"
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        )}
      </div>

      {filteredProjects.length === 0 ? (
        <p className="work-empty">
          No matching projects found.
          Try another search term or filter.
        </p>
      ) : (
        <div className="work-grid">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
            />
          ))}
        </div>
      )}
    </section>
  );
}
