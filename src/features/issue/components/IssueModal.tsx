import { useState } from 'react';
import { Alert, App as AntdApp, Button, Form, Input, Modal, Popconfirm, Select, Tag } from 'antd';
import { toErrorMessage } from '../../../services/httpClient';
import { issueApi } from '../api/issueApi';
import { ISSUE_PRIORITIES, ISSUE_STATUSES, ISSUE_TYPES } from '../types/issue';
import type { AssigneeOption, IssueCreateRequest, IssueDto } from '../types/issue';
import IssueComments from './IssueComments';
import PriorityBadge from './PriorityBadge';
import { STATUS_META, TYPE_META } from './issueStyle';

const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

interface IssueModalProps {
    workspaceId: string;
    projectId: string;
    issue: IssueDto;
    assignees: AssigneeOption[];
    canEdit: boolean;
    canDelete: boolean;
    canDeleteAnyComment: boolean;
    currentUserId: string | undefined;
    onClose: () => void;
    /** Receives the server's copy, or null once the issue is deleted. */
    onChanged: (issue: IssueDto | null) => void;
}

export default function IssueModal({
    workspaceId,
    projectId,
    issue,
    assignees,
    canEdit,
    canDelete,
    canDeleteAnyComment,
    currentUserId,
    onClose,
    onChanged,
}: IssueModalProps) {
    const { message } = AntdApp.useApp();
    const [isEditing, setIsEditing] = useState(false);
    /** The version the form was opened with, so a later change by someone else is detected. */
    const [editedVersion, setEditedVersion] = useState(issue.version);
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function run(action: () => Promise<IssueDto | null>, success: string) {
        setIsPending(true);
        setError(null);
        try {
            onChanged(await action());
            setIsEditing(false);
            message.success(success);
        } catch (caught) {
            setError(
                toErrorMessage(caught, {
                    403: 'You are not allowed to do this.',
                    409: 'This issue or its project changed in the meantime. Review it and try again.',
                }),
            );
            // Show the current state. An open form keeps what the user typed.
            issueApi
                .get(workspaceId, projectId, issue.publicId)
                .then(onChanged)
                .catch(() => undefined);
        } finally {
            setIsPending(false);
        }
    }

    return (
        <Modal title={issue.title} open onCancel={onClose} footer={null} width={720}>
            {error && <Alert type="error" message={error} showIcon className="!mb-4" />}

            {isEditing ? (
                <Form<IssueCreateRequest>
                    layout="vertical"
                    initialValues={{
                        title: issue.title,
                        description: issue.description ?? '',
                        type: issue.type,
                        priority: issue.priority,
                    }}
                    onFinish={(values) =>
                        run(
                            () =>
                                issueApi.update(workspaceId, projectId, issue.publicId, {
                                    ...values,
                                    version: editedVersion,
                                }),
                            'Issue updated.',
                        )
                    }
                >
                    <Form.Item
                        name="title"
                        label="Title"
                        rules={[{ required: true, whitespace: true, message: 'Title is required' }, { max: 255 }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item name="description" label="Description" rules={[{ max: 10000 }]}>
                        <Input.TextArea rows={6} />
                    </Form.Item>
                    <Form.Item name="type" label="Type">
                        <Select options={toOptions(ISSUE_TYPES)} />
                    </Form.Item>
                    <Form.Item name="priority" label="Priority">
                        <Select options={toOptions(ISSUE_PRIORITIES)} />
                    </Form.Item>
                    <div className="flex gap-2">
                        <Button type="primary" htmlType="submit" loading={isPending}>
                            Save
                        </Button>
                        <Button onClick={() => setIsEditing(false)}>Cancel</Button>
                    </div>
                </Form>
            ) : (
                <div className="flex flex-col gap-4">
                    <div>
                        <Tag color={TYPE_META[issue.type].color}>{TYPE_META[issue.type].label}</Tag>
                        <PriorityBadge priority={issue.priority} />
                    </div>

                    <label className="flex flex-col gap-1">
                        <span className="text-slate-500">Status</span>
                        <Select
                            value={issue.status}
                            options={ISSUE_STATUSES.map((value) => ({ value, label: STATUS_META[value].label }))}
                            disabled={!canEdit || isPending}
                            onChange={(status) =>
                                run(
                                    () => issueApi.changeStatus(workspaceId, projectId, issue.publicId, status),
                                    'Status changed.',
                                )
                            }
                        />
                    </label>

                    <label className="flex flex-col gap-1">
                        <span className="text-slate-500">Assignee</span>
                        <Select
                            value={issue.assigneeId ?? undefined}
                            placeholder="Unassigned"
                            allowClear
                            showSearch
                            optionFilterProp="label"
                            options={assignees.map((member) => ({ value: member.userId, label: member.username }))}
                            disabled={!canEdit || isPending}
                            onChange={(userId?: string) =>
                                run(
                                    () => issueApi.assign(workspaceId, projectId, issue.publicId, userId ?? null),
                                    'Assignee changed.',
                                )
                            }
                        />
                    </label>

                    <p className="whitespace-pre-wrap">{issue.description || 'No description.'}</p>
                    <p className="text-slate-500">Reported by {issue.reporterName ?? 'unknown'}</p>

                    <div className="flex gap-2">
                        {canEdit && (
                            <Button
                                onClick={() => {
                                    setEditedVersion(issue.version);
                                    setError(null);
                                    setIsEditing(true);
                                }}
                            >
                                Edit
                            </Button>
                        )}
                        {canDelete && (
                            <Popconfirm
                                title="Delete this issue?"
                                okText="Delete"
                                okButtonProps={{ danger: true }}
                                onConfirm={() =>
                                    run(async () => {
                                        await issueApi.remove(workspaceId, projectId, issue.publicId);
                                        return null;
                                    }, 'Issue deleted.')
                                }
                            >
                                <Button danger loading={isPending}>
                                    Delete
                                </Button>
                            </Popconfirm>
                        )}
                    </div>
                </div>
            )}

            <IssueComments
                workspaceId={workspaceId}
                projectId={projectId}
                issueId={issue.publicId}
                canWrite={canEdit}
                canDeleteAny={canDeleteAnyComment}
                currentUserId={currentUserId}
            />
        </Modal>
    );
}
