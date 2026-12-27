import { useEffect, useState } from 'react';
import { App as AntdApp, Alert, Button, Empty, Input, Modal, Pagination, Skeleton, Tabs } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useCreateProject } from '../api/useCreateProject';
import { useProjects } from '../api/useProjects';
import { useUpdateProject } from '../api/useUpdateProject';
import type { ProjectDto, ProjectStatus } from '../types/project';
import ProjectCard from './ProjectCard';
import ProjectForm from './ProjectForm';
import type { ProjectFormValues } from './ProjectForm';

const STATUS_TAB_LABEL: Record<ProjectStatus, string> = {
    ACTIVE: 'Active',
    ARCHIVED: 'Archived',
};

/** Debounces free-typed search text so it doesn't fire a request on every keystroke. */
function useDebouncedValue<T>(value: T, delayMs: number): T {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const timeout = setTimeout(() => setDebounced(value), delayMs);
        return () => clearTimeout(timeout);
    }, [value, delayMs]);
    return debounced;
}

interface ProjectsPanelProps {
    workspaceId: string;
    /** OWNER/ADMIN of this workspace — decided by WorkspaceDetailPage from the member list. */
    canManage: boolean;
}

export default function ProjectsPanel({ workspaceId, canManage }: ProjectsPanelProps) {
    const { message } = AntdApp.useApp();
    const { page, isLoading, error, pageRequest, setPageIndex, setStatus, setFilter, refetch } =
        useProjects(workspaceId);
    const { create, isPending: isCreating, error: createError, resetError: resetCreateError } =
        useCreateProject();
    const { update, isPending: isUpdating, error: updateError, resetError: resetUpdateError } =
        useUpdateProject();

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<ProjectDto | null>(null);
    const [searchInput, setSearchInput] = useState('');

    const debouncedSearch = useDebouncedValue(searchInput, 300);
    useEffect(() => {
        setFilter(debouncedSearch);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedSearch]);

    async function handleCreate(values: ProjectFormValues) {
        const created = await create(workspaceId, values);
        if (created) {
            message.success('Project created.');
            setIsCreateOpen(false);
            refetch();
        }
    }

    async function handleUpdate(values: ProjectFormValues) {
        if (!editingProject) {
            return;
        }
        const updated = await update(workspaceId, editingProject.publicId, values);
        if (updated) {
            message.success('Project updated.');
            setEditingProject(null);
            refetch();
        }
    }

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Tabs
                    activeKey={pageRequest.status}
                    onChange={(key) => setStatus(key as ProjectStatus)}
                    items={(['ACTIVE', 'ARCHIVED'] as ProjectStatus[]).map((status) => ({
                        key: status,
                        label: STATUS_TAB_LABEL[status],
                    }))}
                />

                <div className="flex items-center gap-2">
                    <Input.Search
                        placeholder="Search projects..."
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                        allowClear
                        className="w-56"
                    />
                    {canManage && (
                        <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsCreateOpen(true)}>
                            New project
                        </Button>
                    )}
                </div>
            </div>

            {error && <Alert type="error" message={error} showIcon />}

            {isLoading && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map((key) => (
                        <Skeleton key={key} active paragraph={{ rows: 3 }} />
                    ))}
                </div>
            )}

            {!isLoading && page && page.content.length === 0 && (
                <Empty
                    description={
                        pageRequest.status === 'ARCHIVED'
                            ? 'No archived projects.'
                            : canManage
                                ? 'No projects yet. Create the first one to start tracking issues.'
                                : 'No projects yet.'
                    }
                    className="mt-10"
                />
            )}

            {!isLoading && page && page.content.length > 0 && (
                <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {page.content.map((project) => (
                            <ProjectCard
                                key={project.publicId}
                                workspaceId={workspaceId}
                                project={project}
                                canManage={canManage}
                                onEdit={() => setEditingProject(project)}
                                onChanged={refetch}
                            />
                        ))}
                    </div>

                    {page.totalPages > 1 && (
                        <div className="mt-4 flex justify-center">
                            <Pagination
                                current={pageRequest.page + 1}
                                pageSize={pageRequest.pageSize}
                                total={page.totalElements}
                                showSizeChanger={false}
                                onChange={(nextPage) => setPageIndex(nextPage - 1)}
                            />
                        </div>
                    )}
                </>
            )}

            <Modal
                title="New project"
                open={isCreateOpen}
                onCancel={() => {
                    setIsCreateOpen(false);
                    resetCreateError();
                }}
                footer={null}
                destroyOnClose
            >
                <ProjectForm
                    submitLabel="Create project"
                    onSubmit={handleCreate}
                    isPending={isCreating}
                    error={createError}
                    onDismissError={resetCreateError}
                />
            </Modal>

            <Modal
                title="Edit project"
                open={editingProject !== null}
                onCancel={() => {
                    setEditingProject(null);
                    resetUpdateError();
                }}
                footer={null}
                destroyOnClose
            >
                {editingProject && (
                    <ProjectForm
                        initialValues={{ name: editingProject.name, description: editingProject.description ?? '' }}
                        submitLabel="Save changes"
                        onSubmit={handleUpdate}
                        isPending={isUpdating}
                        error={updateError}
                        onDismissError={resetUpdateError}
                    />
                )}
            </Modal>
        </div>
    );
}
