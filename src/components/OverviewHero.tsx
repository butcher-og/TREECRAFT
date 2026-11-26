import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  GitMerge,
  Layers,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface OverviewHeroProps {
  onStartReconstruction: () => void;
  onExploreExample: () => void;
}

/**
 * Clean, purposeful motion graphic illustrating three disconnected BST fragments
 * converging into a unified Binary Search Tree structure.
 */
const FragmentConvergenceGraphic: React.FC = () => {
  const [phase, setPhase] = useState<'fragments' | 'merged'>('fragments');

  useEffect(() => {
    const id = window.setInterval(() => {
      setPhase((p) => (p === 'fragments' ? 'merged' : 'fragments'));
    }, 3200);
    return () => window.clearInterval(id);
  }, []);

  const isMerged = phase === 'merged';

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-panel)] p-5 shadow-2xl">
      {/* Subtle top glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-violet-500/10 to-transparent" />

      {/* Top mini status bar */}
      <div className="relative mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full transition-colors duration-300 ${
              isMerged ? 'bg-emerald-400' : 'bg-violet-400'
            }`}
          />
          <span className="font-mono text-[11px] font-medium text-[var(--text-secondary)]">
            {isMerged ? 'BST RECONSTRUCTED · VALIDATED' : '3 FRAGMENTS · EXTRACTING ROOT'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setPhase((p) => (p === 'fragments' ? 'merged' : 'fragments'))}
          className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          {isMerged ? 'Split' : 'Merge'}
        </button>
      </div>

      {/* SVG Animated Scene */}
      <div className="canvas-grid-bg relative flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 py-4">
        <svg viewBox="0 0 380 230" className="h-[220px] w-full max-w-[380px]">
          <defs>
            <linearGradient id="heroNodeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#27272A" />
              <stop offset="100%" stopColor="#141419" />
            </linearGradient>
            <linearGradient id="heroRootGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(139,92,246,0.35)" />
              <stop offset="100%" stopColor="rgba(109,40,217,0.12)" />
            </linearGradient>
          </defs>

          {/* Fragment group labels when separated */}
          <motion.g
            animate={{ opacity: isMerged ? 0 : 0.8 }}
            transition={{ duration: 0.35 }}
          >
            <text x="58" y="22" textAnchor="middle" className="fill-zinc-500 font-mono text-[10px]">
              T1
            </text>
            <text x="190" y="22" textAnchor="middle" className="fill-violet-400 font-mono text-[10px] font-semibold">
              T2 · MAIN
            </text>
            <text x="322" y="22" textAnchor="middle" className="fill-zinc-500 font-mono text-[10px]">
              T3
            </text>
          </motion.g>

          {/* T2 Edges: 3 -> 2 and 3 -> 5 */}
          <motion.line
            animate={{
              x1: 190,
              y1: isMerged ? 46 : 56,
              x2: isMerged ? 124 : 156,
              y2: isMerged ? 116 : 114,
            }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            stroke={isMerged ? '#8B5CF6' : '#52525B'}
            strokeWidth="2"
          />
          <motion.line
            animate={{
              x1: 190,
              y1: isMerged ? 46 : 56,
              x2: isMerged ? 256 : 224,
              y2: isMerged ? 116 : 114,
            }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            stroke={isMerged ? '#8B5CF6' : '#52525B'}
            strokeWidth="2"
          />

          {/* T1 Edge: 2 -> 1 */}
          <motion.line
            animate={{
              x1: isMerged ? 124 : 68,
              y1: isMerged ? 116 : 56,
              x2: isMerged ? 82 : 42,
              y2: isMerged ? 186 : 114,
            }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            stroke={isMerged ? '#10B981' : '#52525B'}
            strokeWidth="2"
          />

          {/* T3 Edge: 5 -> 4 */}
          <motion.line
            animate={{
              x1: isMerged ? 256 : 332,
              y1: isMerged ? 116 : 56,
              x2: isMerged ? 214 : 306,
              y2: isMerged ? 186 : 114,
            }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            stroke={isMerged ? '#10B981' : '#52525B'}
            strokeWidth="2"
          />

          {/* Ghost duplicate leaf 2 (in T2) fading out as T1 root 2 merges */}
          <motion.g
            animate={{
              x: isMerged ? 124 : 156,
              y: isMerged ? 116 : 114,
              opacity: isMerged ? 0 : 1,
              scale: isMerged ? 0.75 : 1,
            }}
            transition={{ duration: 0.5 }}
          >
            <circle cx="0" cy="0" r="17" fill="#141419" stroke="#52525B" strokeWidth="1.75" />
            <text
              x="0"
              y="0"
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-zinc-300 font-mono text-xs font-semibold"
            >
              2
            </text>
          </motion.g>

          {/* Ghost duplicate leaf 5 (in T2) fading out as T3 root 5 merges */}
          <motion.g
            animate={{
              x: isMerged ? 256 : 224,
              y: isMerged ? 116 : 114,
              opacity: isMerged ? 0 : 1,
              scale: isMerged ? 0.75 : 1,
            }}
            transition={{ duration: 0.5 }}
          >
            <circle cx="0" cy="0" r="17" fill="#141419" stroke="#52525B" strokeWidth="1.75" />
            <text
              x="0"
              y="0"
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-zinc-300 font-mono text-xs font-semibold"
            >
              5
            </text>
          </motion.g>

          {/* Main Root Node 3 */}
          <motion.g
            animate={{ x: 190, y: isMerged ? 46 : 56 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <circle
              cx="0"
              cy="0"
              r="20"
              fill="url(#heroRootGrad)"
              stroke="#8B5CF6"
              strokeWidth="2"
            />
            <text
              x="0"
              y="0"
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-zinc-100 font-mono text-sm font-semibold"
            >
              3
            </text>
          </motion.g>

          {/* T1 Root Node 2 -> merges to left child of 3 */}
          <motion.g
            animate={{
              x: isMerged ? 124 : 68,
              y: isMerged ? 116 : 56,
            }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <circle
              cx="0"
              cy="0"
              r="18"
              fill="url(#heroNodeGrad)"
              stroke={isMerged ? '#10B981' : '#71717A'}
              strokeWidth="1.85"
            />
            <text
              x="0"
              y="0"
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-zinc-100 font-mono text-xs font-semibold"
            >
              2
            </text>
          </motion.g>

          {/* T1 Leaf Node 1 */}
          <motion.g
            animate={{
              x: isMerged ? 82 : 42,
              y: isMerged ? 186 : 114,
            }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <circle
              cx="0"
              cy="0"
              r="17"
              fill="url(#heroNodeGrad)"
              stroke={isMerged ? '#10B981' : '#52525B'}
              strokeWidth="1.75"
            />
            <text
              x="0"
              y="0"
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-zinc-100 font-mono text-xs font-semibold"
            >
              1
            </text>
          </motion.g>

          {/* T3 Root Node 5 -> merges to right child of 3 */}
          <motion.g
            animate={{
              x: isMerged ? 256 : 332,
              y: isMerged ? 116 : 56,
            }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <circle
              cx="0"
              cy="0"
              r="18"
              fill="url(#heroNodeGrad)"
              stroke={isMerged ? '#10B981' : '#71717A'}
              strokeWidth="1.85"
            />
            <text
              x="0"
              y="0"
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-zinc-100 font-mono text-xs font-semibold"
            >
              5
            </text>
          </motion.g>

          {/* T3 Leaf Node 4 */}
          <motion.g
            animate={{
              x: isMerged ? 214 : 306,
              y: isMerged ? 186 : 114,
            }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <circle
              cx="0"
              cy="0"
              r="17"
              fill="url(#heroNodeGrad)"
              stroke={isMerged ? '#10B981' : '#52525B'}
              strokeWidth="1.75"
            />
            <text
              x="0"
              y="0"
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-zinc-100 font-mono text-xs font-semibold"
            >
              4
            </text>
          </motion.g>
        </svg>
      </div>

      {/* Bottom Inorder Strip */}
      <div className="mt-3 flex items-center justify-between text-[11px]">
        <span className="font-mono text-[var(--text-secondary)]">INORDER</span>
        <div className="flex items-center gap-1 font-mono text-[var(--text-primary)]">
          {[1, 2, 3, 4, 5].map((n, idx) => (
            <React.Fragment key={n}>
              <span
                className={`rounded px-1.5 py-0.5 text-[11px] transition-colors ${
                  isMerged
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {n}
              </span>
              {idx < 4 && <span className="text-zinc-600">→</span>}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export const OverviewHero: React.FC<OverviewHeroProps> = ({
  onStartReconstruction,
  onExploreExample,
}) => {
  return (
    <section className="studio-spotlight relative mx-auto max-w-[1340px] px-4 py-8 sm:px-6 lg:py-12">
      <div className="grid items-center gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
        {/* Left Copy & Actions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 font-mono text-[11px] font-semibold tracking-wider text-violet-300">
            <Sparkles className="h-3 w-3" />
            <span>INTERACTIVE BST VISUALIZER</span>
          </div>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-[44px] lg:leading-[1.12]">
            From Fragments to Structure.
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Reconstruct Binary Search Trees. Explore every connection. Understand every step.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartReconstruction}
              className="group inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-violet-500 active:scale-[0.99]"
            >
              <span>Start Reconstruction</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={onExploreExample}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-panel)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-violet-500/50 hover:bg-[var(--bg-surface)]"
            >
              <Play className="h-3.5 w-3.5 text-violet-400" />
              <span>Explore Example</span>
            </button>
          </div>

          {/* Compact Architectural Feature Strip */}
          <div className="mt-8 grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-6 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <Layers className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Root Detection
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-secondary)]">
                  Counts child references to isolate the unique main root.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <GitMerge className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Leaf-Matched Merge
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-secondary)]">
                  Steps through DFS leaf matching across multi-level trees.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Strict BST Audit
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-secondary)]">
                  Validates global min/max bounds and sorted inorder output.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Interactive Illustration */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
        >
          <FragmentConvergenceGraphic />
          <div className="mt-3 flex items-center justify-between px-1 text-[11px] text-[var(--text-secondary)]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>100% browser-side TypeScript engine</span>
            </span>
            <span className="font-mono">T2(3) ← T1(2), T3(5)</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
