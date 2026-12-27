import { ArrowDownOutlined, ArrowUpOutlined, MinusOutlined } from '@ant-design/icons';
import type { ReactNode } from 'react';
import type { IssuePriority } from '../types/issue';

const META: Record<IssuePriority, { label: string; icon: ReactNode; className: string }> = {
    HIGH: { label: 'High', icon: <ArrowUpOutlined />, className: 'bg-rose-50 text-rose-700' },
    MEDIUM: { label: 'Medium', icon: <MinusOutlined />, className: 'bg-amber-50 text-amber-700' },
    LOW: { label: 'Low', icon: <ArrowDownOutlined />, className: 'bg-sky-50 text-sky-700' },
};

/** Icon and word, so priority is not carried by colour alone. */
export default function PriorityBadge({ priority }: { priority: IssuePriority }) {
    const { label, icon, className } = META[priority];
    return (
        <span
            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium leading-none ${className}`}
            title={`${label} priority`}
        >
            <span className="text-[10px]">{icon}</span>
            {label}
        </span>
    );
}
