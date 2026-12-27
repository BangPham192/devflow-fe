import { httpClient } from '../../../services/httpClient';
import type { PageResponse } from '../../../types/page';
import type {
    ProjectCreateRequest,
    ProjectDto,
    ProjectPageRequest,
    ProjectUpdateRequest,
} from '../types/project';

export const projectApi = {
    /** GET /api/v1/workspaces/{workspaceId}/projects */
    async list(workspaceId: string, params: ProjectPageRequest): Promise<PageResponse<ProjectDto>> {
        const { data } = await httpClient.get<PageResponse<ProjectDto>>(
            `/workspaces/${workspaceId}/projects`,
            { params },
        );
        return data;
    },

    /** POST /api/v1/workspaces/{workspaceId}/projects */
    async create(workspaceId: string, request: ProjectCreateRequest): Promise<ProjectDto> {
        const { data } = await httpClient.post<ProjectDto>(
            `/workspaces/${workspaceId}/projects`,
            request,
        );
        return data;
    },

    /** GET /api/v1/workspaces/{workspaceId}/projects/{projectId} */
    async getByPublicId(workspaceId: string, projectId: string): Promise<ProjectDto> {
        const { data } = await httpClient.get<ProjectDto>(
            `/workspaces/${workspaceId}/projects/${projectId}`,
        );
        return data;
    },

    /** PATCH /api/v1/workspaces/{workspaceId}/projects/{projectId} */
    async update(
        workspaceId: string,
        projectId: string,
        request: ProjectUpdateRequest,
    ): Promise<ProjectDto> {
        const { data } = await httpClient.patch<ProjectDto>(
            `/workspaces/${workspaceId}/projects/${projectId}`,
            request,
        );
        return data;
    },

    /** POST /api/v1/workspaces/{workspaceId}/projects/{projectId}/archive — 204, no body. */
    async archive(workspaceId: string, projectId: string): Promise<void> {
        await httpClient.post(`/workspaces/${workspaceId}/projects/${projectId}/archive`);
    },
};
