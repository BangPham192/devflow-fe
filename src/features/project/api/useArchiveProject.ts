import { useState } from 'react';
import { toErrorMessage } from '../../../services/httpClient';
import { projectApi } from './projectApi';

interface UseArchiveProjectResult {
    archive: (workspaceId: string, projectId: string) => Promise<boolean>;
    isPending: boolean;
    error: string | null;
    resetError: () => void;
}

export function useArchiveProject(): UseArchiveProjectResult {
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function archive(workspaceId: string, projectId: string): Promise<boolean> {
        setIsPending(true);
        setError(null);
        try {
            await projectApi.archive(workspaceId, projectId);
            return true;
        } catch (caught) {
            setError(
                toErrorMessage(caught, {
                    403: 'Only workspace owners and admins can archive projects.',
                    404: 'This project no longer exists.',
                }),
            );
            return false;
        } finally {
            setIsPending(false);
        }
    }

    return { archive, isPending, error, resetError: () => setError(null) };
}
