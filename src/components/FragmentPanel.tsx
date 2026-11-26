import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ChevronDown,
  FileJson,
  PanelLeftClose,
  Play,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  BuiltInExample,
  FragmentInput,
  FragmentValidationErrors,
} from '../types/treecraft';
import { BUILT_IN_EXAMPLES } from '../data/examples';

interface FragmentPanelProps {
  fragments: FragmentInput[];
  fragmentErrors: Record<string, FragmentValidationErrors>;
  mainFragmentId: string | null;
  activeFragmentId: string | null;
  mergedFragmentIds: string[];
  errorFragmentIds: string[];
  onAddFragment: () => void;
  onUpdateFragment: (id: string, field: 'root' | 'left' | 'right', value: string) => void;
  onDeleteFragment: (id: string) => void;
  onClearAll: () => void;
  onLoadExample: (example: BuiltInExample) => void;
  onImportJson: (items: Array<{ root: number; left: number | null; right: number | null }>) => void;
  onReconstruct: () => void;
  onCollapse?: () => void;
}

const EXAMPLE_JSON_TEMPLATE = `[
  {"root": 2, "left": 1, "right": null},
  {"root": 3, "left": 2, "right": 5},
  {"root": 5, "left": 4, "right": null}
]`;

export const FragmentPanel: React.FC<FragmentPanelProps> = ({
  fragments,
  fragmentErrors,
  mainFragmentId,
  activeFragmentId,
  mergedFragmentIds,
  errorFragmentIds,
  onAddFragment,
  onUpdateFragment,
  onDeleteFragment,
  onClearAll,
  onLoadExample,
  onImportJson,
  onReconstruct,
  onCollapse,
}) => {
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [jsonModalOpen, setJsonModalOpen] = useState(false);
  const [jsonText, setJsonText] = useState(EXAMPLE_JSON_TEMPLATE);
  const [jsonError, setJsonError] = useState<string | null>(null);

  const handleApplyJson = () => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!Array.isArray(parsed)) {
        setJsonError('JSON must be an array of fragment objects.');
        return;
      }
      if (parsed.length < 1 || parsed.length > 100) {
        setJsonError('Provide between 1 and 100 fragments.');
        return;
      }

      const normalized: Array<{ root: number; left: number | null; right: number | null }> = [];
      for (let i = 0; i < parsed.length; i++) {
        const item = parsed[i];
        if (!item || typeof item !== 'object') {
          setJsonError(`Item at index ${i} must be an object.`);
          return;
        }
        if (typeof item.root !== 'number' || !Number.isInteger(item.root)) {
          setJsonError(`Item ${i + 1} must have an integer "root".`);
          return;
        }
        if (
          item.left !== null &&
          item.left !== undefined &&
          (typeof item.left !== 'number' || !Number.isInteger(item.left))
        ) {
          setJsonError(`Item ${i + 1} "left" must be an integer or null.`);
          return;
        }
        if (
          item.right !== null &&
          item.right !== undefined &&
          (typeof item.right !== 'number' || !Number.isInteger(item.right))
        ) {
          setJsonError(`Item ${i + 1} "right" must be an integer or null.`);
          return;
        }
        normalized.push({
          root: item.root,
          left: item.left ?? null,
          right: item.right ?? null,
        });
      }

      setJsonError(null);
      onImportJson(normalized);
      setJsonModalOpen(false);
    } catch {
      setJsonError('Invalid JSON syntax. Please check commas, quotes, and brackets.');
    }
  };

  return (
    <aside className="flex h-full flex-col bg-[var(--bg-panel)]">
      {/* Panel Header */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-3.5">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
            Fragment Builder
          </span>
          <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[var(--text-secondary)]">
            {fragments.length}/100
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setJsonModalOpen(true)}
            title="Import fragments from JSON"
            className="flex h-7 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <FileJson className="h-3 w-3" />
            <span>JSON</span>
          </button>

          {onCollapse && (
            <button
              type="button"
              onClick={onCollapse}
              title="Collapse Fragment Builder"
              className="hidden h-7 w-7 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] lg:flex"
            >
              <PanelLeftClose className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Quick Action Bar */}
      <div className="flex items-center gap-1.5 border-b border-[var(--border-subtle)] px-3 py-2">
        <div className="relative flex-1">
          <button
            type="button"
            onClick={() => setExamplesOpen((prev) => !prev)}
            className="flex h-7 w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
          >
            <span className="flex items-center gap-1.5 truncate">
              <Sparkles className="h-3 w-3 text-violet-400" />
              <span>Load Example</span>
            </span>
            <ChevronDown className="h-3 w-3 text-[var(--text-secondary)]" />
          </button>

          {examplesOpen && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setExamplesOpen(false)}
              />
              <div className="absolute left-0 top-full z-30 mt-1.5 w-72 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-1.5 shadow-2xl">
                {BUILT_IN_EXAMPLES.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => {
                      onLoadExample(ex);
                      setExamplesOpen(false);
                    }}
                    className="flex w-full flex-col items-start rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[var(--bg-surface)]"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--text-primary)]">
                        {ex.name}
                      </span>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                          ex.category === 'valid'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-red-500/15 text-red-400'
                        }`}
                      >
                        {ex.category === 'valid' ? 'Valid' : 'Edge'}
                      </span>
                    </div>
                    <span className="mt-0.5 text-[11px] leading-snug text-[var(--text-secondary)]">
                      {ex.description}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onClearAll}
          disabled={fragments.length === 0}
          className="h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-red-500/40 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Clear All
        </button>
      </div>

      {/* Visually Structured Node-Diagram Fragment Cards */}
      <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
        <AnimatePresence initial={false}>
          {fragments.length === 0 ? (
            <motion.div
              key="empty-frags"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] px-4 py-8 text-center"
            >
              <p className="text-xs font-medium text-[var(--text-primary)]">
                No fragments defined
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                Add a fragment below or load an example preset.
              </p>
            </motion.div>
          ) : (
            fragments.map((frag, idx) => {
              const errs = fragmentErrors[frag.id] ?? {};
              const isMain = mainFragmentId === frag.id;
              const isActive = activeFragmentId === frag.id;
              const isMerged = mergedFragmentIds.includes(frag.id);
              const isError =
                errorFragmentIds.includes(frag.id) || Object.keys(errs).length > 0;

              const hasLeft = frag.left.trim() !== '';
              const hasRight = frag.right.trim() !== '';

              let cardBorder =
                'border-[var(--border-subtle)] bg-[var(--bg-surface)]/55 hover:border-[var(--border-strong)]';
              if (isError) {
                cardBorder = 'border-red-500/55 bg-red-500/[0.06]';
              } else if (isActive) {
                cardBorder =
                  'border-violet-500 bg-violet-500/[0.08] ring-1 ring-violet-500/30';
              } else if (isMain) {
                cardBorder = 'border-violet-500/50 bg-violet-500/[0.05]';
              } else if (isMerged) {
                cardBorder = 'border-emerald-500/40 bg-emerald-500/[0.04]';
              }

              const errorList = [
                errs.root && `Root: ${errs.root}`,
                errs.left && `Left: ${errs.left}`,
                errs.right && `Right: ${errs.right}`,
                errs.general,
              ].filter(Boolean) as string[];

              return (
                <motion.div
                  key={frag.id}
                  layout
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.16 } }}
                  transition={{ duration: 0.2 }}
                  className={`rounded-xl border p-3 transition-colors ${cardBorder}`}
                >
                  {/* Card Top Meta */}
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] font-semibold tracking-wider text-[var(--text-secondary)]">
                        FRAGMENT {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="rounded bg-[var(--bg-panel)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-primary)]">
                        {frag.label}
                      </span>
                      {isMain && (
                        <span className="rounded bg-violet-500/20 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-violet-300">
                          MAIN
                        </span>
                      )}
                      {!isMain && isMerged && (
                        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-400">
                          MERGED
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteFragment(frag.id)}
                      aria-label={`Delete ${frag.label}`}
                      className="rounded-md p-1 text-[var(--text-secondary)] transition-colors hover:bg-red-500/15 hover:text-red-400"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Miniature Tree Node Inputs */}
                  <div className="flex flex-col items-center">
                    {/* ROOT NODE INPUT */}
                    <span className="mb-1 font-mono text-[9px] font-semibold uppercase tracking-widest text-violet-400">
                      Root
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label={`${frag.label} Root`}
                      value={frag.root}
                      onChange={(e) => onUpdateFragment(frag.id, 'root', e.target.value)}
                      placeholder="•"
                      className={`h-9 w-12 rounded-full border text-center font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)] shadow-inner transition-all placeholder:text-[var(--text-muted)] focus:scale-105 focus:outline-none focus:ring-2 ${
                        errs.root
                          ? 'border-red-500 bg-red-500/10 focus:ring-red-500/30'
                          : 'border-violet-500/50 bg-[var(--bg-panel)] focus:border-violet-400 focus:ring-violet-500/30'
                      }`}
                    />

                    {/* Dynamic SVG Branch Connectors */}
                    <svg
                      viewBox="0 0 140 24"
                      className="h-6 w-36 overflow-visible"
                      aria-hidden="true"
                    >
                      {/* Left Branch */}
                      <path
                        d="M 70 0 C 70 12, 34 10, 34 24"
                        fill="none"
                        stroke={
                          errs.left
                            ? '#EF4444'
                            : hasLeft
                              ? '#8B5CF6'
                              : 'currentColor'
                        }
                        strokeOpacity={hasLeft || errs.left ? 0.85 : 0.22}
                        strokeWidth={hasLeft ? 1.75 : 1.25}
                        strokeDasharray={hasLeft ? undefined : '3 3'}
                      />
                      {/* Right Branch */}
                      <path
                        d="M 70 0 C 70 12, 106 10, 106 24"
                        fill="none"
                        stroke={
                          errs.right
                            ? '#EF4444'
                            : hasRight
                              ? '#8B5CF6'
                              : 'currentColor'
                        }
                        strokeOpacity={hasRight || errs.right ? 0.85 : 0.22}
                        strokeWidth={hasRight ? 1.75 : 1.25}
                        strokeDasharray={hasRight ? undefined : '3 3'}
                      />
                    </svg>

                    {/* LEFT & RIGHT CHILD NODE INPUTS */}
                    <div className="grid w-full max-w-[168px] grid-cols-2 gap-6">
                      <div className="flex flex-col items-center">
                        <input
                          type="text"
                          inputMode="numeric"
                          aria-label={`${frag.label} Left Child`}
                          value={frag.left}
                          onChange={(e) => onUpdateFragment(frag.id, 'left', e.target.value)}
                          placeholder="∅"
                          className={`h-8 w-12 rounded-full border text-center font-mono text-xs font-medium tabular-nums text-[var(--text-primary)] transition-all placeholder:text-[var(--text-muted)]/60 focus:scale-105 focus:outline-none focus:ring-2 ${
                            errs.left
                              ? 'border-red-500 bg-red-500/10 focus:ring-red-500/30'
                              : hasLeft
                                ? 'border-[var(--border-strong)] bg-[var(--bg-panel)] focus:border-violet-400 focus:ring-violet-500/30'
                                : 'border-dashed border-[var(--border-strong)] bg-[var(--bg-panel)]/50 focus:border-solid focus:border-violet-400 focus:ring-violet-500/30'
                          }`}
                        />
                        <span className="mt-1 font-mono text-[9px] uppercase tracking-wider text-[var(--text-secondary)]">
                          Left
                        </span>
                      </div>

                      <div className="flex flex-col items-center">
                        <input
                          type="text"
                          inputMode="numeric"
                          aria-label={`${frag.label} Right Child`}
                          value={frag.right}
                          onChange={(e) => onUpdateFragment(frag.id, 'right', e.target.value)}
                          placeholder="∅"
                          className={`h-8 w-12 rounded-full border text-center font-mono text-xs font-medium tabular-nums text-[var(--text-primary)] transition-all placeholder:text-[var(--text-muted)]/60 focus:scale-105 focus:outline-none focus:ring-2 ${
                            errs.right
                              ? 'border-red-500 bg-red-500/10 focus:ring-red-500/30'
                              : hasRight
                                ? 'border-[var(--border-strong)] bg-[var(--bg-panel)] focus:border-violet-400 focus:ring-violet-500/30'
                                : 'border-dashed border-[var(--border-strong)] bg-[var(--bg-panel)]/50 focus:border-solid focus:border-violet-400 focus:ring-violet-500/30'
                          }`}
                        />
                        <span className="mt-1 font-mono text-[9px] uppercase tracking-wider text-[var(--text-secondary)]">
                          Right
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Validation Feedback */}
                  {errorList.length > 0 && (
                    <div className="mt-2.5 space-y-1 border-t border-red-500/20 pt-2">
                      {errorList.map((msg, eIdx) => (
                        <p
                          key={eIdx}
                          className="flex items-start gap-1.5 text-[11px] leading-tight text-red-400"
                        >
                          <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                          <span>{msg}</span>
                        </p>
                      ))}
                    </div>
                  )}
                </motion.div>
              );
            })
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={onAddFragment}
          disabled={fragments.length >= 100}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--border-strong)] py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-violet-500/60 hover:bg-violet-500/5 hover:text-violet-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Fragment</span>
        </button>
      </div>

      {/* Reconstruct CTA */}
      <div className="shrink-0 border-t border-[var(--border-subtle)] p-3">
        <button
          type="button"
          onClick={onReconstruct}
          disabled={fragments.length === 0}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-violet-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>Reconstruct Tree</span>
        </button>
      </div>

      {/* JSON Import Modal */}
      {jsonModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Import Fragments via JSON
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Paste an array of fragments with root, left, and right fields.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setJsonModalOpen(false)}
                className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              rows={9}
              spellCheck={false}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 font-mono text-xs text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
            />

            {jsonError && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-red-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{jsonError}</span>
              </p>
            )}

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setJsonText(EXAMPLE_JSON_TEMPLATE)}
                className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Reset Sample
              </button>
              <button
                type="button"
                onClick={handleApplyJson}
                className="rounded-lg bg-violet-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-violet-500"
              >
                Import Fragments
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
