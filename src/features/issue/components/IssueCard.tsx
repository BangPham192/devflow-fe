import type {PointerEvent} from 'react';
import {Avatar, Tag, Tooltip} from 'antd';
import {AlignLeftOutlined} from '@ant-design/icons';
import {getInitials} from '../../../utils/initials';
import type {IssueDto} from '../types/issue';
import PriorityBadge from './PriorityBadge';
import {TYPE_META} from './issueStyle';

interface IssueCardProps {
    issue: IssueDto;
    canDrag: boolean;
    /** The empty slot left behind while this card is being dragged. */
    isGhost: boolean;
    /** Plays a short settle animation after a drop. */
    justDropped: boolean;
    onOpen: () => void;
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void;
}

/** A button, so the card can be opened by keyboard; status is then changed in the dialog. */
export default function IssueCard({
                                      issue,
                                      canDrag,
                                      isGhost,
                                      justDropped,
                                      onOpen,
                                      onPointerDown,
                                  }: IssueCardProps) {
    return (
        <button
            type="button"
            data-issue-card
            onPointerDown={canDrag ? onPointerDown : undefined}
            onClick={onOpen}
            className={[
                'w-full select-none rounded-lg border p-3 text-left transition',
                canDrag ? 'cursor-grab' : 'cursor-pointer',
                isGhost
                    ? 'border-dashed border-slate-300 bg-slate-300/50 shadow-none [&>*]:invisible'
                    : 'border-slate-200 bg-white shadow-sm hover:-translate-y-px hover:border-blue-400 hover:shadow-md',
                justDropped ? 'animate-card-drop' : '',
            ].join(' ')}
        >
            <span className="block break-words text-sm font-medium text-slate-800">{issue.title}</span>
            <span className="mt-3 flex flex-wrap items-center gap-1.5">
        <Tag bordered={false} color={TYPE_META[issue.type].color} className="!m-0">
          {TYPE_META[issue.type].label}
        </Tag>
        <PriorityBadge priority={issue.priority}/>
                {issue.description && (
                    <AlignLeftOutlined className="text-slate-400" title="Has a description"/>
                )}
                {issue.assigneeName && (
                    <Tooltip title={issue.assigneeName}>
                        <Avatar size={24} className="!ml-auto !bg-blue-600 !text-xs">
                            {getInitials(issue.assigneeName)}
                        </Avatar>
                    </Tooltip>
                )}
      </span>
        </button>
    );
}
