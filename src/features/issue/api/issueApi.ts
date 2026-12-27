import { httpClient } from '../../../services/httpClient';
import type { PageResponse } from '../../../types/page';
import type { IssueCreateRequest, IssueDto, IssueFilters, IssueStatus, IssueUpdateRequest } from '../types/issue';

const issuesUrl = (workspaceId: string, projectId: string) =>
    `/workspaces/${workspaceId}/projects/${projectId}/issues`;

export const issueApi = {
    async get(workspaceId: string, projectId: string, issueId: string): Promise<IssueDto> {
        const { data } = await httpClient.get<IssueDto>(`${issuesUrl(workspaceId, projectId)}/${issueId}`);
        return data;
    },

    async update(
        workspaceId: string,
        projectId: string,
        issueId: string,
        request: IssueUpdateRequest,
    ): Promise<IssueDto> {
        const { data } = await httpClient.patch<IssueDto>(
            `${issuesUrl(workspaceId, projectId)}/${issueId}`,
            request,
        );
        return data;
    },

    async changeStatus(
        workspaceId: string,
        projectId: string,
        issueId: string,
        status: IssueStatus,
    ): Promise<IssueDto> {
        const { data } = await httpClient.put<IssueDto>(
            `${issuesUrl(workspaceId, projectId)}/${issueId}/status`,
            { status },
        );
        return data;
    },

    async assign(
        workspaceId: string,
        projectId: string,
        issueId: string,
        userId: string | null,
    ): Promise<IssueDto> {
        const { data } = await httpClient.put<IssueDto>(
            `${issuesUrl(workspaceId, projectId)}/${issueId}/assignee`,
            { userId },
        );
        return data;
    },

    async remove(workspaceId: string, projectId: string, issueId: string): Promise<void> {
        await httpClient.delete(`${issuesUrl(workspaceId, projectId)}/${issueId}`);
    },

    async list(
        workspaceId: string,
        projectId: string,
        page: number,
        pageSize: number,
        filters: IssueFilters,
    ): Promise<PageResponse<IssueDto>> {
        const { data } = await httpClient.get<PageResponse<IssueDto>>(
            issuesUrl(workspaceId, projectId),
            { params: { page, pageSize, ...filters } },
        );
        return data;
    },

    async create(
        workspaceId: string,
        projectId: string,
        request: IssueCreateRequest,
    ): Promise<IssueDto> {
        const { data } = await httpClient.post<IssueDto>(issuesUrl(workspaceId, projectId), request);
        return data;
    },
};
