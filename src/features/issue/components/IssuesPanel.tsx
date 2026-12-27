import { useState } from 'react';
import { Alert, App as AntdApp, Button, Form, Input, Modal, Segmented, Select, Table, Tag } from 'antd';
import type { TableProps } from 'antd';
import { AppstoreOutlined, BarsOutlined, PlusOutlined } from '@ant-design/icons';
import { useCreateIssue } from '../api/useCreateIssue';
import { useIssues } from '../api/useIssues';
import { ISSUE_PRIORITIES, ISSUE_STATUSES, ISSUE_TYPES } from '../types/issue';
import type {
    AssigneeOption,
    IssueCreateRequest,
    IssueDto,
    IssueFilters,
    IssueStatus,
} from '../types/issue';
import IssueBoard from './IssueBoard';
import IssueModal from './IssueModal';
import PriorityBadge from './PriorityBadge';
import { STATUS_META, TYPE_META } from './issueStyle';

const PAGE_SIZE = 20;
const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

interface IssuesPanelProps {
    workspaceId: string;
    projectId: string;
    /** False for viewers and archived projects. The backend enforces the same rule. */
    canCreate: boolean;
    /** OWNER/ADMIN. Members may delete only the issues they reported. */
    canDeleteAny: boolean;
    currentUserId: string | undefined;
    assignees: AssigneeOption[];
}

export default function IssuesPanel({
    workspaceId,
    projectId,
    canCreate,
    canDeleteAny,
    currentUserId,
    assignees,
}: IssuesPanelProps) {
    const { message } = AntdApp.useApp();
    const [pageIndex, setPageIndex] = useState(0);
    const [filters, setFilters] = useState<IssueFilters>({});
    const [view, setView] = useState<'board' | 'list'>('board');
    /** Bumped after a create or edit so the board reloads. */
    const [version, setVersion] = useState(0);
    // Also loaded while the board is shown, so switching views is instant.
    const { result, isLoading, error, refetch } = useIssues(
        workspaceId,
        projectId,
        pageIndex,
        PAGE_SIZE,
        filters,
    );
    const { create, isPending, error: createError, resetError } = useCreateIssue();
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [selected, setSelected] = useState<IssueDto | null>(null);

    function applyFilters(change: IssueFilters) {
        setFilters((current) => ({ ...current, ...change }));
        setPageIndex(0);
    }

    async function handleCreate(values: IssueCreateRequest) {
        if (await create(workspaceId, projectId, values)) {
            message.success('Issue created.');
            setIsCreateOpen(false);
            setPageIndex(0);
            refetch();
            setVersion((current) => current + 1);
        }
    }

    const columns: TableProps<IssueDto>['columns'] = [
        {
            title: 'Title',
            dataIndex: 'title',
            render: (title: string, issue) => (
                <Button type="link" className="!h-auto !whitespace-normal !p-0 text-left" onClick={() => setSelected(issue)}>
                    {title}
                </Button>
            ),
        },
        {
            title: 'Type',
            dataIndex: 'type',
            width: 90,
            render: (type: IssueDto['type']) => <Tag color={TYPE_META[type].color}>{TYPE_META[type].label}</Tag>,
        },
        {
            title: 'Priority',
            dataIndex: 'priority',
            width: 100,
            render: (priority: IssueDto['priority']) => <PriorityBadge priority={priority} />,
        },
        {
            title: 'Status',
            dataIndex: 'status',
            width: 130,
            render: (status: IssueStatus) => STATUS_META[status].label,
        },
        { title: 'Assignee', dataIndex: 'assigneeName', width: 160, render: (name: string | null) => name ?? '—' },
        { title: 'Reporter', dataIndex: 'reporterName', width: 160 },
    ];

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
                <Segmented
                    value={view}
                    onChange={(next) => setView(next as 'board' | 'list')}
                    options={[
                        { value: 'board', label: 'Board', icon: <AppstoreOutlined /> },
                        { value: 'list', label: 'List', icon: <BarsOutlined /> },
                    ]}
                />
                {/* The board's columns already split by status. */}
                {view === 'list' && <Select
                    aria-label="Filter by status"
                    placeholder="All statuses"
                    allowClear
                    className="w-44"
                    value={filters.status}
                    options={ISSUE_STATUSES.map((value) => ({ value, label: STATUS_META[value].label }))}
                    onChange={(status?: IssueStatus) => applyFilters({ status })}
                />}
                <Select
                    aria-label="Filter by assignee"
                    placeholder="All assignees"
                    allowClear
                    showSearch
                    optionFilterProp="label"
                    className="w-52"
                    value={filters.assigneeId}
                    options={assignees.map((member) => ({ value: member.userId, label: member.username }))}
                    onChange={(assigneeId?: string) => applyFilters({ assigneeId })}
                />
                {canCreate && (
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        className="ml-auto"
                        onClick={() => setIsCreateOpen(true)}
                    >
                        New issue
                    </Button>
                )}
            </div>

            {error && <Alert type="error" message={error} showIcon />}

            {view === 'board' ? (
                <IssueBoard
                    workspaceId={workspaceId}
                    projectId={projectId}
                    assigneeId={filters.assigneeId}
                    canEdit={canCreate}
                    version={version}
                    onOpen={setSelected}
                    onAdd={() => setIsCreateOpen(true)}
                />
            ) : (
                <Table<IssueDto>
                    rowKey="publicId"
                    columns={columns}
                    dataSource={result?.content ?? []}
                    loading={isLoading}
                    scroll={{ x: 640 }}
                    pagination={{
                        current: pageIndex + 1,
                        pageSize: PAGE_SIZE,
                        total: result?.totalElements ?? 0,
                        showSizeChanger: false,
                        hideOnSinglePage: true,
                        onChange: (next) => setPageIndex(next - 1),
                    }}
                />
            )}

            <Modal
                title="New issue"
                open={isCreateOpen}
                onCancel={() => {
                    setIsCreateOpen(false);
                    resetError();
                }}
                footer={null}
                destroyOnClose
            >
                <Form<IssueCreateRequest>
                    layout="vertical"
                    preserve={false}
                    initialValues={{ type: 'TASK', priority: 'MEDIUM' }}
                    onFinish={handleCreate}
                >
                    {createError && <Alert type="error" message={createError} showIcon className="!mb-4" />}
                    <Form.Item
                        name="title"
                        label="Title"
                        rules={[{ required: true, whitespace: true, message: 'Title is required' }, { max: 255 }]}
                    >
                        <Input autoFocus />
                    </Form.Item>
                    <Form.Item name="description" label="Description" rules={[{ max: 10000 }]}>
                        <Input.TextArea rows={4} />
                    </Form.Item>
                    <Form.Item name="type" label="Type">
                        <Select options={toOptions(ISSUE_TYPES)} />
                    </Form.Item>
                    <Form.Item name="priority" label="Priority">
                        <Select options={toOptions(ISSUE_PRIORITIES)} />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" loading={isPending} block>
                        Create issue
                    </Button>
                </Form>
            </Modal>

            {selected && (
                <IssueModal
                    key={selected.publicId}
                    workspaceId={workspaceId}
                    projectId={projectId}
                    issue={selected}
                    assignees={assignees}
                    canEdit={canCreate}
                    canDeleteAnyComment={canDeleteAny}
                    currentUserId={currentUserId}
                    canDelete={canCreate && (canDeleteAny || selected.reporterId === currentUserId)}
                    onClose={() => setSelected(null)}
                    onChanged={(issue) => {
                        setSelected(issue);
                        refetch();
                        setVersion((current) => current + 1);
                    }}
                />
            )}
        </div>
    );
}
