import { Link, useParams } from 'react-router-dom';
import { Alert, Skeleton } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import AppShell from '../layouts/AppShell';
import { useCurrentUser } from '../features/auth';
import { IssuesPanel } from '../features/issue';
import { useProject } from '../features/project';
import { useWorkspaceMembers } from '../features/workspace';

export default function ProjectDetailPage() {
    const { workspaceId = '', projectId = '' } = useParams<{ workspaceId: string; projectId: string }>();
    const { project, error } = useProject(workspaceId, projectId);
    const { members } = useWorkspaceMembers(workspaceId);
    const { user } = useCurrentUser();

    const role = members.find((member) => member.userId === user?.id)?.roleName;
    const canCreate = role !== undefined && role !== 'VIEWER' && project?.status !== 'ARCHIVED';

    return (
        <AppShell>
            <header className="bg-gradient-to-r from-blue-700 to-indigo-600 px-6 py-5 text-white">
                <Link
                    to={`/workspaces/${workspaceId}`}
                    className="inline-flex items-center gap-1.5 text-sm text-blue-100 hover:text-white"
                >
                    <ArrowLeftOutlined /> Back to workspace
                </Link>
                {project && (
                    <>
                        <h1 className="mb-0 mt-2 text-2xl font-semibold">{project.name}</h1>
                        <p className="mb-0 mt-1 text-sm text-blue-100">{project.description || 'No description yet.'}</p>
                    </>
                )}
            </header>

            <div className="px-6 py-5">
                {error && <Alert type="error" message={error} showIcon />}
                {!error && !project && <Skeleton active paragraph={{ rows: 4 }} />}

                {project && (
                    <IssuesPanel
                        workspaceId={workspaceId}
                        projectId={projectId}
                        canCreate={canCreate}
                        canDeleteAny={role === 'OWNER' || role === 'ADMIN'}
                        currentUserId={user?.id}
                        assignees={members}
                    />
                )}
            </div>
        </AppShell>
    );
}
