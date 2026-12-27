import { Bar } from 'react-chartjs-2';
import type { DashboardMemberLoad } from '../../types/dashboard';
import { CHART_COLORS, QUIET_BORDER, QUIET_GRID, TICK_STYLE } from './chartSetup';

const MAX_MEMBERS = 7;

/** Done (bottom) and open (top) issues per member as stacked, rounded bars. */
export default function WorkloadChart({ members }: { members: DashboardMemberLoad[] }) {
    const shown = members.filter((m) => m.openIssues + m.doneIssues > 0).slice(0, MAX_MEMBERS);
    const bar = { borderRadius: 8, borderSkipped: false as const, barThickness: 14 };

    return (
        <div className="h-52">
            <Bar
                data={{
                    labels: shown.map((m) => m.name.split(' ')[0]),
                    datasets: [
                        { label: 'Done', data: shown.map((m) => m.doneIssues), backgroundColor: CHART_COLORS.mint, ...bar },
                        { label: 'Open', data: shown.map((m) => m.openIssues), backgroundColor: CHART_COLORS.slate, ...bar },
                    ],
                }}
                options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: {
                            stacked: true,
                            beginAtZero: true,
                            grid: QUIET_GRID,
                            border: QUIET_BORDER,
                            ticks: { ...TICK_STYLE, precision: 0 },
                        },
                        x: { stacked: true, grid: { display: false }, border: { display: false }, ticks: TICK_STYLE },
                    },
                }}
            />
        </div>
    );
}
