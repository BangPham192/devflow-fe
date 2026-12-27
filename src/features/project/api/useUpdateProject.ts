import { useState } from 'react';
import { toErrorMessage } from '../../../services/httpClient';
import type { ProjectDto, ProjectUpdateRequest } from '../types/project';
import { projectApi } from './projectApi';

interface UseUpdateProjectResult {
    update: (
        workspaceId: string,
        projectId: string,
        request: ProjectUpdateRequest,
    ) => Promise<ProjectDto | null>;
    isPending: boolean;
    error: string | null;
    resetError: () => void;
}

export function useUpdateProject(): UseUpdateProjectResult {
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function update(
        workspaceId: string,
        projectId: string,
        request: ProjectUpdateRequest,
    ): Promise<ProjectDto | null> {
        setIsPending(true);
        setError(null);
        try {
            return await projectApi.update(workspaceId, projectId, request);
        } catch (caught) {
            setError(
                toErrorMessage(caught, {
                    400: 'Some details are invalid. Please review the fields above.',
                    403: 'Only workspace owners and admins can edit projects.',
                    404: 'This project no longer exists.',
                }),
            );
            return null;
        } finally {
            setIsPending(false);
        }
    }

    return { update, isPending, error, resetError: () => setError(null) };
}
