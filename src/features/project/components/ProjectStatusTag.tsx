import { Tag } from 'antd';
import type { ProjectStatus } from '../types/project';

const STATUS_COLOR: Record<ProjectStatus, string> = {
    ACTIVE: 'blue',
    ARCHIVED: 'default',
};

export default function ProjectStatusTag({ status }: { status: ProjectStatus | null }) {
    if (!status) {
        return null;
    }
    return <Tag color={STATUS_COLOR[status]}>{status}</Tag>;
}
