import { useCallback, useEffect, useState } from 'react';
import { toErrorMessage } from '../../../services/httpClient';
import type { DashboardDto } from '../types/dashboard';
import { dashboardApi } from './dashboardApi';

interface UseDashboardResult {
    dashboard: DashboardDto | null;
    isLoading: boolean;
    error: string | null;
    refetch: () => void;
}

/** GET /api/v1/workspaces/{workspaceId}/dashboard */
export function useDashboard(workspaceId: string | undefined): UseDashboardResult {
    const [dashboard, setDashboard] = useState<DashboardDto | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadToken, setReloadToken] = useState(0);

    const fetchDashboard = useCallback(async () => {
        if (!workspaceId) {
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            setDashboard(await dashboardApi.get(workspaceId));
        } catch (caught) {
            setError(
                toErrorMessage(caught, {
                    404: 'This workspace does not exist or you do not have access to it.',
                }),
            );
        } finally {
            setIsLoading(false);
        }
    }, [workspaceId]);

    useEffect(() => {
        fetchDashboard();
    }, [fetchDashboard, reloadToken]);

    return { dashboard, isLoading, error, refetch: () => setReloadToken((token) => token + 1) };
}
