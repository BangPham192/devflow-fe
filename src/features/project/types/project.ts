/** Mirrors com.backend.devflow.models.ProjectStatus */
export type ProjectStatus = 'ACTIVE' | 'ARCHIVED';

/** Mirrors com.backend.devflow.dtos.ProjectDto */
export interface ProjectDto {
    publicId: string;
    name: string;
    description: string | null;
    status: ProjectStatus | null;
    createdAt: string | null;
    updatedAt: string | null;
}

/** Mirrors com.backend.devflow.request.ProjectCreateRequest */
export interface ProjectCreateRequest {
    name: string;
    description: string;
}

/** Mirrors com.backend.devflow.request.ProjectUpdateRequest */
export interface ProjectUpdateRequest {
    name: string;
    description: string;
}

/**
 * Query parameters bound to com.backend.devflow.http.PageRequestCustom, plus the
 * `status` filter IProjectController reads as its own @RequestParam. `filter` is sent
 * like WorkspacePageRequest.filter, but ProjectService does not read it yet either —
 * see useProjects for the same caveat.
 */
export interface ProjectPageRequest {
    page: number;
    pageSize: number;
    sort: string;
    filter: string;
    status: ProjectStatus;
}

export const DEFAULT_PROJECT_PAGE_REQUEST: ProjectPageRequest = {
    page: 0,
    pageSize: 20,
    sort: 'createdAt,desc',
    filter: '',
    status: 'ACTIVE',
};
