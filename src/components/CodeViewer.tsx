import React, { useState } from 'react';
import { Check, Code2, Copy, Lock } from 'lucide-react';
import { ORIGINAL_CPP_CODE } from '../data/examples';

const CPP_KEYWORDS = new Set([
  '#include',
  'using',
  'namespace',
  'std',
  'vector',
  'struct',
  'int',
  'bool',
  'void',
  'long',
  'return',
  'if',
  'else',
  'for',
  'while',
  'continue',
  'true',
  'false',
  'new',
  'NULL',
  'LLONG_MIN',
  'LLONG_MAX',
  'cout',
  'cin',
  'endl',
]);

function highlightCppLine(line: string): React.ReactNode[] {
  const commentIdx = line.indexOf('//');
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  // Tokenize strings, words, numbers, punctuation
  const tokens = codePart.match(/(".*?"|<.*?>|\b[A-Za-z_]\w*\b|\b\d+\b|\s+|.)/g) ?? [];

  const nodes: React.ReactNode[] = tokens.map((tok, i) => {
    if (tok.startsWith('"') || tok.startsWith('<')) {
      return (
        <span key={i} className="text-emerald-400">
          {tok}
        </span>
      );
    }
    if (CPP_KEYWORDS.has(tok) || tok.startsWith('#')) {
      return (
        <span key={i} className="text-violet-400 font-medium">
          {tok}
        </span>
      );
    }
    if (/^\d+$/.test(tok)) {
      return (
        <span key={i} className="text-amber-300">
          {tok}
        </span>
      );
    }
    return <span key={i}>{tok}</span>;
  });

  if (commentPart) {
    nodes.push(
      <span key="comment" className="italic text-zinc-500">
        {commentPart}
      </span>
    );
  }

  return nodes;
}

export const CodeViewer: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const lines = ORIGINAL_CPP_CODE.split('\n');

  const handleCopy = () => {
    navigator.clipboard.writeText(ORIGINAL_CPP_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] shadow-sm">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-500/30 bg-violet-500/10 text-violet-400">
              <Code2 className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Reference C++ Implementation
                </h2>
                <span className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                  <Lock className="h-2.5 w-2.5" />
                  Read-Only
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                bst_fragment_merger.cpp · {lines.length} lines
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-violet-500/50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                <span>Copy C++ Code</span>
              </>
            )}
          </button>
        </div>

        {/* Code Body */}
        <div className="max-h-[72vh] overflow-auto bg-[#0B0B0F] p-4 font-mono text-xs leading-6 text-zinc-200">
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, idx) => (
                <tr key={idx} className="hover:bg-white/[0.03]">
                  <td className="w-12 select-none pr-4 text-right text-zinc-600">
                    {idx + 1}
                  </td>
                  <td className="whitespace-pre">{highlightCppLine(line)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
