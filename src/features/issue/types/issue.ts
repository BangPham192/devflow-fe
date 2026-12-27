export const ISSUE_TYPES = ['TASK', 'BUG', 'STORY'] as const;
export const ISSUE_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'] as const;

export type IssueType = (typeof ISSUE_TYPES)[number];
export type IssuePriority = (typeof ISSUE_PRIORITIES)[number];
export const ISSUE_STATUSES = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'] as const;
export type IssueStatus = (typeof ISSUE_STATUSES)[number];

/** Mirrors com.backend.devflow.dtos.IssueDto */
export interface IssueDto {
    publicId: string;
    title: string;
    description: string | null;
    type: IssueType;
    priority: IssuePriority;
    status: IssueStatus;
    reporterId: string | null;
    reporterName: string | null;
    assigneeId: string | null;
    assigneeName: string | null;
    version: number;
    createdAt: string | null;
    updatedAt: string | null;
}

/** Mirrors com.backend.devflow.request.IssueCreateRequest */
export interface IssueCreateRequest {
    title: string;
    description?: string;
    type: IssueType;
    priority: IssuePriority;
}

/** Mirrors com.backend.devflow.request.IssueUpdateRequest */
export interface IssueUpdateRequest extends IssueCreateRequest {
    version: number;
}

/** A workspace member an issue can be assigned to. */
export interface AssigneeOption {
    userId: string;
    username: string;
}

/** Query filters of GET .../issues; an absent field matches everything. */
export interface IssueFilters {
    status?: IssueStatus;
    assigneeId?: string;
}

/** Mirrors com.backend.devflow.dtos.IssueCommentDto */
export interface IssueCommentDto {
    publicId: string;
    body: string;
    authorId: string | null;
    authorName: string | null;
    createdAt: string | null;
    updatedAt: string | null;
}
