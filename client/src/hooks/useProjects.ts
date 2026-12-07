import { getProjects } from '../services/projectsApi';
import { useAsyncResource } from './useAsyncResource';

type Projects = Awaited<
  ReturnType<typeof getProjects>
>;

const EMPTY_PROJECTS: Projects = [];

export function useProjects() {
  const { state, retry } =
    useAsyncResource(getProjects);

  return {
    projects:
      state.status === 'success'
        ? state.data
        : EMPTY_PROJECTS,
    status: state.status,
    retry,
  };
}