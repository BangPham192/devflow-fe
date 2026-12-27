import { useState } from 'react';
import { toErrorMessage } from '../../../services/httpClient';
import type { ProjectCreateRequest, ProjectDto } from '../types/project';
import { projectApi } from './projectApi';

interface UseCreateProjectResult {
    create: (workspaceId: string, request: ProjectCreateRequest) => Promise<ProjectDto | null>;
    isPending: boolean;
    error: string | null;
    resetError: () => void;
}

export function useCreateProject(): UseCreateProjectResult {
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function create(
        workspaceId: string,
        request: ProjectCreateRequest,
    ): Promise<ProjectDto | null> {
        setIsPending(true);
        setError(null);
        try {
            return await projectApi.create(workspaceId, request);
        } catch (caught) {
            setError(
                toErrorMessage(caught, {
                    400: 'Some details are invalid. Please review the fields above.',
                    403: 'Only workspace owners and admins can create projects.',
                    404: 'This workspace no longer exists.',
                }),
            );
            return null;
        } finally {
            setIsPending(false);
        }
    }

    return { create, isPending, error, resetError: () => setError(null) };
}
