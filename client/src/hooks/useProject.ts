
import { useEffect, useState } from 'react';

import {
  getProjectById,
  ProjectApiError,
} from '../services/projectsApi';

import {
  type Project,
} from '@portfolio/contracts';

import { bundledProjects } from '../data/bundledProjects';

function findBundledProject(id: string) {
  return bundledProjects.find(
    (project) => String(project.id) === id
  );
}

type ProjectState =
  | { status: 'loading' }
  | { status: 'success'; project: Project }
  | {
      status: 'error';
      message: string;
      canRetry: boolean;
      statusCode?: number;
    };

export function useProject(id: string) {
  // Bundled data renders instantly; the API refreshes it.
  const [state, setState] = useState<ProjectState>(
    () => {
      const project = findBundledProject(id);

      return project
        ? { status: 'success', project }
        : { status: 'loading' };
    }
  );

  const [stateId, setStateId] = useState(id);

  if (stateId !== id) {
    const project = findBundledProject(id);

    setStateId(id);
    setState(
      project
        ? { status: 'success', project }
        : { status: 'loading' }
    );
  }

  const [requestVersion, setRequestVersion] =
    useState(0);

  function retry() {
    setState({ status: 'loading' });

    setRequestVersion(
      (previousVersion) => previousVersion + 1
    );
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadProject() {
      try {
        const project = await getProjectById(
          id,
          controller.signal
        );

        if (controller.signal.aborted) {
          return;
        }

        setState({
          status: 'success',
          project,
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        const bundled = findBundledProject(id);

        if (bundled) {
          console.error(
            'Using bundled project; API failed:',
            error
          );

          setState({
            status: 'success',
            project: bundled,
          });

          return;
        }

        let message =
          'Unable to load project. Please try again later.';

        let canRetry = true;
        let statusCode: number | undefined;

        if (error instanceof ProjectApiError) {
          statusCode = error.status;

          if (error.status === 404) {
            message =
              'The requested project does not exist.';

            canRetry = false;
          } else if (error.status === 400) {
            message = 'Invalid project ID.';

            canRetry = false;
          }
        }

        console.error(
          'Error loading project:',
          error
        );

        setState({
          status: 'error',
          message,
          canRetry,
          statusCode,
        });
      }
    }

    void loadProject();

    return () => {
      controller.abort();
    };
  }, [id, requestVersion]);

  return {
    state,
    retry,
  };
}
