import { App as AntdApp, Dropdown, type MenuProps } from 'antd';
import { EditOutlined, InboxOutlined, MoreOutlined } from '@ant-design/icons';
import { useArchiveProject } from '../api/useArchiveProject';
import type { ProjectDto } from '../types/project';

interface ProjectCardMenuProps {
    workspaceId: string;
    project: ProjectDto;
    onEdit: () => void;
    onArchived: () => void;
}

/**
 * Only rendered for OWNER/ADMIN callers — ProjectsPanel decides that, this component
 * assumes it is always allowed to try. No "Restore" item: IProjectController has no
 * restore endpoint yet, so an archived project has nothing to offer here.
 */
export default function ProjectCardMenu({
    workspaceId,
    project,
    onEdit,
    onArchived,
}: ProjectCardMenuProps) {
    const { message, modal } = AntdApp.useApp();
    const { archive, isPending } = useArchiveProject();

    function handleArchive() {
        modal.confirm({
            title: `Archive "${project.name}"?`,
            content: 'The project becomes read-only. It will still be visible under the Archived tab.',
            okText: 'Archive',
            okButtonProps: { danger: true, loading: isPending },
            onOk: async () => {
                const succeeded = await archive(workspaceId, project.publicId);
                if (succeeded) {
                    message.success('Project archived.');
                    onArchived();
                } else {
                    message.error('Could not archive this project.');
                }
            },
        });
    }

    const items: MenuProps['items'] = [
        { key: 'edit', label: 'Edit', icon: <EditOutlined />, onClick: onEdit },
        { type: 'divider' },
        { key: 'archive', label: 'Archive', icon: <InboxOutlined />, danger: true, onClick: handleArchive },
    ];

    return (
        <Dropdown menu={{ items }} trigger={['click']} placement="bottomRight">
            <button
                type="button"
                aria-label="Project actions"
                className="flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                onClick={(event) => event.stopPropagation()}
            >
                <MoreOutlined />
            </button>
        </Dropdown>
    );
}
