import type { WorkspaceRole } from './workspace';

/**
 * Mirrors com.backend.devflow.dtos.WorkspaceInvitationDto.
 * `id` is nullable because WorkspaceMapper currently ignores it — without it an
 * invitation can be listed but not cancelled.
 */
export interface WorkspaceInvitationDto {
    id: string | null;
    email: string;
    roleName: WorkspaceRole;
    inviter: { id: string | null; username: string } | null;
    expiresAt: string | null;
}

/** The subset of Spring's Page JSON the UI reads. */
export interface InvitationPage {
    content: WorkspaceInvitationDto[];
    totalElements: number;
}
