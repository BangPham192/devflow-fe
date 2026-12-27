import { httpClient } from '../../../services/httpClient';
import type { DashboardDto } from '../types/dashboard';

export const dashboardApi = {
    /** GET /api/v1/workspaces/{workspaceId}/dashboard — any member, viewers included. */
    async get(workspaceId: string): Promise<DashboardDto> {
        const { data } = await httpClient.get<DashboardDto>(`/workspaces/${workspaceId}/dashboard`);
        return data;
    },
};
