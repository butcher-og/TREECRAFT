import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertOctagon,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Pause,
  Play,
  RotateCcw,
  Route,
  ShieldCheck,
} from 'lucide-react';
import {
  AlgorithmReport,
  ReconstructionResult,
  TraversalType,
} from '../types/treecraft';

interface ResultsAndAnalysisProps {
  result: ReconstructionResult;
  simulationCompleted: boolean;
  isAtErrorStep: boolean;
  traversalType: TraversalType;
  traversalPlaying: boolean;
  traversalCursor: number;
  onSelectTraversal: (type: TraversalType) => void;
  onToggleTraversalPlay: () => void;
  onResetTraversal: () => void;
}

const TRAVERSAL_META: Record<
  TraversalType,
  { label: string; rule: string; explanation: string }
> = {
  inorder: {
    label: 'Inorder',
    rule: 'Left → Root → Right',
    explanation:
      'Because every BST satisfies Left < Root < Right, inorder traversal always outputs node values in strictly ascending sorted order.',
  },
  preorder: {
    label: 'Preorder',
    rule: 'Root → Left → Right',
    explanation:
      'Processes each parent before descending into its left and right subtrees—ideal for capturing structural hierarchy.',
  },
  postorder: {
    label: 'Postorder',
    rule: 'Left → Right → Root',
    explanation:
      'Evaluates both child subtrees prior to visiting the root—standard for bottom-up tree computations.',
  },
};

export const ResultsAndAnalysis: React.FC<ResultsAndAnalysisProps> = ({
  result,
  simulationCompleted,
  isAtErrorStep,
  traversalType,
  traversalPlaying,
  traversalCursor,
  onSelectTraversal,
  onToggleTraversalPlay,
  onResetTraversal,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopySequence = (seq: number[]) => {
    navigator.clipboard.writeText(seq.join(' '));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadReport = () => {
    const report: AlgorithmReport = {
      generatedAt: new Date().toISOString(),
      originalFragments: result.parsedFragments.map((f) => ({
        label: f.label,
        root: f.root,
        left: f.left,
        right: f.right,
      })),
      mainRoot: result.mainRoot,
      mainFragment: result.mainFragmentLabel,
      mergeSequence: result.mergeSequence,
      validationStatus: result.valid ? 'PASSED' : 'FAILED',
      failureReason: result.failure ? result.failure.explanation : null,
      finalTree: result.finalTree,
      traversals: result.traversals,
      statistics: result.stats,
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `treecraft-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Failure Diagnostic View
  if (!result.valid && result.failure && isAtErrorStep) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-5 rounded-2xl border border-red-500/35 bg-red-500/[0.04] p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-500/40 bg-red-500/15 text-red-400">
              <AlertOctagon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-red-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-red-300">
                  {result.failure.code.replace(/_/g, ' ')}
                </span>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  {result.failure.title}
                </h3>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {result.failure.explanation}
              </p>
              <div className="mt-3 rounded-xl border border-red-500/20 bg-[var(--bg-panel)] px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-red-300">Suggested Fix: </span>
                <span className="text-[var(--text-secondary)]">{result.failure.suggestion}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadReport}
            className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Report</span>
          </button>
        </div>
      </motion.section>
    );
  }

  if (!result.valid || !simulationCompleted) {
    return null;
  }

  const activeSequence = result.traversals[traversalType];
  const meta = TRAVERSAL_META[traversalType];

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mt-5 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-panel)] shadow-xl"
    >
      {/* Top Success Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-gradient-to-r from-emerald-500/[0.07] via-transparent to-transparent px-5 py-4">
        <div className="flex items-center gap-3">
          <motion.div
            initial={{ scale: 0.7 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
          >
            <CheckCircle2 className="h-5 w-5" />
          </motion.div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-sm font-semibold tracking-tight text-[var(--text-primary)] sm:text-base">
                Tree Successfully Reconstructed
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                <ShieldCheck className="h-3 w-3" />
                BST Validation Passed
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
              Merge order: {result.mergeSequence.join(' → ')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleCopySequence(activeSequence)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                <span>Copy {meta.label}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownloadReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-violet-500/50"
          >
            <Download className="h-3.5 w-3.5 text-violet-400" />
            <span>Download JSON</span>
          </button>
        </div>
      </div>

      {/* Architectural Hairline-Divided Metrics Strip */}
      <div className="grid grid-cols-2 divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)] sm:grid-cols-3 sm:divide-x lg:grid-cols-6 lg:divide-y-0">
        {[
          { label: 'Main Root', value: result.mainRoot ?? '-' },
          { label: 'Total Nodes', value: result.stats.totalNodes },
          { label: 'Total Fragments', value: result.stats.totalFragments },
          { label: 'Tree Height', value: result.stats.height },
          { label: 'Leaf Nodes', value: result.stats.leafNodes },
          {
            label: 'Fragments Merged',
            value: `${result.stats.mergedFragments}/${result.stats.totalFragments}`,
          },
        ].map((metric) => (
          <div key={metric.label} className="px-5 py-3.5">
            <p className="text-[11px] font-medium text-[var(--text-secondary)]">
              {metric.label}
            </p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
              {metric.value}
            </p>
          </div>
        ))}
      </div>

      {/* Traversal Sequence & Interactive Explorer */}
      <div className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Route className="h-4 w-4 text-sky-400" />
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              Tree Traversals
            </span>
            <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] text-sky-400">
              {meta.rule}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Segmented Traversal Tabs */}
            <div className="flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
              {(['inorder', 'preorder', 'postorder'] as TraversalType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => onSelectTraversal(type)}
                  className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors ${
                    traversalType === type
                      ? 'bg-[var(--bg-panel)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleTraversalPlay}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-500"
            >
              {traversalPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 fill-current" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Animate</span>
                </>
              )}
            </button>

            {traversalCursor >= 0 && (
              <button
                type="button"
                onClick={onResetTraversal}
                title="Reset traversal highlight"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
          {meta.explanation}
        </p>

        {/* Connected Number Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/60 p-3.5">
          {activeSequence.map((val, idx) => {
            const isVisited = traversalCursor >= idx;
            const isCurrent = traversalCursor === idx;
            return (
              <React.Fragment key={`${traversalType}-${val}-${idx}`}>
                <span
                  className={`inline-flex h-8 min-w-[34px] items-center justify-center rounded-lg border px-2.5 font-mono text-xs font-semibold tabular-nums transition-all ${
                    isCurrent
                      ? 'scale-105 border-sky-400 bg-sky-500/25 text-sky-200 ring-2 ring-sky-400/30'
                      : isVisited
                        ? 'border-sky-500/45 bg-sky-500/15 text-sky-300'
                        : 'border-[var(--border-strong)] bg-[var(--bg-panel)] text-[var(--text-primary)]'
                  }`}
                >
                  {val}
                </span>
                {idx < activeSequence.length - 1 && (
                  <span className="px-0.5 font-mono text-xs text-[var(--text-muted)]">→</span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Additional Structural Metadata Line */}
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-[11px] text-[var(--text-secondary)]">
          <span>
            Internal Nodes:{' '}
            <strong className="font-mono text-[var(--text-primary)]">
              {result.stats.internalNodes}
            </strong>
          </span>
          <span>
            Levels:{' '}
            <strong className="font-mono text-[var(--text-primary)]">
              {result.stats.levels}
            </strong>
          </span>
          <span>
            Sorted Inorder Check:{' '}
            <strong className="font-mono text-emerald-400">Verified</strong>
          </span>
        </div>
      </div>
    </motion.section>
  );
};
