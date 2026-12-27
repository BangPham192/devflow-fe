import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Skeleton } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useIssueBoard } from '../api/useIssueBoard';
import { ISSUE_STATUSES } from '../types/issue';
import type { IssueDto } from '../types/issue';
import IssueCard from './IssueCard';
import { STATUS_META } from './issueStyle';
import { useCardDrag } from './useCardDrag';

interface IssueBoardProps {
    workspaceId: string;
    projectId: string;
    assigneeId: string | undefined;
    canEdit: boolean;
    onOpen: (issue: IssueDto) => void;
    onAdd: () => void;
    /** Changes whenever an issue was created or edited outside the board. */
    version: number;
}

export default function IssueBoard(props: IssueBoardProps) {
    const { workspaceId, projectId, assigneeId, canEdit, onOpen, onAdd, version } = props;
    const { board, isLoading, error, loadMore, move } = useIssueBoard(
        workspaceId,
        projectId,
        assigneeId,
        version,
    );
    const scrollRef = useRef<HTMLDivElement>(null);
    const [droppedId, setDroppedId] = useState<string | null>(null);

    const { drag, target, onPointerDown, wasDragged } = useCardDrag(scrollRef, (issue, status) => {
        setDroppedId(issue.publicId);
        move(issue, status);
    });

    useEffect(() => {
        if (!droppedId) return;
        const timer = window.setTimeout(() => setDroppedId(null), 400);
        return () => window.clearTimeout(timer);
    }, [droppedId]);

    return (
        <div className="flex flex-col gap-3">
            {error && <Alert type="error" message={error} showIcon />}
            <div ref={scrollRef} className="flex items-start gap-4 overflow-x-auto pb-4">
                {ISSUE_STATUSES.map((status) => {
                    const { issues, total } = board[status];
                    const isDropTarget = drag !== null && target === status && drag.issue.status !== status;
                    return (
                        <section
                            key={status}
                            data-status={status}
                            aria-label={STATUS_META[status].label}
                            className={`flex w-72 min-w-[17rem] flex-1 flex-col gap-2 rounded-xl p-3 transition-colors duration-150 ${
                                isDropTarget ? 'bg-blue-100' : 'bg-slate-200/70'
                            }`}
                        >
                            <h3 className="m-0 flex items-center gap-2 px-1 text-sm font-semibold text-slate-700">
                                <span className={`h-2.5 w-2.5 rounded-full ${STATUS_META[status].dot}`} />
                                {STATUS_META[status].label}
                                <span className="ml-auto rounded-full bg-white px-2 text-xs text-slate-500">{total}</span>
                            </h3>

                            {isLoading ? (
                                <Skeleton active paragraph={{ rows: 2 }} />
                            ) : (
                                issues.map((issue) => (
                                    <IssueCard
                                        key={issue.publicId}
                                        issue={issue}
                                        canDrag={canEdit}
                                        isGhost={drag?.issue.publicId === issue.publicId}
                                        justDropped={droppedId === issue.publicId}
                                        onOpen={() => {
                                            if (!wasDragged()) onOpen(issue);
                                        }}
                                        onPointerDown={(event) => onPointerDown(issue, event)}
                                    />
                                ))
                            )}

                            {/* Where the dragged card will land. */}
                            {isDropTarget && drag && (
                                <div
                                    style={{ height: drag.height }}
                                    className="animate-slot-in rounded-lg border-2 border-dashed border-blue-400 bg-blue-200/60"
                                />
                            )}

                            {!isLoading && issues.length === 0 && !isDropTarget && (
                                <p className="m-0 rounded-lg border border-dashed border-slate-300 py-6 text-center text-xs text-slate-400">
                                    {canEdit ? 'Drop issues here' : 'No issues'}
                                </p>
                            )}

                            {issues.length < total && (
                                <Button type="text" size="small" onClick={() => loadMore(status)}>
                                    Show more
                                </Button>
                            )}

                            {/* New issues always start as TODO. */}
                            {canEdit && status === 'TODO' && (
                                <Button type="text" icon={<PlusOutlined />} className="!justify-start" onClick={onAdd}>
                                    Add an issue
                                </Button>
                            )}
                        </section>
                    );
                })}
            </div>
        </div>
    );
}
