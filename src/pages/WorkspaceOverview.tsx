import { Button } from 'antd';
import { WorkspaceDashboard, WorkspaceRoleBadge } from '../features/workspace';
import type { WorkspaceDto, WorkspaceRole } from '../features/workspace';

interface WorkspaceOverviewProps {
    workspace: WorkspaceDto;
    workspaceId: string;
    viewerRole: WorkspaceRole | undefined;
    onViewProjects: () => void;
    onViewMembers: () => void;
}

export default function WorkspaceOverview({
    workspace,
    workspaceId,
    viewerRole,
    onViewProjects,
    onViewMembers,
}: WorkspaceOverviewProps) {
    const created = workspace.createdAt ? new Date(workspace.createdAt).toLocaleDateString() : '—';

    return (
        <div className="flex flex-col gap-5">
            <WorkspaceDashboard workspaceId={workspaceId} onViewMembers={onViewMembers} />

            <section className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="min-w-0 flex-1">
                    <h3 className="mb-2 mt-0 text-base font-semibold text-slate-900">About</h3>
                    <p className="m-0 whitespace-pre-wrap text-slate-700">
                        {workspace.description || 'No description yet.'}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
                        {viewerRole && (
                            <span className="inline-flex items-center gap-2">
                                Your role <WorkspaceRoleBadge role={viewerRole} />
                            </span>
                        )}
                        <span>Created {created}</span>
                    </div>
                </div>
                <Button type="primary" ghost onClick={onViewProjects}>
                    Go to projects
                </Button>
            </section>
        </div>
    );
}
