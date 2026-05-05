'use client';

import {
    ChevronLeft,
    ChevronRight,
    PanelLeftClose,
    PanelLeftOpen,
} from 'lucide-react';
import React, {
    useCallback,
    useEffect,
    useId,
    useRef,
    useState,
} from 'react';

/**
 * ExperimentSidebar
 *
 * Sober, paper-style side panel for simulation/experiment pages.
 * - No rounded corners, no decorative shadows.
 * - Pencil-handwritten typography on titles/labels (`var(--font-pencil)`).
 * - Resizable via right-edge drag handle.
 * - Collapsible to a thin rail (with reopen tab).
 * - Width and collapsed state are persisted in `localStorage` when
 *   `storageKey` is provided.
 *
 * Compose with the static `Section` subcomponent to structure content.
 */

type ExperimentSidebarProps = {
  children: React.ReactNode;
  /** Header label rendered above sections (handwritten font). */
  title?: string;
  /** Initial width in pixels. */
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  /** When set, width and collapsed state are persisted under this key. */
  storageKey?: string;
  /** Side the sidebar is anchored to. Defaults to "left". */
  side?: 'left' | 'right';
  /** Sticky offset (e.g. when there is a sticky header). */
  topOffset?: number | string;
  className?: string;
};

type SectionProps = {
  title?: string;
  children: React.ReactNode;
  /** Hide the bottom separator line. */
  noDivider?: boolean;
  className?: string;
};

