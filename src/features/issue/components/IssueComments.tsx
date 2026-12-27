import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Input, Popconfirm, Spin } from 'antd';
import { toErrorMessage } from '../../../services/httpClient';
import { formatRelativeTime } from '../../../utils/relativeTime';
import { issueCommentApi } from '../api/issueCommentApi';
import type { IssueCommentDto } from '../types/issue';

const PAGE_SIZE = 20;
const MAX_LENGTH = 5000;

interface IssueCommentsProps {
    workspaceId: string;
    projectId: string;
    issueId: string;
    canWrite: boolean;
    /** OWNER/ADMIN. Others may delete only their own comments. */
    canDeleteAny: boolean;
    currentUserId: string | undefined;
}

export default function IssueComments({
    workspaceId,
    projectId,
    issueId,
    canWrite,
    canDeleteAny,
    currentUserId,
}: IssueCommentsProps) {
    const api = useMemo(
        () => issueCommentApi(workspaceId, projectId, issueId),
        [workspaceId, projectId, issueId],
    );
    const [comments, setComments] = useState<IssueCommentDto[]>([]);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [draft, setDraft] = useState('');
    const [editing, setEditing] = useState<{ id: string; body: string } | null>(null);

    useEffect(() => {
        let isStale = false;
        api
            .list(0, PAGE_SIZE)
            .then((result) => {
                if (isStale) return;
                setComments(result.content);
                setTotal(result.totalElements);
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
    }, [api]);

    async function run(action: () => Promise<void>) {
        setIsPending(true);
        setError(null);
        try {
            await action();
        } catch (caught) {
            setError(
                toErrorMessage(caught, {
                    403: 'You are not allowed to do this.',
                    404: 'This comment or issue no longer exists.',
                    409: 'This project is archived.',
                }),
            );
        } finally {
            setIsPending(false);
        }
    }

    /** Appends older comments, skipping any already shown. */
    const loadOlder = () =>
        run(async () => {
            const result = await api.list(Math.floor(comments.length / PAGE_SIZE), PAGE_SIZE);
            setComments((current) => {
                const shown = new Set(current.map((comment) => comment.publicId));
                return [...current, ...result.content.filter((comment) => !shown.has(comment.publicId))];
            });
            setTotal(result.totalElements);
        });

    const add = () =>
        run(async () => {
            const created = await api.add(draft);
            setComments((current) => [created, ...current]);
            setTotal((count) => count + 1);
            setDraft('');
        });

    const save = (id: string, body: string) =>
        run(async () => {
            const updated = await api.update(id, body);
            setComments((current) => current.map((c) => (c.publicId === id ? updated : c)));
            setEditing(null);
        });

    const remove = (id: string) =>
        run(async () => {
            await api.remove(id);
            setComments((current) => current.filter((c) => c.publicId !== id));
            setTotal((count) => count - 1);
        });

    return (
        <section className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-4">
            <h3 className="m-0 text-base font-medium">Comments ({total})</h3>
            {error && <Alert type="error" message={error} showIcon />}

            {canWrite && (
                <div className="flex flex-col items-end gap-2">
                    <Input.TextArea
                        aria-label="New comment"
                        placeholder="Add a comment..."
                        rows={3}
                        maxLength={MAX_LENGTH}
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                    />
                    <Button type="primary" disabled={!draft.trim()} loading={isPending} onClick={add}>
                        Comment
                    </Button>
                </div>
            )}

            {isLoading && <Spin />}

            {comments.map((comment) => {
                const isOwn = comment.authorId === currentUserId;
                return (
                    <article key={comment.publicId} className="rounded-lg border border-slate-200 p-3">
                        <div className="text-xs text-slate-500">
                            <strong>{comment.authorName ?? 'unknown'}</strong>{' '}
                            {formatRelativeTime(comment.createdAt)}
                            {comment.updatedAt !== comment.createdAt && ' (edited)'}
                        </div>

                        {editing?.id === comment.publicId ? (
                            <div className="mt-2 flex flex-col gap-2">
                                <Input.TextArea
                                    aria-label="Edit comment"
                                    rows={3}
                                    maxLength={MAX_LENGTH}
                                    value={editing.body}
                                    onChange={(event) => setEditing({ id: editing.id, body: event.target.value })}
                                />
                                <div className="flex gap-2">
                                    <Button
                                        type="primary"
                                        size="small"
                                        disabled={!editing.body.trim()}
                                        loading={isPending}
                                        onClick={() => save(editing.id, editing.body)}
                                    >
                                        Save
                                    </Button>
                                    <Button size="small" onClick={() => setEditing(null)}>
                                        Cancel
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <p className="mb-0 mt-1 whitespace-pre-wrap">{comment.body}</p>
                        )}

                        {canWrite && editing?.id !== comment.publicId && (isOwn || canDeleteAny) && (
                            <div className="mt-1 flex gap-3">
                                {isOwn && (
                                    <Button
                                        type="link"
                                        size="small"
                                        className="!p-0"
                                        onClick={() => setEditing({ id: comment.publicId, body: comment.body })}
                                    >
                                        Edit
                                    </Button>
                                )}
                                <Popconfirm
                                    title="Delete this comment?"
                                    okText="Delete"
                                    okButtonProps={{ danger: true }}
                                    onConfirm={() => remove(comment.publicId)}
                                >
                                    <Button type="link" size="small" danger className="!p-0">
                                        Delete
                                    </Button>
                                </Popconfirm>
                            </div>
                        )}
                    </article>
                );
            })}

            {comments.length < total && (
                <Button loading={isPending} onClick={loadOlder}>
                    Show older comments
                </Button>
            )}
        </section>
    );
}
