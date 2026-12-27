import { httpClient } from '../../../services/httpClient';
import type { PageResponse } from '../../../types/page';
import type { IssueCommentDto } from '../types/issue';

/** Bound to one issue so callers do not repeat the three ids. */
export function issueCommentApi(workspaceId: string, projectId: string, issueId: string) {
    const url = `/workspaces/${workspaceId}/projects/${projectId}/issues/${issueId}/comments`;
    return {
        /** Newest first. */
        async list(page: number, pageSize: number): Promise<PageResponse<IssueCommentDto>> {
            const { data } = await httpClient.get<PageResponse<IssueCommentDto>>(url, {
                params: { page, pageSize },
            });
            return data;
        },

        async add(body: string): Promise<IssueCommentDto> {
            const { data } = await httpClient.post<IssueCommentDto>(url, { body });
            return data;
        },

        async update(commentId: string, body: string): Promise<IssueCommentDto> {
            const { data } = await httpClient.patch<IssueCommentDto>(`${url}/${commentId}`, { body });
            return data;
        },

        async remove(commentId: string): Promise<void> {
            await httpClient.delete(`${url}/${commentId}`);
        },
    };
}
