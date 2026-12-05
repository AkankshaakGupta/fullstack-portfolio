
type SearchableProject = {
  title: string;
  description: string;
  technologies: readonly string[];
};

export function filterProjects<
  T extends SearchableProject
>(
  projects: readonly T[],
  searchQuery: string,
  activeFilter: string
): T[] {
  const normalizedQuery = searchQuery
    .trim()
    .toLowerCase();

  return projects.filter((project) => {
    const matchesTechnology =
      activeFilter === "All" ||
      project.technologies.includes(activeFilter);

    const matchesSearch =
      normalizedQuery === "" ||
      project.title
        .toLowerCase()
        .includes(normalizedQuery) ||
      project.description
        .toLowerCase()
        .includes(normalizedQuery) ||
      project.technologies.some((technology) =>
        technology
          .toLowerCase()
          .includes(normalizedQuery)
      );

    return matchesTechnology && matchesSearch;
  });
}
