import { useEffect, useRef, useState } from 'react';
import type { PointerEvent, RefObject } from 'react';
import { ISSUE_STATUSES } from '../types/issue';
import type { IssueDto, IssueStatus } from '../types/issue';

const MOUSE_THRESHOLD = 5;
const TOUCH_THRESHOLD = 8;
/** A touch must be held this long before it drags; a quicker swipe still scrolls. */
const LONG_PRESS_MS = 250;
const EDGE = 60;
const SCROLL_STEP = 14;

interface Session {
    issue: IssueDto;
    el: HTMLElement;
    pointerId: number;
    isTouch: boolean;
    startX: number;
    startY: number;
    offsetX: number;
    offsetY: number;
    x: number;
    y: number;
    width: number;
    height: number;
    active: boolean;
    clone: HTMLElement | null;
    timer: number | null;
    raf: number | null;
}

export interface DragState {
    issue: IssueDto;
    height: number;
}

const columnAt = (x: number, y: number): IssueStatus | null => {
    for (const el of document.elementsFromPoint(x, y)) {
        const status = el.closest<HTMLElement>('[data-status]')?.dataset.status;
        if (status && (ISSUE_STATUSES as readonly string[]).includes(status)) return status as IssueStatus;
    }
    return null;
};

/**
 * Pointer-based drag and drop: the card lifts, tilts and follows the pointer, leaving an empty
 * slot behind. Native HTML5 drag cannot animate its preview, and does not work on touch screens.
 */
export function useCardDrag(
    scrollRef: RefObject<HTMLElement>,
    onDrop: (issue: IssueDto, status: IssueStatus) => void,
) {
    const [drag, setDrag] = useState<DragState | null>(null);
    const [target, setTarget] = useState<IssueStatus | null>(null);
    const session = useRef<Session | null>(null);
    const suppressClick = useRef(false);
    const onDropRef = useRef(onDrop);
    onDropRef.current = onDrop;

    function place(s: Session) {
        if (s.clone) s.clone.style.transform = `translate3d(${s.x - s.offsetX}px, ${s.y - s.offsetY}px, 0)`;
    }

    function activate(s: Session) {
        s.active = true;
        const clone = s.el.cloneNode(true) as HTMLElement;
        clone.removeAttribute('data-issue-card');
        Object.assign(clone.style, {
            position: 'fixed',
            left: '0',
            top: '0',
            width: `${s.width}px`,
            margin: '0',
            zIndex: '1000',
            pointerEvents: 'none',
            cursor: 'grabbing',
            boxShadow: '0 12px 28px rgba(15, 23, 42, 0.28)',
            borderColor: '#60a5fa',
            willChange: 'transform',
            // Only the tilt animates; moving with the pointer must not lag.
            transition: 'rotate 0.15s ease-out',
            rotate: '0deg',
        });
        s.clone = clone;
        place(s);
        document.body.appendChild(clone);
        requestAnimationFrame(() => {
            clone.style.rotate = '4deg';
        });
        document.body.style.userSelect = 'none';
        document.body.style.cursor = 'grabbing';
        setDrag({ issue: s.issue, height: s.height });
        scrollLoop(s);
    }

    /** Scrolls the board sideways while the pointer is near its edge. */
    function scrollLoop(s: Session) {
        const tick = () => {
            const area = scrollRef.current;
            if (area && session.current === s) {
                const rect = area.getBoundingClientRect();
                if (s.x < rect.left + EDGE) area.scrollLeft -= SCROLL_STEP;
                else if (s.x > rect.right - EDGE) area.scrollLeft += SCROLL_STEP;
                setTarget(columnAt(s.x, s.y));
                s.raf = requestAnimationFrame(tick);
            }
        };
        s.raf = requestAnimationFrame(tick);
    }

    function finish(commit: boolean) {
        const s = session.current;
        if (!s) return;
        session.current = null;
        window.removeEventListener('pointermove', handleMove);
        window.removeEventListener('pointerup', handleUp);
        window.removeEventListener('pointercancel', handleCancel);
        if (s.timer !== null) window.clearTimeout(s.timer);
        if (s.raf !== null) cancelAnimationFrame(s.raf);
        s.clone?.remove();
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
        if (s.active) {
            // The click that follows the release must not open the issue.
            suppressClick.current = true;
            window.setTimeout(() => {
                suppressClick.current = false;
            }, 0);
            const status = commit ? columnAt(s.x, s.y) : null;
            setDrag(null);
            setTarget(null);
            if (status && status !== s.issue.status) onDropRef.current(s.issue, status);
        }
    }

    function handleMove(event: globalThis.PointerEvent) {
        const s = session.current;
        if (!s || event.pointerId !== s.pointerId) return;
        s.x = event.clientX;
        s.y = event.clientY;
        if (!s.active) {
            const moved = Math.hypot(s.x - s.startX, s.y - s.startY);
            if (s.isTouch) {
                if (moved > TOUCH_THRESHOLD) finish(false); // the user is scrolling
            } else if (moved > MOUSE_THRESHOLD) {
                activate(s);
            }
            return;
        }
        place(s);
    }

    const handleUp = (event: globalThis.PointerEvent) => {
        if (event.pointerId === session.current?.pointerId) finish(true);
    };
    const handleCancel = (event: globalThis.PointerEvent) => {
        if (event.pointerId === session.current?.pointerId) finish(false);
    };

    function onPointerDown(issue: IssueDto, event: PointerEvent<HTMLElement>) {
        if (session.current || (event.pointerType === 'mouse' && event.button !== 0)) return;
        const el = event.currentTarget;
        const rect = el.getBoundingClientRect();
        const s: Session = {
            issue,
            el,
            pointerId: event.pointerId,
            isTouch: event.pointerType !== 'mouse',
            startX: event.clientX,
            startY: event.clientY,
            offsetX: event.clientX - rect.left,
            offsetY: event.clientY - rect.top,
            x: event.clientX,
            y: event.clientY,
            width: rect.width,
            height: rect.height,
            active: false,
            clone: null,
            timer: null,
            raf: null,
        };
        session.current = s;
        if (s.isTouch) {
            s.timer = window.setTimeout(() => {
                if (session.current === s) activate(s);
            }, LONG_PRESS_MS);
        }
        window.addEventListener('pointermove', handleMove);
        window.addEventListener('pointerup', handleUp);
        window.addEventListener('pointercancel', handleCancel);
    }

    // Once a touch drag has started the page must not scroll under the finger.
    useEffect(() => {
        const block = (event: TouchEvent) => {
            if (session.current?.active) event.preventDefault();
        };
        window.addEventListener('touchmove', block, { passive: false });
        return () => {
            window.removeEventListener('touchmove', block);
            finish(false);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return { drag, target, onPointerDown, wasDragged: () => suppressClick.current };
}
