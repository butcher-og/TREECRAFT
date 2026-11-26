import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowUpRight, CheckCircle2, Play } from 'lucide-react';
import { BUILT_IN_EXAMPLES } from '../data/examples';
import { BuiltInExample } from '../types/treecraft';
import { FragmentMiniTree } from './FragmentMiniTree';

interface ExamplesGalleryProps {
  onSelectExample: (example: BuiltInExample, autoRun: boolean) => void;
}

export const ExamplesGallery: React.FC<ExamplesGalleryProps> = ({ onSelectExample }) => {
  return (
    <div className="mx-auto max-w-[1340px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-violet-400">
            Curated Test Cases
          </span>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Example Scenarios
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Explore valid reconstructions, multi-level merges, and algorithmic failure cases. Every
            example executes dynamically through the live merger engine.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {BUILT_IN_EXAMPLES.map((ex, idx) => {
          const isValid = ex.category === 'valid';
          return (
            <motion.article
              key={ex.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 transition-all hover:border-[var(--border-strong)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                      isValid
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                        : 'border-red-500/30 bg-red-500/10 text-red-400'
                    }`}
                  >
                    {isValid ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <AlertTriangle className="h-3 w-3" />
                    )}
                    {isValid ? 'Valid Tree' : 'Failure Case'}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                    {ex.fragments.length} fragment{ex.fragments.length === 1 ? '' : 's'}
                  </span>
                </div>

                <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                  {ex.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {ex.description}
                </p>

                {/* Mini Fragment Previews */}
                <div className="mt-4 flex flex-wrap gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-2.5">
                  {ex.fragments.map((f, fIdx) => (
                    <FragmentMiniTree
                      key={`${ex.id}-${fIdx}`}
                      label={`T${fIdx + 1}`}
                      root={f.root}
                      left={f.left}
                      right={f.right}
                      compact
                    />
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectExample(ex, true)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-violet-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-500"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Load &amp; Simulate</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectExample(ex, false)}
                  title="Open in Fragment Builder without running"
                  className="flex items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  <span>Edit</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
};
