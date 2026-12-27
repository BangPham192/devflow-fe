import type { DashboardProjectProgress } from '../../types/dashboard';
import { CHART_COLORS } from './chartSetup';

/** Where each bubble sits in a 260x220 box; they overlap on purpose, like the mock-up. */
const SLOTS = [
    { left: 56, top: 0, color: CHART_COLORS.slate },
    { left: 0, top: 96, color: CHART_COLORS.mint },
    { left: 112, top: 52, color: CHART_COLORS.amber },
];

function sizeFor(percent: number): number {
    return Math.round(84 + percent * 0.7);
}

/** Completion of up to three projects as overlapping circles; the bigger, the more done. */
export default function ProjectBubbles({ projects }: { projects: DashboardProjectProgress[] }) {
    const shown = projects.slice(0, SLOTS.length);

    return (
        <div className="relative mx-auto h-56 w-72">
            {shown.map((project, index) => {
                const slot = SLOTS[index];
                const size = sizeFor(project.percent);
                return (
                    <div
                        key={project.projectId}
                        title={`${project.name}: ${project.done} of ${project.total} done`}
                        className="absolute flex flex-col items-center justify-center rounded-full text-center text-white"
                        style={{
                            left: slot.left,
                            top: slot.top,
                            width: size,
                            height: size,
                            backgroundColor: slot.color,
                            outline: `1px solid ${slot.color}`,
                            outlineOffset: 4,
                            zIndex: index + 1,
                        }}
                    >
                        <span className="text-xl font-medium leading-tight">{project.percent}%</span>
                        <span className="max-w-[80%] truncate text-[11px] leading-tight opacity-90">{project.name}</span>
                    </div>
                );
            })}
        </div>
    );
}
