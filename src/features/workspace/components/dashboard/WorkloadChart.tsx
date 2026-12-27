import type { ScriptableContext } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { DashboardMemberLoad } from '../../types/dashboard';
import { CHART_COLORS, QUIET_BORDER, QUIET_GRID, TICK_STYLE } from './chartSetup';

const MAX_MEMBERS = 7;
const RADIUS = 8;

/**
 * Each bar is one pill split into two colours: only the outer ends are rounded and the two
 * segments meet flat. A segment that has no neighbour (the other count is 0) is a full pill.
 */
function pillRadius(isBottom: boolean, neighbour: number[]) {
    return (context: ScriptableContext<'bar'>) =>
        neighbour[context.dataIndex] > 0
            ? isBottom
                ? { topLeft: 0, topRight: 0, bottomLeft: RADIUS, bottomRight: RADIUS }
                : { topLeft: RADIUS, topRight: RADIUS, bottomLeft: 0, bottomRight: 0 }
            : RADIUS;
}

/** Done (bottom) and open (top) issues per member as stacked pills. */
export default function WorkloadChart({ members }: { members: DashboardMemberLoad[] }) {
    const shown = members.filter((m) => m.openIssues + m.doneIssues > 0).slice(0, MAX_MEMBERS);
    const done = shown.map((m) => m.doneIssues);
    const open = shown.map((m) => m.openIssues);
    const bar = { borderSkipped: false as const, barThickness: 14 };

    return (
        <div className="h-52">
            <Bar
                data={{
                    labels: shown.map((m) => m.name.split(' ')[0]),
                    datasets: [
                        {
                            label: 'Done',
                            data: done,
                            backgroundColor: CHART_COLORS.mint,
                            borderRadius: pillRadius(true, open),
                            ...bar,
                        },
                        {
                            label: 'Open',
                            data: open,
                            backgroundColor: CHART_COLORS.slate,
                            borderRadius: pillRadius(false, done),
                            ...bar,
                        },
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
