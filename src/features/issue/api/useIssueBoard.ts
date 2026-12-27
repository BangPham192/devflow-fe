import { useEffect, useRef, useState } from 'react';
import { toErrorMessage } from '../../../services/httpClient';
import { ISSUE_STATUSES } from '../types/issue';
import type { IssueDto, IssueStatus } from '../types/issue';
import { issueApi } from './issueApi';

const PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

interface Column {
    issues: IssueDto[];
    total: number;
}

type Board = Record<IssueStatus, Column>;

const emptyBoard = (): Board => ({
    TODO: { issues: [], total: 0 },
    IN_PROGRESS: { issues: [], total: 0 },
    IN_REVIEW: { issues: [], total: 0 },
    DONE: { issues: [], total: 0 },
});

/** Same order as the API, so a moved card does not jump after a reload. */
const newestFirst = (a: IssueDto, b: IssueDto) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '');

/** One paginated list per status. */
export function useIssueBoard(
    workspaceId: string,
    projectId: string,
    assigneeId: string | undefined,
    version = 0,
) {
    const [board, setBoard] = useState<Board>(emptyBoard);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadToken, setReloadToken] = useState(0);
    const boardRef = useRef(board);
    boardRef.current = board;

    useEffect(() => {
        let isStale = false;
        setError(null);
        Promise.all(
            ISSUE_STATUSES.map((status) => {
                // Keep the cards already expanded with "Show more".
                const size = Math.min(Math.max(boardRef.current[status].issues.length, PAGE_SIZE), MAX_PAGE_SIZE);
                return issueApi.list(workspaceId, projectId, 0, size, { status, assigneeId });
            }),
        )
            .then((pages) => {
                if (isStale) return;
                const next = emptyBoard();
                ISSUE_STATUSES.forEach((status, index) => {
                    next[status] = { issues: pages[index].content, total: pages[index].totalElements };
                });
                setBoard(next);
            })
            .catch((caught) => {
                if (!isStale) setError(toErrorMessage(caught));
            })
            .finally(() => {
                if (!isStale) setIsLoading(false);
            });
        return () => {
            isStale = true;
        };
    }, [workspaceId, projectId, assigneeId, version, reloadToken]);

    const reload = () => setReloadToken((token) => token + 1);

    async function loadMore(status: IssueStatus) {
        const page = Math.floor(board[status].issues.length / PAGE_SIZE);
        try {
            const result = await issueApi.list(workspaceId, projectId, page, PAGE_SIZE, { status, assigneeId });
            setBoard((current) => {
                const shown = new Set(current[status].issues.map((issue) => issue.publicId));
                const issues = [
                    ...current[status].issues,
                    ...result.content.filter((issue) => !shown.has(issue.publicId)),
                ];
                return { ...current, [status]: { issues, total: result.totalElements } };
            });
        } catch (caught) {
            setError(toErrorMessage(caught));
        }
    }

    /** Moves the card at once and restores the server's state if the change is rejected. */
    async function move(issue: IssueDto, status: IssueStatus) {
        if (issue.status === status) return;
        setError(null);
        setBoard((current) => ({
            ...current,
            [issue.status]: {
                issues: current[issue.status].issues.filter((other) => other.publicId !== issue.publicId),
                total: current[issue.status].total - 1,
            },
            [status]: {
                issues: [...current[status].issues, { ...issue, status }].sort(newestFirst),
                total: current[status].total + 1,
            },
        }));
        try {
            await issueApi.changeStatus(workspaceId, projectId, issue.publicId, status);
            reload();
        } catch (caught) {
            reload();
            setError(toErrorMessage(caught, { 403: 'You are not allowed to move issues.' }));
        }
    }

    return { board, isLoading, error, reload, loadMore, move };
}
