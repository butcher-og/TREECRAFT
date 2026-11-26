import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Code2,
  GitMerge,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { CodeViewer } from './CodeViewer';

interface GuideSection {
  number: string;
  title: string;
  summary: string;
  details: string;
  diagram: React.ReactNode;
}

export const AlgorithmGuide: React.FC = () => {
  const [subTab, setSubTab] = useState<'concepts' | 'cpp'>('concepts');

  const sections: GuideSection[] = [
    {
      number: '01',
      title: 'What is a Binary Search Tree?',
      summary: 'A hierarchical node structure with strict key ordering.',
      details:
        'Every node stores a key. For every node N, all keys in N’s left subtree are strictly smaller than N’s key, and all keys in N’s right subtree are strictly greater than N’s key.',
      diagram: (
        <svg width="160" height="96" viewBox="0 0 160 96" className="mx-auto">
          <line x1="80" y1="22" x2="44" y2="66" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.75" />
          <line x1="80" y1="22" x2="116" y2="66" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.75" />
          <circle cx="80" cy="22" r="15" className="fill-violet-500/20 stroke-violet-400" strokeWidth="1.75" />
          <circle cx="44" cy="66" r="14" className="fill-[var(--bg-surface)] stroke-[var(--border-strong)]" strokeWidth="1.5" />
          <circle cx="116" cy="66" r="14" className="fill-[var(--bg-surface)] stroke-[var(--border-strong)]" strokeWidth="1.5" />
          <text x="80" y="22" textAnchor="middle" dominantBaseline="central" className="fill-[var(--text-primary)] font-mono text-xs font-semibold">10</text>
          <text x="44" y="66" textAnchor="middle" dominantBaseline="central" className="fill-[var(--text-primary)] font-mono text-xs">5</text>
          <text x="116" y="66" textAnchor="middle" dominantBaseline="central" className="fill-[var(--text-primary)] font-mono text-xs">15</text>
        </svg>
      ),
    },
    {
      number: '02',
      title: 'What is a BST Fragment?',
      summary: 'A mini tree of at most 3 nodes: Root, optional Left, optional Right.',
      details:
        'Each input fragment describes one local parent-child unit (Root + optional Left child + optional Right child). Left and right slots are strictly preserved even when one side is empty.',
      diagram: (
        <svg width="160" height="96" viewBox="0 0 160 96" className="mx-auto">
          <line x1="80" y1="22" x2="46" y2="66" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.75" />
          <circle cx="80" cy="22" r="15" className="fill-violet-500/20 stroke-violet-400" strokeWidth="1.75" />
          <circle cx="46" cy="66" r="14" className="fill-[var(--bg-surface)] stroke-[var(--border-strong)]" strokeWidth="1.5" />
          <circle cx="114" cy="66" r="14" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeDasharray="3 3" strokeWidth="1.5" />
          <text x="80" y="22" textAnchor="middle" dominantBaseline="central" className="fill-[var(--text-primary)] font-mono text-xs font-semibold">2</text>
          <text x="46" y="66" textAnchor="middle" dominantBaseline="central" className="fill-[var(--text-primary)] font-mono text-xs">1</text>
          <text x="114" y="66" textAnchor="middle" dominantBaseline="central" className="fill-[var(--text-secondary)] font-mono text-[9px]">null</text>
        </svg>
      ),
    },
    {
      number: '03',
      title: 'How Fragment Roots Are Extracted',
      summary: 'Collect root[i] = frag[i].root and count child references.',
      details:
        'The extractRoot() step records every fragment root ID, then scans all children across every fragment to compute count[i] — the number of times root[i] appears as a child elsewhere.',
      diagram: (
        <div className="flex flex-col items-center justify-center gap-1.5 font-mono text-xs">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1">
            Root 2 → refs: <span className="text-sky-400">1</span>
          </div>
          <div className="rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-1">
            Root 3 → refs: <span className="font-bold text-emerald-400">0</span>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1">
            Root 5 → refs: <span className="text-sky-400">1</span>
          </div>
        </div>
      ),
    },
    {
      number: '04',
      title: 'How the Main Root is Identified',
      summary: 'Exactly one fragment root must have reference count == 0.',
      details:
        'If any root has count > 1, it has multiple parents (invalid tree). If 0 roots have count == 0, there is a cycle. If more than 1 root has count == 0, the tree is disconnected. A unique root with count == 0 becomes the Main Fragment.',
      diagram: (
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="rounded-full border border-violet-500/40 bg-violet-500/15 px-3 py-1 font-mono text-xs font-semibold text-violet-300">
            count[i] === 0 &amp;&amp; unique
          </span>
          <span className="text-[11px] text-[var(--text-secondary)]">
            ⇒ Fragment T2 (Root 3) starts the tree
          </span>
        </div>
      ),
    },
    {
      number: '05',
      title: 'How Leaf Matching Works',
      summary: 'Preorder DFS via findLeaf(tree, frag.root).',
      details:
        'For each unused fragment, findLeaf() searches the active tree for a leaf node (left === null && right === null) whose value matches the fragment’s root ID. If not exposed yet, that fragment waits for the next merge pass.',
      diagram: (
        <div className="flex items-center justify-center gap-2 text-xs">
          <Search className="h-4 w-4 text-blue-400" />
          <span className="font-mono text-[var(--text-primary)]">findLeaf(tree, 2)</span>
          <span className="text-emerald-400">✓ leaf matched</span>
        </div>
      ),
    },
    {
      number: '06',
      title: 'How Fragments Are Attached',
      summary: 'Left and right children are grafted onto the matched leaf.',
      details:
        'When findLeaf() returns the target node, the fragment’s left and right children are created and attached to that leaf’s left and right pointers. The fragment is marked used, potentially exposing new leaves for deeper levels.',
      diagram: (
        <div className="flex items-center justify-center gap-2 text-xs">
          <GitMerge className="h-4 w-4 text-emerald-400" />
          <span className="font-mono text-[var(--text-primary)]">leaf(2).left = node(1)</span>
        </div>
      ),
    },
    {
      number: '07',
      title: 'How BST Validation is Performed',
      summary: 'Recursive range check: validateBST(node, minVal, maxVal).',
      details:
        'After all fragments merge, validateBST() walks the complete tree starting with (-∞, +∞). Every node must satisfy minVal < node.data < maxVal, narrowing bounds to (minVal, node.data) on the left and (node.data, maxVal) on the right.',
      diagram: (
        <div className="flex items-center justify-center gap-2 text-xs">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span className="font-mono text-[var(--text-primary)]">minVal &lt; data &lt; maxVal</span>
        </div>
      ),
    },
    {
      number: '08',
      title: 'Why Inorder Traversal Produces Sorted Output',
      summary: 'Left → Root → Right mirrors ascending key order.',
      details:
        'Because every value in the left subtree is smaller than the root, and every value in the right subtree is larger than the root, visiting Left then Root then Right recursively outputs all keys from smallest to largest.',
      diagram: (
        <div className="flex items-center justify-center gap-1.5 font-mono text-xs">
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300"
            >
              {n}
            </span>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-[1340px] space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <div className="flex items-center gap-2 text-violet-400">
            <BookOpen className="h-4 w-4" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider">
              Algorithm Documentation
            </span>
          </div>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            How the BST Fragment Merger Works
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[var(--text-secondary)]">
            Step-by-step walkthrough of the algorithm and the original C++ reference implementation.
          </p>
        </div>

        <div className="flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-1">
          <button
            type="button"
            onClick={() => setSubTab('concepts')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              subTab === 'concepts'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 text-violet-400" />
            <span>Concept Guide</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('cpp')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              subTab === 'cpp'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Code2 className="h-3.5 w-3.5 text-violet-400" />
            <span>Reference C++ Code</span>
          </button>
        </div>
      </div>

      {subTab === 'cpp' ? (
        <CodeViewer />
      ) : (
        <>
          <div className="flex flex-wrap gap-3 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>Multi-pass Leaf Matching: O(F² · N) worst-case</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>Strict Min/Max Boundary Validation: O(N)</span>
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {sections.map((sec) => (
              <article
                key={sec.number}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 transition-colors hover:border-[var(--border-strong)]"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-md border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 font-mono text-xs font-semibold text-violet-300">
                      {sec.number}
                    </span>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {sec.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs font-medium text-violet-400">{sec.summary}</p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {sec.details}
                  </p>
                </div>

                <div className="mt-5 flex min-h-[104px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3">
                  {sec.diagram}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
