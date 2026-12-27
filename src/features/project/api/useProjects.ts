import { useCallback, useEffect, useState } from 'react';
import { toErrorMessage } from '../../../services/httpClient';
import type { PageResponse } from '../../../types/page';
import { DEFAULT_PROJECT_PAGE_REQUEST } from '../types/project';
import type { ProjectDto, ProjectPageRequest, ProjectStatus } from '../types/project';
import { projectApi } from './projectApi';

interface UseProjectsResult {
    page: PageResponse<ProjectDto> | null;
    isLoading: boolean;
    error: string | null;
    pageRequest: ProjectPageRequest;
    setPageIndex: (index: number) => void;
    setStatus: (status: ProjectStatus) => void;
    setFilter: (filter: string) => void;
    refetch: () => void;
}

/**
 * GET /api/v1/workspaces/{workspaceId}/projects. `status` is enforced server-side by
 * ProjectService. `filter` is sent on every request but not read by the backend yet —
 * same situation as WorkspacePageRequest.filter in the workspace feature.
 */
export function useProjects(
    workspaceId: string | undefined,
    initial: Partial<ProjectPageRequest> = {},
): UseProjectsResult {
    const [pageRequest, setPageRequest] = useState<ProjectPageRequest>({
        ...DEFAULT_PROJECT_PAGE_REQUEST,
        ...initial,
    });
    const [page, setPage] = useState<PageResponse<ProjectDto> | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadToken, setReloadToken] = useState(0);

    const fetchPage = useCallback(async () => {
        if (!workspaceId) {
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            setPage(await projectApi.list(workspaceId, pageRequest));
        } catch (caught) {
            setError(toErrorMessage(caught));
        } finally {
            setIsLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        workspaceId,
        pageRequest.page,
        pageRequest.pageSize,
        pageRequest.sort,
        pageRequest.filter,
        pageRequest.status,
        reloadToken,
    ]);

    useEffect(() => {
        fetchPage();
    }, [fetchPage]);

    return {
        page,
        isLoading,
        error,
        pageRequest,
        setPageIndex: (index: number) => setPageRequest((prev) => ({ ...prev, page: index })),
        setStatus: (status: ProjectStatus) =>
            setPageRequest((prev) => ({ ...prev, status, page: 0 })),
        setFilter: (filter: string) => setPageRequest((prev) => ({ ...prev, filter, page: 0 })),
        refetch: () => setReloadToken((token) => token + 1),
    };
}
