import React, { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  Check,
  PanelRightClose,
  Terminal,
  X,
} from 'lucide-react';
import { FailureDetail, SimulationStep } from '../types/treecraft';

interface ExecutionLogPanelProps {
  steps: SimulationStep[];
  currentStepIndex: number;
  hasStarted: boolean;
  failure: FailureDetail | null;
  onSelectStep: (index: number) => void;
  onCollapse?: () => void;
}

export const ExecutionLogPanel: React.FC<ExecutionLogPanelProps> = ({
  steps,
  currentStepIndex,
  hasStarted,
  failure,
  onSelectStep,
  onCollapse,
}) => {
  const activeItemRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (activeItemRef.current) {
      activeItemRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [currentStepIndex]);

  return (
    <aside className="flex h-full flex-col bg-[var(--bg-panel)]">
      {/* Header */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-3.5">
        <div className="flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-violet-400" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
            Algorithm Execution
          </span>
        </div>

        <div className="flex items-center gap-2">
          {hasStarted && steps.length > 0 && (
            <span className="font-mono text-[10px] tabular-nums text-[var(--text-secondary)]">
              {String(currentStepIndex + 1).padStart(2, '0')}/
              {String(steps.length).padStart(2, '0')}
            </span>
          )}
          {onCollapse && (
            <button
              type="button"
              onClick={onCollapse}
              title="Collapse Execution Console"
              className="hidden h-7 w-7 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] lg:flex"
            >
              <PanelRightClose className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Developer Console Timeline */}
      <div className="flex-1 overflow-y-auto p-3.5">
        {!hasStarted ? (
          <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] px-4 py-8 text-center">
            <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] tracking-wider text-[var(--text-secondary)]">
              CONSOLE READY
            </span>
            <p className="mt-3 text-xs font-medium text-[var(--text-primary)]">
              Awaiting execution trace
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
              Click <span className="font-semibold text-[var(--text-primary)]">Reconstruct Tree</span>{' '}
              to stream each step of root detection, leaf matching, and BST validation.
            </p>
          </div>
        ) : (
          <div className="relative space-y-1">
            {/* Vertical timeline hairline */}
            <div
              aria-hidden="true"
              className="absolute bottom-4 left-[13px] top-4 w-px bg-[var(--border-subtle)]"
            />

            {steps.map((step, idx) => {
              const { logEntry } = step;
              const isPast = idx < currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              const isPending = idx > currentStepIndex;

              const isErrorState =
                (isCurrent || isPast) &&
                (step.phase === 'error' || logEntry.status === 'error');
              const isFinalSuccess = isCurrent && step.phase === 'success';
              const isWarning = (isPast || isCurrent) && logEntry.status === 'warning';

              let dotElement: React.ReactNode;
              let stateLabel = 'PENDING';
              let stateBadgeClass = 'text-[var(--text-muted)]';

              if (isErrorState) {
                dotElement = (
                  <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-red-500/60 bg-red-500/20 text-red-400">
                    <X className="h-2.5 w-2.5" />
                  </span>
                );
                stateLabel = 'FAILED';
                stateBadgeClass = 'text-red-400';
              } else if (isFinalSuccess || (isPast && !isWarning)) {
                dotElement = (
                  <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-emerald-500/50 bg-emerald-500/20 text-emerald-400">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                );
                stateLabel = 'DONE';
                stateBadgeClass = 'text-emerald-400';
              } else if (isWarning) {
                dotElement = (
                  <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-amber-500/50 bg-amber-500/20 text-amber-400">
                    <AlertTriangle className="h-2.5 w-2.5" />
                  </span>
                );
                stateLabel = isCurrent ? 'DEFER' : 'DEFERRED';
                stateBadgeClass = 'text-amber-400';
              } else if (isCurrent) {
                dotElement = (
                  <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-violet-400 bg-violet-500/25">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-violet-400" />
                  </span>
                );
                stateLabel = 'RUNNING';
                stateBadgeClass = 'text-violet-300';
              } else {
                dotElement = (
                  <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-panel)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--text-muted)]/50" />
                  </span>
                );
              }

              return (
                <button
                  key={step.stepNumber}
                  ref={isCurrent ? activeItemRef : null}
                  type="button"
                  onClick={() => onSelectStep(idx)}
                  className={`relative flex w-full items-start gap-2.5 rounded-xl border px-2 py-2 text-left transition-all ${
                    isCurrent
                      ? isErrorState
                        ? 'border-red-500/45 bg-red-500/10'
                        : isFinalSuccess
                          ? 'border-emerald-500/40 bg-emerald-500/10'
                          : 'border-violet-500/45 bg-violet-500/10'
                      : isPending
                        ? 'border-transparent opacity-55 hover:bg-[var(--bg-surface)]/40 hover:opacity-85'
                        : 'border-transparent hover:bg-[var(--bg-surface)]/60'
                  }`}
                >
                  {dotElement}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold tabular-nums text-[var(--text-secondary)]">
                        {String(logEntry.stepNumber).padStart(2, '0')}
                      </span>
                      <span
                        className={`font-mono text-[9px] font-semibold tracking-wider ${stateBadgeClass}`}
                      >
                        {stateLabel}
                      </span>
                    </div>
                    <p
                      className={`mt-0.5 text-xs leading-snug ${
                        isCurrent
                          ? 'font-semibold text-[var(--text-primary)]'
                          : 'font-medium text-[var(--text-primary)]/85'
                      }`}
                    >
                      {logEntry.message}
                    </p>
                    {!isPending && logEntry.detail && (
                      <p className="mt-0.5 truncate font-mono text-[10px] text-[var(--text-secondary)]">
                        {logEntry.detail}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Inline Failure Hint */}
      {hasStarted && failure && steps[currentStepIndex]?.phase === 'error' && (
        <div className="shrink-0 border-t border-red-500/30 bg-red-500/10 p-3">
          <p className="text-[11px] font-semibold text-red-300">{failure.title}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-red-200/80">
            {failure.suggestion}
          </p>
        </div>
      )}
    </aside>
  );
};
