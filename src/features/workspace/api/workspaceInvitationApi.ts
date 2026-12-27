import { httpClient } from '../../../services/httpClient';
import type { InvitationPage } from '../types/workspaceInvitation';

export const workspaceInvitationApi = {
    /** POST /api/v1/workspaces/invitations/accept — the signed-in e-mail must match the invite. */
    async accept(token: string): Promise<void> {
        await httpClient.post('/workspaces/invitations/accept', { token });
    },

    /** GET /api/v1/workspaces/{workspaceId}/invitations — returns PENDING invitations. */
    async list(workspaceId: string, page: number, pageSize: number): Promise<InvitationPage> {
        const { data } = await httpClient.get<InvitationPage>(
            `/workspaces/${workspaceId}/invitations`,
            { params: { page, pageSize } },
        );
        return data;
    },

    /** DELETE /api/v1/workspaces/{workspaceId}/invitation/{id} (singular on the backend). */
    async cancel(workspaceId: string, invitationId: string): Promise<void> {
        await httpClient.delete(`/workspaces/${workspaceId}/invitation/${invitationId}`);
    },
};
