import React from 'react';

interface FragmentMiniTreeProps {
  label: string;
  root: number | null;
  left: number | null;
  right: number | null;
  isMain?: boolean;
  isActive?: boolean;
  isMerged?: boolean;
  isError?: boolean;
  compact?: boolean;
}

export const FragmentMiniTree: React.FC<FragmentMiniTreeProps> = ({
  label,
  root,
  left,
  right,
  isMain = false,
  isActive = false,
  isMerged = false,
  isError = false,
  compact = false,
}) => {
  const hasRoot = root !== null && !Number.isNaN(root);
  const hasLeft = left !== null && !Number.isNaN(left);
  const hasRight = right !== null && !Number.isNaN(right);

  const svgWidth = compact ? 110 : 140;
  const svgHeight = compact ? 84 : 102;
  const rootX = svgWidth / 2;
  const rootY = compact ? 22 : 26;
  const childY = compact ? 64 : 76;
  const leftX = svgWidth / 2 - (compact ? 28 : 36);
  const rightX = svgWidth / 2 + (compact ? 28 : 36);
  const r = compact ? 13 : 16;

  let borderClass = 'border-[var(--border-subtle)] bg-[var(--bg-panel)]';
  if (isError) {
    borderClass = 'border-red-500/60 bg-red-500/5';
  } else if (isActive) {
    borderClass = 'border-violet-500 bg-violet-500/10 ring-1 ring-violet-500/30';
  } else if (isMain) {
    borderClass = 'border-violet-500/60 bg-violet-500/10';
  } else if (isMerged) {
    borderClass = 'border-emerald-500/40 bg-emerald-500/5';
  }

  return (
    <div
      className={`relative flex flex-col items-center rounded-xl border p-2.5 transition-all ${borderClass}`}
    >
      <div className="mb-1 flex w-full items-center justify-between gap-1">
        <span className="font-mono text-[11px] font-semibold text-[var(--text-primary)]">
          {label}
        </span>
        {isMain && (
          <span className="rounded bg-violet-500/20 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-violet-300">
            Main
          </span>
        )}
        {!isMain && isMerged && (
          <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-emerald-400">
            Merged
          </span>
        )}
        {isError && (
          <span className="rounded bg-red-500/20 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-red-400">
            Issue
          </span>
        )}
      </div>

      <svg width={svgWidth} height={svgHeight} className="overflow-visible">
        {/* Left Edge */}
        {hasRoot && hasLeft && (
          <line
            x1={rootX}
            y1={rootY}
            x2={leftX}
            y2={childY}
            stroke="currentColor"
            className="text-[var(--text-secondary)] opacity-50"
            strokeWidth={1.75}
          />
        )}
        {/* Right Edge */}
        {hasRoot && hasRight && (
          <line
            x1={rootX}
            y1={rootY}
            x2={rightX}
            y2={childY}
            stroke="currentColor"
            className="text-[var(--text-secondary)] opacity-50"
            strokeWidth={1.75}
          />
        )}

        {/* Root Node */}
        <g>
          <circle
            cx={rootX}
            cy={rootY}
            r={r}
            className={
              isError
                ? 'fill-red-500/20 stroke-red-400'
                : isMain
                  ? 'fill-violet-600/30 stroke-violet-400'
                  : 'fill-[var(--bg-surface)] stroke-[var(--border-strong)]'
            }
            strokeWidth={1.75}
          />
          <text
            x={rootX}
            y={rootY}
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-[var(--text-primary)] font-mono text-[11px] font-semibold"
          >
            {hasRoot ? root : '?'}
          </text>
        </g>

        {/* Left Node */}
        {hasLeft && (
          <g>
            <circle
              cx={leftX}
              cy={childY}
              r={r}
              className="fill-[var(--bg-surface)] stroke-[var(--border-strong)]"
              strokeWidth={1.5}
            />
            <text
              x={leftX}
              y={childY}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-[var(--text-primary)] font-mono text-[11px] font-medium"
            >
              {left}
            </text>
          </g>
        )}

        {/* Right Node */}
        {hasRight && (
          <g>
            <circle
              cx={rightX}
              cy={childY}
              r={r}
              className="fill-[var(--bg-surface)] stroke-[var(--border-strong)]"
              strokeWidth={1.5}
            />
            <text
              x={rightX}
              y={childY}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-[var(--text-primary)] font-mono text-[11px] font-medium"
            >
              {right}
            </text>
          </g>
        )}
      </svg>

      {isMain && !compact && (
        <span className="mt-1 text-[9px] font-semibold tracking-wider text-violet-400">
          MAIN FRAGMENT IDENTIFIED
        </span>
      )}
    </div>
  );
};
