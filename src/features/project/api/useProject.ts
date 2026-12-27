import { useEffect, useState } from 'react';
import { toErrorMessage } from '../../../services/httpClient';
import type { ProjectDto } from '../types/project';
import { projectApi } from './projectApi';

export function useProject(workspaceId: string, projectId: string) {
    const [project, setProject] = useState<ProjectDto | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isStale = false;
        setProject(null);
        setError(null);

        projectApi
            .getByPublicId(workspaceId, projectId)
            .then((data) => {
                if (!isStale) setProject(data);
            })
            .catch((caught) => {
                if (!isStale) setError(toErrorMessage(caught));
            });

        return () => {
            isStale = true;
        };
    }, [workspaceId, projectId]);

    return { project, error };
}
