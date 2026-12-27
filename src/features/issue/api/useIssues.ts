import { useEffect, useState } from 'react';
import { toErrorMessage } from '../../../services/httpClient';
import type { PageResponse } from '../../../types/page';
import type { IssueDto, IssueFilters } from '../types/issue';
import { issueApi } from './issueApi';

/** One page of a project's issues, newest first. `page` is zero-based. */
export function useIssues(
    workspaceId: string,
    projectId: string,
    page: number,
    pageSize: number,
    { status, assigneeId }: IssueFilters,
) {
    const [result, setResult] = useState<PageResponse<IssueDto> | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadToken, setReloadToken] = useState(0);

    useEffect(() => {
        // A slower, older request must not overwrite the result of a newer one.
        let isStale = false;
        setIsLoading(true);
        setError(null);

        issueApi
            .list(workspaceId, projectId, page, pageSize, { status, assigneeId })
            .then((data) => {
                if (!isStale) setResult(data);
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
    }, [workspaceId, projectId, page, pageSize, status, assigneeId, reloadToken]);

    return { result, isLoading, error, refetch: () => setReloadToken((token) => token + 1) };
}
