import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  GitBranch,
  Maximize,
  PanelLeftOpen,
  PanelRightOpen,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  X,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  FragmentInput,
  PositionedNode,
  SimulationStep,
  TreeNode,
} from '../types/treecraft';
import { computeTreeLayout } from '../engine/treeLayout';
import { FragmentMiniTree } from './FragmentMiniTree';

export type PlaybackSpeed = 0.5 | 1 | 1.5 | 2;

interface TreeCanvasProps {
  fragments: FragmentInput[];
  hasStarted: boolean;
  isPlaying: boolean;
  speed: PlaybackSpeed;
  steps: SimulationStep[];
  currentStepIndex: number;
  isValidResult: boolean | null;
  traversalActiveValue: number | null;
  traversalVisitedValues: number[];
  leftCollapsed?: boolean;
  rightCollapsed?: boolean;
  onExpandLeft?: () => void;
  onExpandRight?: () => void;
  onTogglePlay: () => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onRestart: () => void;
  onChangeSpeed: (speed: PlaybackSpeed) => void;
  onJumpToStep: (idx: number) => void;
  onLoadDefaultExample: () => void;
}

export const TreeCanvas: React.FC<TreeCanvasProps> = ({
  fragments,
  hasStarted,
  isPlaying,
  speed,
  steps,
  currentStepIndex,
  isValidResult,
  traversalActiveValue,
  traversalVisitedValues,
  leftCollapsed = false,
  rightCollapsed = false,
  onExpandLeft,
  onExpandRight,
  onTogglePlay,
  onPrevStep,
  onNextStep,
  onRestart,
  onChangeSpeed,
  onJumpToStep,
  onLoadDefaultExample,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  const [hoveredNode, setHoveredNode] = useState<PositionedNode | null>(null);
  const [selectedNodeValue, setSelectedNodeValue] = useState<number | null>(null);
  const [viewOverlay, setViewOverlay] = useState<'auto' | 'fragments'>('auto');

  const currentStep = hasStarted ? steps[currentStepIndex] ?? null : null;
  const activeTree: TreeNode | null = currentStep?.treeSnapshot ?? null;

  const layout = useMemo(() => computeTreeLayout(activeTree), [activeTree]);

  const selectedNode = useMemo(() => {
    if (selectedNodeValue === null) return null;
    return layout.nodeMap.get(selectedNodeValue) ?? null;
  }, [layout.nodeMap, selectedNodeValue]);

  const fitToScreen = useCallback(() => {
    const container = containerRef.current;
    if (!container || layout.nodes.length === 0) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }
    const rect = container.getBoundingClientRect();
    const padX = 72;
    const padY = 80;
    const availW = Math.max(220, rect.width - padX);
    const availH = Math.max(220, rect.height - padY);
    const scaleX = availW / layout.width;
    const scaleY = availH / layout.height;
    const nextZoom = Math.min(1.25, Math.max(0.45, Math.min(scaleX, scaleY)));
    setZoom(Number(nextZoom.toFixed(2)));
    setPan({ x: 0, y: 0 });
  }, [layout.height, layout.nodes.length, layout.width]);

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    if (activeTree) {
      const timer = window.setTimeout(() => fitToScreen(), 60);
      return () => window.clearTimeout(timer);
    } else {
      resetView();
    }
  }, [activeTree !== null, layout.nodes.length, leftCollapsed, rightCollapsed, fitToScreen, resetView]);

  useEffect(() => {
    if (selectedNodeValue !== null && !layout.nodeMap.has(selectedNodeValue)) {
      setSelectedNodeValue(null);
    }
  }, [layout.nodeMap, selectedNodeValue]);

  useEffect(() => {
    setViewOverlay('auto');
  }, [currentStepIndex, hasStarted]);

  const handleWheel = (e: React.WheelEvent) => {
    if (!activeTree || viewOverlay === 'fragments') return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    setZoom((z) => Number(Math.min(2.4, Math.max(0.35, z + delta)).toFixed(2)));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!activeTree || viewOverlay === 'fragments') return;
    if ((e.target as HTMLElement).closest('[data-node-interactive="true"]')) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Status badge
  let statusText = 'READY TO RECONSTRUCT';
  let statusBadgeClass =
    'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]';
  let statusDotClass = 'bg-violet-400';

  if (fragments.length === 0) {
    statusText = 'AWAITING FRAGMENTS';
    statusDotClass = 'bg-zinc-400';
  } else if (hasStarted && currentStep) {
    if (currentStep.phase === 'error') {
      statusText = 'RECONSTRUCTION FAILED';
      statusBadgeClass = 'border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400';
      statusDotClass = 'bg-red-500 dark:bg-red-400';
    } else if (currentStep.phase === 'success') {
      statusText = 'BST VALIDATION PASSED';
      statusBadgeClass = 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400';
      statusDotClass = 'bg-emerald-500 dark:bg-emerald-400';
    } else {
      statusText = `STEP ${currentStep.stepNumber} OF ${steps.length} · ${
        isPlaying ? 'RUNNING' : 'PAUSED'
      }`;
      statusBadgeClass = 'border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-300';
      statusDotClass = isPlaying ? 'bg-violet-500 dark:bg-violet-400 animate-pulse' : 'bg-violet-500 dark:bg-violet-400';
    }
  }

  const parsedPreviewFragments = useMemo(() => {
    return fragments.map((f) => {
      const r = f.root.trim() === '' ? null : Number(f.root.trim());
      const l = f.left.trim() === '' ? null : Number(f.left.trim());
      const ri = f.right.trim() === '' ? null : Number(f.right.trim());
      return {
        id: f.id,
        label: f.label,
        root: r !== null && Number.isInteger(r) ? r : null,
        left: l !== null && Number.isInteger(l) ? l : null,
        right: ri !== null && Number.isInteger(ri) ? ri : null,
      };
    });
  }, [fragments]);

  const showFragmentOverview =
    fragments.length > 0 && (viewOverlay === 'fragments' || !activeTree);

  return (
    <section className="flex h-full min-h-[560px] flex-col overflow-hidden bg-[var(--bg-primary)]">
      {/* Unified Canvas Toolbar */}
      <div className="flex h-11 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3.5">
        <div className="flex items-center gap-2">
          {leftCollapsed && onExpandLeft && (
            <button
              type="button"
              onClick={onExpandLeft}
              title="Expand Fragment Builder"
              className="flex h-7 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <PanelLeftOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Fragments</span>
            </button>
          )}

          <div
            className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${statusBadgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusDotClass}`} />
            <span>{statusText}</span>
          </div>

          {hasStarted && activeTree && (
            <div className="hidden items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 sm:flex">
              <button
                type="button"
                onClick={() => setViewOverlay('auto')}
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                  viewOverlay === 'auto'
                    ? 'bg-[var(--bg-panel)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Merged Tree
              </button>
              <button
                type="button"
                onClick={() => setViewOverlay('fragments')}
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                  viewOverlay === 'fragments'
                    ? 'bg-[var(--bg-panel)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Fragments
              </button>
            </div>
          )}
        </div>

        {/* Zoom / Pan & Right Expand */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Number(Math.max(0.35, z - 0.15).toFixed(2)))}
            disabled={!activeTree || viewOverlay === 'fragments'}
            title="Zoom Out"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-35"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="w-10 text-center font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Number(Math.min(2.4, z + 0.15).toFixed(2)))}
            disabled={!activeTree || viewOverlay === 'fragments'}
            title="Zoom In"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-35"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={fitToScreen}
            disabled={!activeTree || viewOverlay === 'fragments'}
            title="Fit Tree to Viewport"
            className="ml-1 flex h-7 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-35"
          >
            <Maximize className="h-3 w-3" />
            <span className="hidden md:inline">Fit</span>
          </button>
          <button
            type="button"
            onClick={resetView}
            disabled={!activeTree || viewOverlay === 'fragments'}
            title="Reset Pan & Zoom"
            className="flex h-7 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-35"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden md:inline">Reset</span>
          </button>

          {rightCollapsed && onExpandRight && (
            <button
              type="button"
              onClick={onExpandRight}
              title="Expand Execution Console"
              className="ml-1 flex h-7 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <PanelRightOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Console</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Interactive Viewport */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={`canvas-grid-bg studio-spotlight relative flex-1 overflow-hidden select-none ${
          activeTree && viewOverlay !== 'fragments'
            ? isDragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : ''
        }`}
      >
        {/* EMPTY STATE */}
        {fragments.length === 0 && (
          <div className="flex h-full min-h-[400px] flex-col items-center justify-center p-8 text-center">
            <svg
              width="210"
              height="110"
              viewBox="0 0 210 110"
              className="mb-5 text-[var(--text-secondary)]"
            >
              <g opacity="0.7">
                <line x1="48" y1="28" x2="26" y2="74" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
                <circle cx="48" cy="28" r="14" className="fill-[var(--bg-panel)] stroke-violet-500/60" strokeWidth="1.5" />
                <circle cx="26" cy="74" r="12" className="fill-[var(--bg-panel)] stroke-[var(--border-strong)]" strokeWidth="1.5" />
              </g>
              <g opacity="0.9">
                <line x1="152" y1="28" x2="128" y2="74" stroke="currentColor" strokeWidth="1.5" />
                <line x1="152" y1="28" x2="176" y2="74" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="152" cy="28" r="14" className="fill-[var(--bg-panel)] stroke-violet-400" strokeWidth="1.75" />
                <circle cx="128" cy="74" r="12" className="fill-[var(--bg-panel)] stroke-[var(--border-strong)]" strokeWidth="1.5" />
                <circle cx="176" cy="74" r="12" className="fill-[var(--bg-panel)] stroke-[var(--border-strong)]" strokeWidth="1.5" />
              </g>
              <path
                d="M 70 28 Q 100 12 126 28"
                fill="none"
                stroke="#8B5CF6"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
            </svg>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Add your fragments to begin reconstruction.
            </h3>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
              Build fragments in the left panel or load a built-in example to watch TREECRAFT
              assemble and validate the Binary Search Tree.
            </p>
            <button
              type="button"
              onClick={onLoadDefaultExample}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-500"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Load Classic Example</span>
            </button>
          </div>
        )}

        {/* FRAGMENT OVERVIEW */}
        {showFragmentOverview && (
          <div className="flex h-full min-h-[400px] flex-col items-center justify-center overflow-y-auto p-6">
            <div className="mb-5 text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-panel)] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                <GitBranch className="h-3 w-3 text-violet-400" />
                <span>
                  {hasStarted
                    ? 'Preprocessing · Identifying Main Root'
                    : 'Fragment Overview · Ready to Merge'}
                </span>
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              {parsedPreviewFragments.map((pf) => (
                <motion.div
                  key={pf.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <FragmentMiniTree
                    label={pf.label}
                    root={pf.root}
                    left={pf.left}
                    right={pf.right}
                    isMain={currentStep?.mainFragmentId === pf.id}
                    isActive={currentStep?.activeFragmentId === pf.id}
                    isMerged={currentStep?.mergedFragmentIds.includes(pf.id) ?? false}
                    isError={currentStep?.errorFragmentIds.includes(pf.id) ?? false}
                  />
                </motion.div>
              ))}
            </div>

            {!hasStarted && (
              <p className="mt-6 text-xs text-[var(--text-secondary)]">
                Press <span className="font-semibold text-[var(--text-primary)]">Reconstruct Tree</span>{' '}
                to automatically detect the main fragment and step through the merge.
              </p>
            )}
          </div>
        )}

        {/* ACTIVE SVG TREE VISUALIZATION */}
        {activeTree && viewOverlay === 'auto' && (
          <div className="flex h-full min-h-[400px] w-full items-center justify-center overflow-hidden">
            <div
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: 'center center',
              }}
              className="transition-transform duration-75 ease-out"
            >
              <svg
                width={layout.width}
                height={layout.height}
                viewBox={`0 0 ${layout.width} ${layout.height}`}
                className="overflow-visible"
              >
                <defs>
                  {/* Tactile SVG node gradients for depth */}
                  <linearGradient id="nodeDefaultGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.06)" />
                    <stop offset="100%" stopColor="rgba(0,0,0,0.22)" />
                  </linearGradient>
                  <linearGradient id="nodeRootGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(139,92,246,0.34)" />
                    <stop offset="100%" stopColor="rgba(109,40,217,0.12)" />
                  </linearGradient>
                  <linearGradient id="nodeMergedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(16,185,129,0.28)" />
                    <stop offset="100%" stopColor="rgba(16,185,129,0.08)" />
                  </linearGradient>
                  <filter id="softNodeShadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.35" />
                  </filter>
                </defs>

                {/* Edges */}
                <g>
                  {layout.edges.map((edge) => {
                    const isNewEdge =
                      currentStep?.newlyAttachedValues.includes(edge.to) ?? false;
                    const isErrorEdge = currentStep?.errorNodeValue === edge.to;
                    const isTraversalEdge =
                      traversalVisitedValues.includes(edge.from) &&
                      traversalVisitedValues.includes(edge.to);

                    const isDirectSelectedConnection =
                      selectedNode !== null &&
                      (edge.from === selectedNode.data || edge.to === selectedNode.data);

                    const isDimmedBySelection =
                      selectedNode !== null && !isDirectSelectedConnection;

                    let strokeColor = 'rgba(161, 161, 170, 0.36)';
                    let strokeWidth = 2;
                    if (isErrorEdge) {
                      strokeColor = '#F87171';
                      strokeWidth = 2.75;
                    } else if (isDirectSelectedConnection) {
                      strokeColor = '#A78BFA';
                      strokeWidth = 2.75;
                    } else if (isTraversalEdge) {
                      strokeColor = '#38BDF8';
                      strokeWidth = 2.5;
                    } else if (isNewEdge) {
                      strokeColor = '#34D399';
                      strokeWidth = 2.75;
                    }

                    const midY = (edge.y1 + edge.y2) / 2;
                    const d = `M ${edge.x1} ${edge.y1} C ${edge.x1} ${midY}, ${edge.x2} ${midY}, ${edge.x2} ${edge.y2}`;

                    return (
                      <g key={edge.id} opacity={isDimmedBySelection ? 0.3 : 1}>
                        <motion.path
                          d={d}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth={strokeWidth}
                          strokeLinecap="round"
                          strokeDasharray={320}
                          initial={{ strokeDashoffset: 320, opacity: 0.25 }}
                          animate={{ strokeDashoffset: 0, opacity: 1 }}
                          transition={{ duration: 0.42, ease: 'easeOut' }}
                        />
                        {/* Subtle L/R label when edge is highlighted or inspected */}
                        {(isDirectSelectedConnection || isNewEdge) && (
                          <text
                            x={(edge.x1 + edge.x2) / 2 + (edge.side === 'left' ? -11 : 11)}
                            y={(edge.y1 + edge.y2) / 2 - 2}
                            textAnchor="middle"
                            className="fill-[var(--text-secondary)] font-mono text-[9px] font-semibold"
                          >
                            {edge.side === 'left' ? 'L' : 'R'}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>

                {/* Nodes */}
                <g>
                  {layout.nodes.map((node) => {
                    const isSearching = currentStep?.searchingNodeValue === node.data;
                    const isHighlightedLeaf =
                      currentStep?.highlightedNodeValue === node.data;
                    const isNewlyMerged =
                      currentStep?.newlyAttachedValues.includes(node.data) ?? false;
                    const isErrorNode = currentStep?.errorNodeValue === node.data;
                    const isSelected = selectedNodeValue === node.data;
                    const isConnectedToSelected =
                      selectedNode !== null &&
                      (selectedNode.parent === node.data ||
                        selectedNode.left === node.data ||
                        selectedNode.right === node.data);

                    const isTraversalActive = traversalActiveValue === node.data;
                    const isTraversalVisited = traversalVisitedValues.includes(node.data);
                    const isValidatedSuccess =
                      currentStep?.phase === 'success' && isValidResult;

                    let baseFillClass = 'fill-[var(--bg-panel)]';
                    let overlayFill = 'url(#nodeDefaultGrad)';
                    let strokeHex = '#52525B';
                    let textClass = 'fill-[var(--text-primary)]';

                    if (node.isRoot) {
                      overlayFill = 'url(#nodeRootGrad)';
                      strokeHex = '#8B5CF6';
                    }
                    if (isNewlyMerged) {
                      overlayFill = 'url(#nodeMergedGrad)';
                      strokeHex = '#10B981';
                    }
                    if (isHighlightedLeaf) {
                      overlayFill = 'url(#nodeRootGrad)';
                      strokeHex = '#A78BFA';
                    }
                    if (isSearching) {
                      strokeHex = '#3B82F6';
                    }
                    if (isTraversalVisited) {
                      strokeHex = '#38BDF8';
                    }
                    if (isTraversalActive) {
                      strokeHex = '#7DD3FC';
                    }
                    if (isValidatedSuccess && !isTraversalActive && !isTraversalVisited) {
                      strokeHex = node.isRoot ? '#8B5CF6' : '#10B981';
                    }
                    if (isSelected || isConnectedToSelected) {
                      strokeHex = '#A78BFA';
                    }
                    if (isErrorNode) {
                      baseFillClass = 'fill-red-950/70';
                      strokeHex = '#EF4444';
                      textClass = 'fill-red-200';
                    }

                    return (
                      <motion.g
                        key={node.data}
                        data-node-interactive="true"
                        initial={{ scale: 0.45, opacity: 0 }}
                        animate={{
                          scale: isTraversalActive || isHighlightedLeaf || isSelected ? 1.1 : 1,
                          opacity:
                            selectedNode !== null &&
                            !isSelected &&
                            !isConnectedToSelected
                              ? 0.55
                              : 1,
                        }}
                        transition={{
                          type: 'spring',
                          stiffness: 340,
                          damping: 24,
                        }}
                        style={{
                          transformOrigin: `${node.x}px ${node.y}px`,
                          cursor: 'pointer',
                        }}
                        onMouseEnter={() => setHoveredNode(node)}
                        onMouseLeave={() => setHoveredNode(null)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedNodeValue((prev) =>
                            prev === node.data ? null : node.data
                          );
                        }}
                      >
                        {/* Pulse ring for active search / matching leaf / error */}
                        {(isHighlightedLeaf || isSearching || isTraversalActive || isErrorNode) && (
                          <motion.circle
                            cx={node.x}
                            cy={node.y}
                            r={31}
                            fill="none"
                            stroke={
                              isErrorNode
                                ? '#EF4444'
                                : isTraversalActive
                                  ? '#38BDF8'
                                  : isSearching
                                    ? '#3B82F6'
                                    : '#A78BFA'
                            }
                            strokeWidth={2}
                            initial={{ scale: 0.9, opacity: 0.8 }}
                            animate={{ scale: 1.18, opacity: 0 }}
                            transition={{
                              repeat: Infinity,
                              duration: 1.35,
                              ease: 'easeOut',
                            }}
                            style={{ transformOrigin: `${node.x}px ${node.y}px` }}
                          />
                        )}

                        {/* Selection outer ring */}
                        {isSelected && (
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={31}
                            fill="none"
                            stroke="#C4B5FD"
                            strokeWidth={1.5}
                            strokeDasharray="3 3"
                          />
                        )}

                        {/* Solid base + gradient depth layer */}
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={25}
                          className={baseFillClass}
                          filter="url(#softNodeShadow)"
                        />
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={25}
                          fill={overlayFill}
                          stroke={strokeHex}
                          strokeWidth={node.isRoot || isSelected ? 2.4 : 1.85}
                        />
                        {/* Subtle inner bevel */}
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={22.5}
                          fill="none"
                          stroke="rgba(255,255,255,0.06)"
                          strokeWidth={1}
                        />

                        {/* Value */}
                        <text
                          x={node.x}
                          y={node.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          className={`${textClass} font-mono text-sm font-semibold tabular-nums`}
                        >
                          {node.data}
                        </text>

                        {/* Root Pill */}
                        {node.isRoot && (
                          <g transform={`translate(${node.x}, ${node.y - 35})`}>
                            <rect
                              x="-20"
                              y="-9"
                              width="40"
                              height="16"
                              rx="5"
                              className="fill-violet-600"
                            />
                            <text
                              x="0"
                              y="-1"
                              textAnchor="middle"
                              dominantBaseline="central"
                              className="fill-white font-mono text-[9px] font-bold tracking-wider"
                            >
                              ROOT
                            </text>
                          </g>
                        )}
                      </motion.g>
                    );
                  })}
                </g>
              </svg>
            </div>
          </div>
        )}

        {/* HOVER TOOLTIP */}
        <AnimatePresence>
          {hoveredNode && viewOverlay === 'auto' && activeTree && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute left-4 top-4 z-20 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)]/95 px-3 py-2 text-xs shadow-xl backdrop-blur-md"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  Node {hoveredNode.data}
                </span>
                {hoveredNode.sourceFragment && (
                  <span className="rounded bg-violet-500/15 px-1.5 py-0.5 font-mono text-[10px] text-violet-300">
                    {hoveredNode.sourceFragment}
                  </span>
                )}
              </div>
              <div className="mt-1 flex items-center gap-3 text-[11px] text-[var(--text-secondary)]">
                <span>Depth {hoveredNode.depth}</span>
                <span>{hoveredNode.isLeaf ? 'Leaf' : 'Internal'}</span>
                <span className="text-violet-400">Click to inspect</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* DOCKED TREE INSPECTOR (Section 9) */}
        <AnimatePresence>
          {selectedNode && viewOverlay === 'auto' && activeTree && (
            <motion.div
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 14 }}
              transition={{ duration: 0.2 }}
              className="absolute right-3.5 top-3.5 z-20 w-64 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)]/95 p-4 shadow-2xl backdrop-blur-xl"
            >
              <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                <div>
                  <span className="font-mono text-[9px] font-semibold uppercase tracking-widest text-violet-400">
                    Tree Inspector
                  </span>
                  <div className="mt-0.5 flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                      Node {selectedNode.data}
                    </span>
                    <span className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                      {selectedNode.isRoot
                        ? 'Root'
                        : selectedNode.isLeaf
                          ? 'Leaf'
                          : 'Internal'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNodeValue(null)}
                  aria-label="Close Tree Inspector"
                  className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <dl className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <dt className="text-[var(--text-secondary)]">Parent Node</dt>
                  <dd>
                    {selectedNode.parent !== null ? (
                      <button
                        type="button"
                        onClick={() => setSelectedNodeValue(selectedNode.parent)}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] font-medium text-violet-300 hover:border-violet-500/50"
                      >
                        {selectedNode.parent}
                      </button>
                    ) : (
                      <span className="font-mono text-[var(--text-muted)]">None</span>
                    )}
                  </dd>
                </div>

                <div className="flex items-center justify-between">
                  <dt className="text-[var(--text-secondary)]">Left Child</dt>
                  <dd>
                    {selectedNode.left !== null ? (
                      <button
                        type="button"
                        onClick={() => setSelectedNodeValue(selectedNode.left)}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] font-medium text-violet-300 hover:border-violet-500/50"
                      >
                        {selectedNode.left}
                      </button>
                    ) : (
                      <span className="font-mono text-[var(--text-muted)]">Empty</span>
                    )}
                  </dd>
                </div>

                <div className="flex items-center justify-between">
                  <dt className="text-[var(--text-secondary)]">Right Child</dt>
                  <dd>
                    {selectedNode.right !== null ? (
                      <button
                        type="button"
                        onClick={() => setSelectedNodeValue(selectedNode.right)}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] font-medium text-violet-300 hover:border-violet-500/50"
                      >
                        {selectedNode.right}
                      </button>
                    ) : (
                      <span className="font-mono text-[var(--text-muted)]">Empty</span>
                    )}
                  </dd>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-2">
                  <dt className="text-[var(--text-secondary)]">Tree Depth</dt>
                  <dd className="font-mono font-medium tabular-nums text-[var(--text-primary)]">
                    {selectedNode.depth}
                  </dd>
                </div>

                <div className="flex items-center justify-between">
                  <dt className="text-[var(--text-secondary)]">Node Type</dt>
                  <dd className="font-mono text-[var(--text-primary)]">
                    {selectedNode.isRoot
                      ? 'Root Node'
                      : selectedNode.isLeaf
                        ? 'Leaf Node'
                        : 'Internal Node'}
                  </dd>
                </div>

                <div className="flex items-center justify-between">
                  <dt className="text-[var(--text-secondary)]">Leaf Status</dt>
                  <dd className="font-mono text-[var(--text-primary)]">
                    {selectedNode.isLeaf ? 'Yes' : 'No'}
                  </dd>
                </div>

                {selectedNode.sourceFragment && (
                  <div className="flex items-center justify-between">
                    <dt className="text-[var(--text-secondary)]">Origin</dt>
                    <dd className="font-mono text-violet-300">
                      Fragment {selectedNode.sourceFragment}
                    </dd>
                  </div>
                )}
              </dl>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Minimal Legend */}
        {activeTree && viewOverlay === 'auto' && (
          <div className="pointer-events-none absolute bottom-3 left-3.5 hidden items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)]/85 px-2.5 py-1 text-[10px] text-[var(--text-secondary)] backdrop-blur-md sm:flex">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-violet-500" /> Root
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-500" /> Search
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Attached
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-red-500" /> Error
            </span>
          </div>
        )}
      </div>

      {/* Bottom Simulation Controls Dock */}
      {hasStarted && steps.length > 0 && (
        <div className="shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-panel)] px-4 py-3">
          {currentStep && (
            <div className="mb-2.5 flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-md border border-violet-500/30 bg-violet-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-violet-300">
                    {String(currentStep.stepNumber).padStart(2, '0')} /{' '}
                    {String(steps.length).padStart(2, '0')}
                  </span>
                  <h4 className="truncate text-xs font-semibold text-[var(--text-primary)]">
                    {currentStep.title}
                  </h4>
                  {currentStep.phase === 'success' && (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  )}
                  {currentStep.phase === 'error' && (
                    <XCircle className="h-3.5 w-3.5 shrink-0 text-red-400" />
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {currentStep.description}
                </p>
              </div>
            </div>
          )}

          {/* Step Scrubber */}
          <div className="mb-2.5 flex items-center gap-1">
            {steps.map((s, idx) => {
              const isPastOrCurrent = idx <= currentStepIndex;
              const isErrorStep = s.phase === 'error';
              return (
                <button
                  key={s.stepNumber}
                  type="button"
                  onClick={() => onJumpToStep(idx)}
                  title={`Step ${s.stepNumber}: ${s.title}`}
                  className={`h-1 flex-1 rounded-full transition-all ${
                    isPastOrCurrent
                      ? isErrorStep
                        ? 'bg-red-500'
                        : 'bg-violet-500'
                      : 'bg-[var(--border-strong)] hover:bg-violet-500/40'
                  }`}
                />
              );
            })}
          </div>

          {/* Transport Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onRestart}
                title="Restart (R)"
                className="flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Restart</span>
              </button>

              <button
                type="button"
                onClick={onPrevStep}
                disabled={currentStepIndex === 0}
                title="Previous Step (Left Arrow)"
                className="flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-40"
              >
                <SkipBack className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Prev</span>
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                title="Play / Pause (Space)"
                className="flex h-8 items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-violet-500"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5 fill-current" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Play</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onNextStep}
                disabled={currentStepIndex >= steps.length - 1}
                title="Next Step (Right Arrow)"
                className="flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-40"
              >
                <span className="hidden sm:inline">Next</span>
                <SkipForward className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
                {([0.5, 1, 1.5, 2] as PlaybackSpeed[]).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => onChangeSpeed(spd)}
                    className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-medium transition-colors ${
                      speed === spd
                        ? 'bg-violet-600 text-white'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
