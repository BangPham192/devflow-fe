import { useEffect, useState } from 'react';
import { toErrorMessage } from '../../../services/httpClient';
import type { WorkspaceInvitationDto } from '../types/workspaceInvitation';
import { workspaceInvitationApi } from './workspaceInvitationApi';

interface UseInvitationsResult {
    invitations: WorkspaceInvitationDto[];
    total: number;
    isLoading: boolean;
    error: string | null;
    refetch: () => void;
}

/** One page of pending invitations. `page` is zero-based. */
export function useInvitations(
    workspaceId: string,
    page: number,
    pageSize: number,
): UseInvitationsResult {
    const [invitations, setInvitations] = useState<WorkspaceInvitationDto[]>([]);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadToken, setReloadToken] = useState(0);

    useEffect(() => {
        // A slower, older request must not overwrite the result of a newer one.
        let isStale = false;
        setIsLoading(true);
        setError(null);

        workspaceInvitationApi
            .list(workspaceId, page, pageSize)
            .then((result) => {
                if (isStale) return;
                setInvitations(result.content);
                setTotal(result.totalElements);
            })
            .catch((caught) => {
                if (!isStale) setError(toErrorMessage(caught));
            })
            .finally(() => {
                if (!isStale) setIsLoading(false);
            });

        return () => {
            isStale = true;
        };
    }, [workspaceId, page, pageSize, reloadToken]);

    return {
        invitations,
        total,
        isLoading,
        error,
        refetch: () => setReloadToken((token) => token + 1),
    };
}
