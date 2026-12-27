import { Line } from 'react-chartjs-2';
import type { DashboardDailyCount } from '../../types/dashboard';
import { CHART_COLORS, QUIET_BORDER, QUIET_GRID, TICK_STYLE } from './chartSetup';

const DAYS = 7;

function weekday(isoDate: string): string {
    // Parsed as local midnight; `new Date('yyyy-MM-dd')` would be UTC and can show the previous day.
    return new Date(`${isoDate}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
}

/** Issues completed per day: this week drawn over last week. */
export default function PerformanceChart({ days }: { days: DashboardDailyCount[] }) {
    const lastWeek = days.slice(0, DAYS);
    const thisWeek = days.slice(DAYS);

    return (
        <div className="h-52">
            <Line
                data={{
                    labels: thisWeek.map((d) => weekday(d.date)),
                    datasets: [
                        {
                            label: 'Last week',
                            data: lastWeek.map((d) => d.count),
                            borderColor: CHART_COLORS.amber,
                            borderWidth: 2,
                            tension: 0.4,
                            pointRadius: 0,
                            pointHoverRadius: 4,
                        },
                        {
                            label: 'This week',
                            data: thisWeek.map((d) => d.count),
                            borderColor: CHART_COLORS.mint,
                            borderWidth: 2,
                            tension: 0.4,
                            pointRadius: 0,
                            pointHoverRadius: 4,
                        },
                    ],
                }}
                options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: { mode: 'index', intersect: false },
                    plugins: { legend: { display: false } },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: QUIET_GRID,
                            border: QUIET_BORDER,
                            ticks: { display: false, precision: 0 },
                        },
                        x: { grid: { display: false }, border: { display: false }, ticks: TICK_STYLE },
                    },
                }}
            />
        </div>
    );
}
