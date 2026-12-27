import {
    ArcElement,
    BarElement,
    CategoryScale,
    Chart as ChartJS,
    Filler,
    Legend,
    LineElement,
    LinearScale,
    PointElement,
    Tooltip,
} from 'chart.js';

// chart.js is tree-shakeable: nothing is drawn unless its parts are registered once.
ChartJS.register(
    ArcElement,
    BarElement,
    CategoryScale,
    LinearScale,
    LineElement,
    PointElement,
    Tooltip,
    Legend,
    Filler,
);

/** Palette of the dashboard mock-up: amber, mint and slate on a light grey surface. */
export const CHART_COLORS = {
    amber: '#f2b84b',
    mint: '#5fbf9f',
    slate: '#4b4e6d',
    grid: '#d4d4d8',
    tick: '#9a9fb2',
};

/** Dotted horizontal grid lines, no axis line, no tick marks: the mock-up's quiet look. */
export const QUIET_GRID = {
    color: CHART_COLORS.grid,
    drawTicks: false,
    tickLength: 8,
} as const;

export const QUIET_BORDER = { display: false, dash: [3, 4] };

export const TICK_STYLE = { color: CHART_COLORS.tick, font: { size: 11 } } as const;
