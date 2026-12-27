import type { IssueStatus, IssueType } from '../types/issue';

export const STATUS_META: Record<IssueStatus, { label: string; dot: string }> = {
    TODO: { label: 'To do', dot: 'bg-slate-400' },
    IN_PROGRESS: { label: 'In progress', dot: 'bg-blue-500' },
    IN_REVIEW: { label: 'In review', dot: 'bg-amber-500' },
    DONE: { label: 'Done', dot: 'bg-emerald-500' },
};

export const TYPE_META: Record<IssueType, { label: string; color: string }> = {
    TASK: { label: 'Task', color: 'blue' },
    BUG: { label: 'Bug', color: 'red' },
    STORY: { label: 'Story', color: 'green' },
};

