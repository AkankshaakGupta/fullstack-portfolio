
import { useEffect, useState } from 'react';

import { getProjects } from '../services/projectsApi';
import type { WorkItem } from '../types/project';

type ProjectsStatus = 'loading' | 'success' | 'error';

export function useProjects() {
  const [projects, setProjects] =
    useState<WorkItem[]>([]);

  const [status, setStatus] =
    useState<ProjectsStatus>('loading');

  const [requestVersion, setRequestVersion] =
    useState(0);

  function retry() {
    setStatus('loading');

    setRequestVersion(
      (previousVersion) => previousVersion + 1
    );
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadProjects() {
      try {
        const data = await getProjects(
          controller.signal
        );

        if (controller.signal.aborted) {
          return;
        }

        setProjects(data);
        setStatus('success');
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.error(
          'Error loading projects:',
          error
        );

        setStatus('error');
      }
    }

    void loadProjects();

    return () => {
      controller.abort();
    };
  }, [requestVersion]);

  return {
    projects,
    status,
    retry,
  };
}
