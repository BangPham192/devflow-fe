import { useState } from 'react';
import { toErrorMessage } from '../../../services/httpClient';
import type { IssueCreateRequest } from '../types/issue';
import { issueApi } from './issueApi';

export function useCreateIssue() {
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function create(
        workspaceId: string,
        projectId: string,
        request: IssueCreateRequest,
    ): Promise<boolean> {
        setIsPending(true);
        setError(null);
        try {
            await issueApi.create(workspaceId, projectId, request);
            return true;
        } catch (caught) {
            setError(
                toErrorMessage(caught, {
                    403: 'Viewers cannot create issues.',
                    409: 'This project is archived.',
                }),
            );
            return false;
        } finally {
            setIsPending(false);
        }
    }

    return { create, isPending, error, resetError: () => setError(null) };
}
