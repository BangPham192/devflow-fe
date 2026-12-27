import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { App as AntdApp, Button, Dropdown, Result, Skeleton, Tabs, Typography } from 'antd';
import type { MenuProps } from 'antd';
import {
    ArrowLeftOutlined,
    DeleteOutlined,
    EditOutlined,
    MoreOutlined,
    TeamOutlined,
    UserAddOutlined,
} from '@ant-design/icons';
import AppShell from '../layouts/AppShell';
import { useCurrentUser } from '../features/auth';
import {
    AddMemberModal,
    PendingInvitations,
    useDeleteWorkspace,
    useUpdateWorkspace,
    useWorkspace,
    useWorkspaceMembers,
    WorkspaceAvatar,
    WorkspaceForm,
    WorkspaceMemberTable,
    WorkspaceStatusTag,
} from '../features/workspace';
import type { WorkspaceFormValues } from '../features/workspace';
import { ProjectsPanel } from '../features/project';
import { getWorkspaceAvatarStyle } from '../utils/avatarColor';
import WorkspaceOverview from './WorkspaceOverview';

type TabKey = 'overview' | 'projects' | 'members' | 'settings';

export default function WorkspaceDetailPage() {
    const { workspaceId } = useParams<{ workspaceId: string }>();
    const navigate = useNavigate();
    const { message, modal } = AntdApp.useApp();

    const { workspace, isLoading, error, refetch } = useWorkspace(workspaceId);
    const { update, isPending, error: updateError, resetError } = useUpdateWorkspace();
    const { remove: removeWorkspace, isPending: isDeleting } = useDeleteWorkspace();
    const {
        members,
        isLoading: isLoadingMembers,
        error: membersError,
        refetch: refetchMembers,
    } = useWorkspaceMembers(workspaceId);
    const { user: currentUser } = useCurrentUser();

    const [activeTab, setActiveTab] = useState<TabKey>('overview');
    const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
    /** Bumped after each invite so the pending list remounts and reloads. */
    const [invitationsVersion, setInvitationsVersion] = useState(0);

    /**
     * Derived from the already-fetched member list rather than a `myRole` field on
     * WorkspaceDto — the backend does not return one (see WorkspaceDto's doc comment).
     * Only OWNER/ADMIN may create, edit or archive projects — see ProjectService.
     */
    const viewerRole = members.find((member) => member.userId === currentUser?.id)?.roleName;
    const canManageProjects = viewerRole === 'OWNER' || viewerRole === 'ADMIN';

    async function handleUpdate(values: WorkspaceFormValues) {
        if (!workspaceId) {
            return;
        }
        const updated = await update(workspaceId, values);
        if (updated) {
            message.success('Workspace updated.');
            refetch();
        }
    }

    function handleDelete() {
        if (!workspaceId || !workspace) {
            return;
        }
        modal.confirm({
            title: `Delete "${workspace.name}"?`,
            content: 'This permanently removes the workspace. This cannot be undone.',
            okText: 'Delete workspace',
            okButtonProps: { danger: true, loading: isDeleting },
            onOk: async () => {
                const succeeded = await removeWorkspace(workspaceId);
                if (succeeded) {
                    message.success('Workspace deleted.');
                    navigate('/workspaces', { replace: true });
                }
            },
        });
    }

    const pageMenuItems: MenuProps['items'] = [
        { key: 'settings', label: 'Edit workspace', icon: <EditOutlined />, onClick: () => setActiveTab('settings') },
        { type: 'divider' },
        { key: 'delete', label: 'Delete workspace', icon: <DeleteOutlined />, danger: true, onClick: handleDelete },
    ];

    const identity = workspace ? getWorkspaceAvatarStyle(workspace.name).background : '#1e3a8a';

    return (
        <AppShell>
            <header
                className="px-6 pb-6 pt-5 text-white"
                style={{ background: `linear-gradient(135deg, ${identity} 0%, #1e3a8a 100%)` }}
            >
                <div className="mx-auto max-w-7xl">
                    <Link
                        to="/workspaces"
                        className="inline-flex items-center gap-1.5 text-sm text-blue-100 hover:text-white"
                    >
                        <ArrowLeftOutlined /> Back to workspaces
                    </Link>

                    {isLoading && <Skeleton active paragraph={{ rows: 1 }} className="mt-4" />}

                    {!isLoading && workspace && (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <span className="rounded-xl ring-2 ring-white/50">
                                    <WorkspaceAvatar name={workspace.name} size={64} />
                                </span>
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <h1 className="m-0 text-2xl font-semibold">{workspace.name}</h1>
                                        <WorkspaceStatusTag status={workspace.status} />
                                    </div>
                                    <p className="m-0 mt-1 max-w-2xl text-sm text-blue-100">
                                        {workspace.description || 'No description yet.'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                {canManageProjects && (
                                    <Button icon={<UserAddOutlined />} onClick={() => setIsAddMemberOpen(true)}>
                                        Add member
                                    </Button>
                                )}
                                <Dropdown menu={{ items: pageMenuItems }} trigger={['click']} placement="bottomRight">
                                    <Button ghost icon={<MoreOutlined />} aria-label="Workspace actions" />
                                </Dropdown>
                            </div>
                        </div>
                    )}
                </div>
            </header>

            <div className="mx-auto max-w-7xl px-6 py-5">
                {!isLoading && error && (
                    <Result
                        status="error"
                        title="Couldn't load this workspace"
                        subTitle={error}
                        extra={
                            <Button type="primary" onClick={refetch}>
                                Try again
                            </Button>
                        }
                    />
                )}

                {!isLoading && !error && workspace && (
                    <>
                        <Tabs
                            className="!mt-6"
                            activeKey={activeTab}
                            onChange={(key) => setActiveTab(key as TabKey)}
                            items={[
                                {
                                    key: 'overview',
                                    label: 'Overview',
                                    children: workspaceId && (
                                        <WorkspaceOverview
                                            workspace={workspace}
                                            workspaceId={workspaceId}
                                            viewerRole={viewerRole}
                                            onViewProjects={() => setActiveTab('projects')}
                                            onViewMembers={() => setActiveTab('members')}
                                        />
                                    ),
                                },
                                {
                                    key: 'projects',
                                    label: 'Projects',
                                    children: workspaceId && (
                                        <ProjectsPanel workspaceId={workspaceId} canManage={canManageProjects} />
                                    ),
                                },
                                {
                                    key: 'members',
                                    label: `Members (${members.length})`,
                                    children: (
                                        <div className="flex flex-col gap-4">
                                            <div>
                                                <Typography.Title level={5} className="!mb-1">
                                                    Members
                                                </Typography.Title>
                                                <Typography.Text type="secondary">
                                                    Manage who can access this workspace.
                                                </Typography.Text>
                                            </div>

                                            {isLoadingMembers && <Skeleton active paragraph={{ rows: 4 }} />}

                                            {!isLoadingMembers && membersError && (
                                                <Result
                                                    status="error"
                                                    title="Couldn't load members"
                                                    subTitle={membersError}
                                                    extra={
                                                        <Button type="primary" onClick={refetchMembers}>
                                                            Try again
                                                        </Button>
                                                    }
                                                />
                                            )}

                                            {!isLoadingMembers && !membersError && workspaceId && (
                                                <WorkspaceMemberTable
                                                    workspaceId={workspaceId}
                                                    members={members}
                                                    onChanged={refetchMembers}
                                                />
                                            )}

                                            {workspaceId && viewerRole && canManageProjects && (
                                                <PendingInvitations
                                                    key={invitationsVersion}
                                                    workspaceId={workspaceId}
                                                    viewerRole={viewerRole}
                                                />
                                            )}
                                        </div>
                                    ),
                                },
                                {
                                    key: 'settings',
                                    label: 'Settings',
                                    children: (
                                        <div className="max-w-xl rounded-lg border border-slate-200 bg-white p-6">
                                            <Typography.Title level={5} className="!mb-4 flex items-center gap-2">
                                                <TeamOutlined /> Workspace settings
                                            </Typography.Title>
                                            <WorkspaceForm
                                                initialValues={{ name: workspace.name, description: workspace.description ?? '' }}
                                                submitLabel="Save changes"
                                                onSubmit={handleUpdate}
                                                isPending={isPending}
                                                error={updateError}
                                                onDismissError={resetError}
                                            />
                                        </div>
                                    ),
                                },
                            ]}
                        />

                        {workspaceId && (
                            <AddMemberModal
                                workspaceId={workspaceId}
                                open={isAddMemberOpen}
                                onClose={() => setIsAddMemberOpen(false)}
                                onInvited={() => {
                                    message.success('Invitation sent.');
                                    setInvitationsVersion((version) => version + 1);
                                    setIsAddMemberOpen(false);
                                }}
                            />
                        )}
                    </>
                )}
            </div>
        </AppShell>
    );
}
