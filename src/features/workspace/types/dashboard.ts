import type { WorkspaceRole } from './workspace';

/** Mirrors com.backend.devflow.dtos.DashboardDto */
export interface DashboardSummary {
    totalIssues: number;
    doneIssues: number;
    /** Whole percent, 0-100. */
    completionRate: number;
    doneThisWeek: number;
    doneLastWeek: number;
    /** Change vs last week in percent; 0 when last week had nothing done. */
    weekOverWeekPercent: number;
}

export interface DashboardDailyCount {
    /** ISO date, yyyy-MM-dd. */
    date: string;
    count: number;
}

export interface DashboardMemberLoad {
    userId: string;
    name: string;
    role: WorkspaceRole;
    openIssues: number;
    doneIssues: number;
}

export interface DashboardProjectProgress {
    projectId: string;
    name: string;
    total: number;
    done: number;
    /** Whole percent, 0-100. */
    percent: number;
}

export interface DashboardDto {
    summary: DashboardSummary;
    /** Always 14 consecutive days, oldest first: the first 7 are last week, the last 7 this week. */
    completedPerDay: DashboardDailyCount[];
    members: DashboardMemberLoad[];
    projects: DashboardProjectProgress[];
}
