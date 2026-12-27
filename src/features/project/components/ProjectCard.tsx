import { ArrowRightOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { Card, Typography } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { getWorkspaceAvatarStyle } from '../../../utils/avatarColor';
import { formatRelativeTime } from '../../../utils/relativeTime';
import type { ProjectDto } from '../types/project';
import ProjectCardMenu from './ProjectCardMenu';
import ProjectStatusTag from './ProjectStatusTag';

interface ProjectCardProps {
    workspaceId: string;
    project: ProjectDto;
    canManage: boolean;
    onEdit: () => void;
    onChanged: () => void;
}

export default function ProjectCard({
    workspaceId,
    project,
    canManage,
    onEdit,
    onChanged,
}: ProjectCardProps) {
    const navigate = useNavigate();
    const created = formatRelativeTime(project.createdAt);
    const boardPath = `/workspaces/${workspaceId}/projects/${project.publicId}`;

    return (
        <Card
            size="small"
            hoverable
            onClick={() => navigate(boardPath)}
            style={{ borderTop: `4px solid ${getWorkspaceAvatarStyle(project.name).background}` }}
            className={`h-full !cursor-pointer [&_.ant-card-body]:flex [&_.ant-card-body]:h-full [&_.ant-card-body]:flex-col ${
                project.status === 'ARCHIVED' ? 'bg-slate-50' : ''
            }`}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                    <Link to={boardPath} onClick={(event) => event.stopPropagation()}>
                        <Typography.Text strong ellipsis={{ tooltip: project.name }} className="text-[15px]">
                            {project.name}
                        </Typography.Text>
                    </Link>
                </div>
                {canManage && (
                    // The menu must not open the board.
                    <div onClick={(event) => event.stopPropagation()}>
                        <ProjectCardMenu
                            workspaceId={workspaceId}
                            project={project}
                            onEdit={onEdit}
                            onArchived={onChanged}
                        />
                    </div>
                )}
            </div>

            <div className="mt-1.5">
                <ProjectStatusTag status={project.status} />
            </div>

            <Typography.Paragraph type="secondary" className="!mb-0 !mt-3 text-sm" ellipsis={{ rows: 2 }}>
                {project.description || 'No description yet.'}
            </Typography.Paragraph>

            <div className="mt-auto flex items-center justify-between pt-4 text-xs">
                <span className="inline-flex items-center gap-1 text-slate-400">
                    {created && (
                        <>
                            <ClockCircleOutlined /> Created {created}
                        </>
                    )}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-blue-600">
                    Open board <ArrowRightOutlined />
                </span>
            </div>
        </Card>
    );
}
