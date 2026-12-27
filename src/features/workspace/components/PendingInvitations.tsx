import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { Alert, App as AntdApp, Button, Table, Tooltip, Typography } from 'antd';
import { toErrorMessage } from '../../../services/httpClient';
import { useInvitations } from '../api/useInvitations';
import { workspaceInvitationApi } from '../api/workspaceInvitationApi';
import type { WorkspaceRole } from '../types/workspace';
import type { WorkspaceInvitationDto } from '../types/workspaceInvitation';
import WorkspaceRoleBadge from './WorkspaceRoleBadge';

const PAGE_SIZE = 10;

interface PendingInvitationsProps {
    workspaceId: string;
    /** The current user's role; only OWNER and ADMIN should render this component. */
    viewerRole: WorkspaceRole;
}

function formatExpiry(expiresAt: string | null): string {
    if (!expiresAt) return '—';
    const expiry = dayjs(expiresAt);
    if (!expiry.isAfter(dayjs())) return 'Expired';
    const days = expiry.diff(dayjs(), 'day');
    if (days < 1) return 'in less than a day';
    return days === 1 ? 'in 1 day' : `in ${days} days`;
}

/** Renders nothing while there is no pending invitation to show. */
export default function PendingInvitations({ workspaceId, viewerRole }: PendingInvitationsProps) {
    const { message, modal } = AntdApp.useApp();
    const [page, setPage] = useState(1);
    const { invitations, total, isLoading, error, refetch } = useInvitations(
        workspaceId,
        page - 1,
        PAGE_SIZE,
    );

    // Cancelling the last row of the last page would otherwise leave an empty page.
    useEffect(() => {
        if (!isLoading && page > 1 && invitations.length === 0) {
            setPage(page - 1);
        }
    }, [isLoading, page, invitations.length]);

    function cancelBlockedReason(invitation: WorkspaceInvitationDto): string | null {
        if (viewerRole === 'ADMIN' && invitation.roleName === 'ADMIN') {
            return 'Only the owner can cancel an admin invitation.';
        }
        if (!invitation.id) {
            return 'The server did not return an ID for this invitation.';
        }
        return null;
    }

    function handleCancel(invitation: WorkspaceInvitationDto) {
        const invitationId = invitation.id;
        if (!invitationId) return;

        modal.confirm({
            title: `Cancel the invitation for ${invitation.email}?`,
            content: 'The invitation link will stop working.',
            okText: 'Cancel invitation',
            cancelText: 'Keep',
            okButtonProps: { danger: true },
            onOk: async () => {
                try {
                    await workspaceInvitationApi.cancel(workspaceId, invitationId);
                    message.success('Invitation cancelled.');
                    refetch();
                } catch (caught) {
                    message.error(toErrorMessage(caught));
                }
            },
        });
    }

    if (error) {
        return (
            <Alert
                type="error"
                showIcon
                message="Couldn't load pending invitations"
                description={error}
                action={<Button onClick={refetch}>Try again</Button>}
            />
        );
    }

    if (total === 0) {
        return null;
    }

    return (
        <div className="flex flex-col gap-3">
            <Typography.Title level={5} className="!mb-0">
                Pending invitations ({total})
            </Typography.Title>

            <Table<WorkspaceInvitationDto>
                rowKey={(invitation) => invitation.id ?? invitation.email}
                dataSource={invitations}
                loading={isLoading}
                pagination={{
                    current: page,
                    pageSize: PAGE_SIZE,
                    total,
                    onChange: setPage,
                    hideOnSinglePage: true,
                }}
                scroll={{ x: 'max-content' }}
                columns={[
                    { title: 'Email', dataIndex: 'email', key: 'email' },
                    {
                        title: 'Role',
                        key: 'role',
                        render: (_, invitation) => <WorkspaceRoleBadge role={invitation.roleName} />,
                    },
                    {
                        title: 'Invited by',
                        key: 'inviter',
                        render: (_, invitation) => invitation.inviter?.username ?? '—',
                    },
                    {
                        title: 'Expires',
                        key: 'expiresAt',
                        render: (_, invitation) => (
                            <span className="text-sm text-slate-500">{formatExpiry(invitation.expiresAt)}</span>
                        ),
                    },
                    {
                        title: 'Actions',
                        key: 'actions',
                        align: 'right',
                        render: (_, invitation) => {
                            const blockedReason = cancelBlockedReason(invitation);
                            return (
                                <Tooltip title={blockedReason}>
                                    <Button
                                        type="link"
                                        danger
                                        disabled={blockedReason !== null}
                                        onClick={() => handleCancel(invitation)}
                                    >
                                        Cancel
                                    </Button>
                                </Tooltip>
                            );
                        },
                    },
                ]}
            />
        </div>
    );
}