function Section({ title, children, noDivider, className }: SectionProps) {
  return (
    <section
      className={className}
      style={{
        padding: 'var(--space-md) var(--space-lg)',
        borderBottom: noDivider
          ? 'none'
          : '1px dashed rgba(30, 58, 95, 0.25)',
      }}
    >
      {title && (
        <h3
          style={{
            margin: 0,
            marginBottom: 'var(--space-sm)',
            fontFamily: 'var(--font-pencil)',
            fontWeight: 700,
            fontSize: '1.05rem',
            letterSpacing: '0.01em',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <span
            aria-hidden
            style={{
              display: 'inline-block',
              width: 14,
              height: 1,
              backgroundColor: 'currentColor',
              opacity: 0.6,
            }}
          />
          {title}
        </h3>
      )}
      <div
        style={{
          fontFamily: 'var(--font-pencil)',
          fontWeight: 400,
          fontSize: '0.95rem',
          lineHeight: 1.55,
          color: 'var(--color-foreground)',
        }}
      >
        {children}
      </div>
    </section>
  );
}

function ExperimentSidebarRoot({
  children,
  title = 'Panneau',
  defaultWidth = 320,
  minWidth = 240,
  maxWidth = 520,
  storageKey,
  side = 'left',
  topOffset = 0,
  className,
}: ExperimentSidebarProps) {
  const [width, setWidth] = useState<number>(defaultWidth);
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [hydrated, setHydrated] = useState(false);
  const draggingRef = useRef(false);
  const labelId = useId();

  // Hydrate persisted state.
  useEffect(() => {
    if (!storageKey) {
      setHydrated(true);
      return;
    }
    try {
      const rawW = localStorage.getItem(`${storageKey}:width`);
      const rawC = localStorage.getItem(`${storageKey}:collapsed`);
      if (rawW) {
        const n = Number(rawW);
        if (Number.isFinite(n)) {
          setWidth(Math.min(maxWidth, Math.max(minWidth, n)));
        }
      }
      if (rawC === '1') setCollapsed(true);
    } catch {
      // ignore storage errors (private mode, quota, etc.)
    }
    setHydrated(true);
  }, [storageKey, minWidth, maxWidth]);

  // Persist on changes.
  useEffect(() => {
    if (!storageKey || !hydrated) return;
    try {
      localStorage.setItem(`${storageKey}:width`, String(Math.round(width)));
    } catch {}
  }, [width, storageKey, hydrated]);

  useEffect(() => {
    if (!storageKey || !hydrated) return;
    try {
      localStorage.setItem(`${storageKey}:collapsed`, collapsed ? '1' : '0');
    } catch {}
  }, [collapsed, storageKey, hydrated]);

  // Drag-to-resize.
  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      draggingRef.current = true;
      const startX = e.clientX;
      const startWidth = width;
      const direction = side === 'left' ? 1 : -1;

      const onMove = (ev: PointerEvent) => {
        if (!draggingRef.current) return;
        const delta = (ev.clientX - startX) * direction;
        const next = Math.min(maxWidth, Math.max(minWidth, startWidth + delta));
        setWidth(next);
      };
      const onUp = () => {
        draggingRef.current = false;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };

      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [width, minWidth, maxWidth, side]
  );

  const onResizeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 32 : 8;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setWidth((w) =>
        Math.min(maxWidth, Math.max(minWidth, w + (side === 'left' ? -step : step)))
      );
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setWidth((w) =>
        Math.min(maxWidth, Math.max(minWidth, w + (side === 'left' ? step : -step)))
      );
    } else if (e.key === 'Home') {
      setWidth(minWidth);
    } else if (e.key === 'End') {
      setWidth(maxWidth);
    }
  };

  const isLeft = side === 'left';
  const borderSide = isLeft ? 'borderRight' : 'borderLeft';

  // Collapsed rail.
  if (collapsed) {
    return (
      <aside
        aria-labelledby={labelId}
        className={className}
        style={{
          width: 36,
          flexShrink: 0,
          alignSelf: 'stretch',
          position: 'sticky',
          top: typeof topOffset === 'number' ? `${topOffset}px` : topOffset,
          height: `calc(100vh - ${
            typeof topOffset === 'number' ? `${topOffset}px` : topOffset
          })`,
          backgroundColor: 'transparent',
          [borderSide]: '1px solid rgba(30, 58, 95, 0.18)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          paddingTop: 'var(--space-md)',
          paddingBottom: 'var(--space-md)',
          gap: 'var(--space-sm)',
        }}
      >
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label="Afficher le panneau"
          title="Afficher le panneau"
          style={{
            border: '1px solid rgba(30, 58, 95, 0.25)',
            background: 'transparent',
            color: 'var(--color-primary)',
            width: 28,
            height: 28,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          {isLeft ? <PanelLeftOpen size={16} /> : <ChevronLeft size={16} />}
        </button>
        <span
          id={labelId}
          style={{
            writingMode: 'vertical-rl',
            transform: isLeft ? 'rotate(180deg)' : 'none',
            fontFamily: 'var(--font-pencil)',
            fontWeight: 700,
            fontSize: '0.85rem',
            color: 'var(--color-primary)',
            letterSpacing: '0.05em',
            marginTop: 'var(--space-sm)',
            opacity: 0.85,
          }}
        >
          {title}
        </span>
      </aside>
    );
  }

  // Full sidebar.
  return (
    <aside
      aria-labelledby={labelId}
      className={className}
      style={{
        width,
        flexShrink: 0,
        alignSelf: 'stretch',
        position: 'sticky',
        top: typeof topOffset === 'number' ? `${topOffset}px` : topOffset,
        maxHeight: `calc(100vh - ${
          typeof topOffset === 'number' ? `${topOffset}px` : topOffset
        })`,
        backgroundColor: 'transparent',
        [borderSide]: '1px solid rgba(30, 58, 95, 0.18)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'var(--space-md) var(--space-lg)',
          borderBottom: '1px solid rgba(30, 58, 95, 0.18)',
        }}
      >
        <h2
          id={labelId}
          style={{
            margin: 0,
            fontFamily: 'var(--font-pencil)',
            fontWeight: 700,
            fontSize: '1.15rem',
            color: 'var(--color-primary)',
            letterSpacing: '0.01em',
          }}
        >
          {title}
        </h2>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label="Masquer le panneau"
          title="Masquer le panneau"
          style={{
            border: '1px solid rgba(30, 58, 95, 0.25)',
            background: 'transparent',
            color: 'var(--color-primary)',
            width: 28,
            height: 28,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          {isLeft ? <PanelLeftClose size={16} /> : <ChevronRight size={16} />}
        </button>
      </header>

      {/* Scrollable content */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
        }}
      >
        {children}
      </div>

      {/* Resize handle */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Redimensionner le panneau"
        aria-valuenow={Math.round(width)}
        aria-valuemin={minWidth}
        aria-valuemax={maxWidth}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onKeyDown={onResizeKeyDown}
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          [isLeft ? 'right' : 'left']: -3,
          width: 6,
          cursor: 'col-resize',
          background: 'transparent',
          touchAction: 'none',
        }}
      />
    </aside>
  );
}

type ExperimentSidebarComponent = typeof ExperimentSidebarRoot & {
  Section: typeof Section;
};

const ExperimentSidebar = ExperimentSidebarRoot as ExperimentSidebarComponent;
ExperimentSidebar.Section = Section;

export default ExperimentSidebar;
export { Section as ExperimentSidebarSection };
