import type { ReactNode } from 'react';
import { Alert, Avatar, Button, Empty, Skeleton } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined, FolderOutlined } from '@ant-design/icons';
import { getInitials } from '../../../../utils/initials';
import { useDashboard } from '../../api/useDashboard';
import type { DashboardDailyCount, DashboardDto, DashboardSummary } from '../../types/dashboard';
import { CHART_COLORS } from './chartSetup';
import PerformanceChart from './PerformanceChart';
import ProjectBubbles from './ProjectBubbles';
import WorkloadChart from './WorkloadChart';

const AVATAR_COLORS = ['#4b4e6d', '#5fbf9f', '#f2b84b', '#6a8caf', '#c77d7d'];
const MEMBERS_SHOWN = 4;
const PROJECTS_SHOWN = 5;

function Heading({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
    return (
        <div className="mb-4 flex items-start justify-between gap-2">
            <div>
                <h3 className="m-0 text-lg font-semibold text-[#1f2340]">{title}</h3>
                {subtitle && <div className="text-xs text-slate-400">{subtitle}</div>}
            </div>
            {action}
        </div>
    );
}

function LegendDot({ color, label }: { color: string; label: string }) {
    return (
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
            {label}
        </span>
    );
}

function dayMonth(isoDate: string): string {
    return new Date(`${isoDate}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

function WeekChange({ percent }: { percent: number }) {
    if (percent === 0) {
        return <span className="text-xs text-slate-400">same as last week</span>;
    }
    const up = percent > 0;
    return (
        <>
            <span
                className={`inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-xs font-medium ${
                    up ? 'text-emerald-600' : 'text-rose-600'
                }`}
            >
                {up ? <ArrowUpOutlined /> : <ArrowDownOutlined />} {Math.abs(percent)}%
            </span>
            <span className="text-xs text-slate-400">vs last week</span>
        </>
    );
}

function PerformancePanel({ summary, days }: { summary: DashboardSummary; days: DashboardDailyCount[] }) {
    const thisWeek = days.slice(days.length - 7);
    return (
        <div>
            <Heading title="Team Performance" />
            <div className="flex flex-wrap items-center gap-3">
                <span className="text-4xl font-semibold text-[#1f2340]">{summary.completionRate}%</span>
                <WeekChange percent={summary.weekOverWeekPercent} />
            </div>
            <div className="mb-3 mt-1 text-xs text-slate-400">
                {summary.doneThisWeek} issues completed, {dayMonth(thisWeek[0].date)} – {dayMonth(thisWeek[6].date)}
            </div>
            <PerformanceChart days={days} />
            <div className="mt-2 flex gap-5">
                <LegendDot color={CHART_COLORS.amber} label="Last week" />
                <LegendDot color={CHART_COLORS.mint} label="This week" />
            </div>
        </div>
    );
}

function MembersPanel({ data, onViewMembers }: { data: DashboardDto; onViewMembers: () => void }) {
    const { members } = data;
    return (
        <div>
            <Heading
                title="Team Members"
                action={
                    <Button type="link" size="small" className="!p-0 !text-slate-400" onClick={onViewMembers}>
                        See all
                    </Button>
                }
            />
            <ul className="m-0 flex list-none flex-col gap-4 p-0">
                {members.slice(0, MEMBERS_SHOWN).map((member, index) => (
                    <li key={member.userId} className="flex items-center gap-3">
                        <Avatar size={44} style={{ backgroundColor: AVATAR_COLORS[index % AVATAR_COLORS.length] }}>
                            {getInitials(member.name)}
                        </Avatar>
                        <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-semibold text-[#1f2340]">{member.name}</div>
                            <div className="truncate text-xs text-slate-400">
                                {member.role.charAt(0) + member.role.slice(1).toLowerCase()} · {member.openIssues} Task Open
                            </div>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#1f2340]">
                            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.amber }} />
                            {member.doneIssues} Done
                        </span>
                    </li>
                ))}
                {members.length > MEMBERS_SHOWN && (
                    <li className="text-xs text-slate-400">+{members.length - MEMBERS_SHOWN} more</li>
                )}
            </ul>
        </div>
    );
}

function DashboardContent({ data, onViewMembers }: { data: DashboardDto; onViewMembers: () => void }) {
    const { summary, completedPerDay, members, projects } = data;
    const hasWorkload = members.some((m) => m.openIssues + m.doneIssues > 0);

    return (
        <div className="rounded-3xl bg-[#f2f2f2] p-6 md:p-8">
            <h2 className="mb-6 mt-0 text-3xl font-bold text-[#1f2340]">Dashboard</h2>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
                <PerformancePanel summary={summary} days={completedPerDay} />
                <div className="lg:border-l lg:border-zinc-300 lg:pl-8">
                    <MembersPanel data={data} onViewMembers={onViewMembers} />
                </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 border-t border-zinc-300 pt-8 lg:grid-cols-3 lg:gap-0">
                <div className="lg:pr-8">
                    <Heading title="Task Complete" subtitle="Completion per project" />
                    {projects.length > 0 ? (
                        <ProjectBubbles projects={projects} />
                    ) : (
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No active projects" />
                    )}
                </div>

                <div className="lg:border-l lg:border-zinc-300 lg:px-8">
                    <Heading title="Workload" subtitle="Done and open issues per member" />
                    {hasWorkload ? (
                        <>
                            <WorkloadChart members={members} />
                            <div className="mt-2 flex gap-5">
                                <LegendDot color={CHART_COLORS.mint} label="Done" />
                                <LegendDot color={CHART_COLORS.slate} label="Open" />
                            </div>
                        </>
                    ) : (
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No issues are assigned yet" />
                    )}
                </div>

                <div className="lg:border-l lg:border-zinc-300 lg:pl-8">
                    <Heading title="Project Progress" subtitle={`${summary.doneIssues} of ${summary.totalIssues} issues done`} />
                    {projects.length === 0 ? (
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No active projects" />
                    ) : (
                        <ul className="m-0 flex list-none flex-col p-0">
                            {projects.slice(0, PROJECTS_SHOWN).map((project) => (
                                <li
                                    key={project.projectId}
                                    className="flex items-center gap-3 border-b border-zinc-300 py-3 last:border-b-0"
                                >
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-slate-500">
                                        <FolderOutlined />
                                    </span>
                                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-[#1f2340]">{project.name}</span>
                                    <span
                                        className="shrink-0 rounded-full px-3 py-0.5 text-xs font-semibold text-[#1f4d3d]"
                                        style={{ backgroundColor: '#8fd8bb' }}
                                    >
                                        {project.percent}%
                                    </span>
                                </li>
                            ))}
                            {projects.length > PROJECTS_SHOWN && (
                                <li className="pt-2 text-xs text-slate-400">+{projects.length - PROJECTS_SHOWN} more</li>
                            )}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}

interface WorkspaceDashboardProps {
    workspaceId: string;
    onViewMembers: () => void;
}

/** The workspace's numbers at a glance: GET /api/v1/workspaces/{id}/dashboard. */
export default function WorkspaceDashboard({ workspaceId, onViewMembers }: WorkspaceDashboardProps) {
    const { dashboard, isLoading, error, refetch } = useDashboard(workspaceId);

    if (isLoading && !dashboard) {
        return <Skeleton active paragraph={{ rows: 8 }} />;
    }
    if (error || !dashboard) {
        return (
            <Alert
                type="error"
                showIcon
                message="Could not load the dashboard"
                description={error ?? 'No data was returned.'}
                action={<Button size="small" onClick={refetch}>Retry</Button>}
            />
        );
    }
    return <DashboardContent data={dashboard} onViewMembers={onViewMembers} />;
}
