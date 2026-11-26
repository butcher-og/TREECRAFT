import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import {
  BuiltInExample,
  FragmentInput,
  ReconstructionResult,
  TraversalType,
} from './types/treecraft';
import { BUILT_IN_EXAMPLES } from './data/examples';
import { runBstFragmentMerger, validateFragmentInputs } from './engine/bstMerger';
import { ActiveTab, Navbar } from './components/Navbar';
import { OverviewHero } from './components/OverviewHero';
import { ExamplesGallery } from './components/ExamplesGallery';
import { FragmentPanel } from './components/FragmentPanel';
import { PlaybackSpeed, TreeCanvas } from './components/TreeCanvas';
import { ExecutionLogPanel } from './components/ExecutionLogPanel';
import { ResultsAndAnalysis } from './components/ResultsAndAnalysis';
import { AlgorithmGuide } from './components/AlgorithmGuide';

let idCounter = 1;
function nextFragId() {
  idCounter += 1;
  return `frag-${Date.now()}-${idCounter}`;
}

function toFragmentInputs(
  items: Array<{ root: number; left: number | null; right: number | null }>
): FragmentInput[] {
  return items.map((item, idx) => ({
    id: nextFragId(),
    label: `T${idx + 1}`,
    root: String(item.root),
    left: item.left === null ? '' : String(item.left),
    right: item.right === null ? '' : String(item.right),
  }));
}

function renumberLabels(list: FragmentInput[]): FragmentInput[] {
  return list.map((item, idx) => ({
    ...item,
    label: `T${idx + 1}`,
  }));
}

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [presentationMode, setPresentationMode] = useState(false);
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);

  const [fragments, setFragments] = useState<FragmentInput[]>(() =>
    toFragmentInputs(BUILT_IN_EXAMPLES[0].fragments)
  );

  // Simulation state
  const [result, setResult] = useState<ReconstructionResult | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);

  // Traversal explorer animation state
  const [traversalType, setTraversalType] = useState<TraversalType>('inorder');
  const [traversalPlaying, setTraversalPlaying] = useState(false);
  const [traversalCursor, setTraversalCursor] = useState(-1);

  // Sync dark/light class on <html>
  useEffect(() => {
    const rootEl = document.documentElement;
    if (theme === 'dark') {
      rootEl.classList.add('dark');
    } else {
      rootEl.classList.remove('dark');
    }
  }, [theme]);

  const liveValidation = useMemo(
    () => validateFragmentInputs(fragments),
    [fragments]
  );

  const mergedErrors = useMemo(() => {
    if (hasStarted && result) {
      return { ...liveValidation.errors, ...result.fragmentErrors };
    }
    return liveValidation.errors;
  }, [hasStarted, liveValidation.errors, result]);

  const stopTraversal = useCallback(() => {
    setTraversalPlaying(false);
    setTraversalCursor(-1);
  }, []);

  const invalidateSimulation = useCallback(() => {
    setHasStarted(false);
    setResult(null);
    setCurrentStepIndex(0);
    setIsPlaying(false);
    stopTraversal();
  }, [stopTraversal]);

  const runSimulationWithFragments = useCallback(
    (nextFrags: FragmentInput[]) => {
      stopTraversal();
      const res = runBstFragmentMerger(nextFrags);
      setResult(res);
      setHasStarted(true);
      setCurrentStepIndex(0);
      setIsPlaying(res.steps.length > 1);
    },
    [stopTraversal]
  );

  const handleAddFragment = () => {
    invalidateSimulation();
    setFragments((prev) =>
      renumberLabels([
        ...prev,
        { id: nextFragId(), label: `T${prev.length + 1}`, root: '', left: '', right: '' },
      ])
    );
  };

  const handleUpdateFragment = (
    id: string,
    field: 'root' | 'left' | 'right',
    value: string
  ) => {
    invalidateSimulation();
    setFragments((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
  };

  const handleDeleteFragment = (id: string) => {
    invalidateSimulation();
    setFragments((prev) => renumberLabels(prev.filter((f) => f.id !== id)));
  };

  const handleClearAll = () => {
    invalidateSimulation();
    setFragments([]);
  };

  const handleLoadExample = (example: BuiltInExample, autoRun = false) => {
    const nextFrags = toFragmentInputs(example.fragments);
    setFragments(nextFrags);
    setActiveTab('workspace');
    if (autoRun) {
      runSimulationWithFragments(nextFrags);
    } else {
      invalidateSimulation();
    }
  };

  const handleImportJson = (
    items: Array<{ root: number; left: number | null; right: number | null }>
  ) => {
    invalidateSimulation();
    setFragments(toFragmentInputs(items));
  };

  const handleReset = () => {
    invalidateSimulation();
    setFragments(toFragmentInputs(BUILT_IN_EXAMPLES[0].fragments));
    setPresentationMode(false);
    setLeftCollapsed(false);
    setRightCollapsed(false);
  };

  const handleReconstruct = () => {
    runSimulationWithFragments(fragments);
  };

  // Simulation playback timer
  useEffect(() => {
    if (!hasStarted || !isPlaying || !result) return;
    if (currentStepIndex >= result.steps.length - 1) {
      setIsPlaying(false);
      return;
    }

    const baseMs = 950;
    const intervalMs = Math.round(baseMs / speed);

    const timer = window.setTimeout(() => {
      setCurrentStepIndex((prev) => Math.min(result.steps.length - 1, prev + 1));
    }, intervalMs);

    return () => window.clearTimeout(timer);
  }, [currentStepIndex, hasStarted, isPlaying, result, speed]);

  // Traversal animation timer
  useEffect(() => {
    if (!traversalPlaying || !result || !result.valid) return;
    const seq = result.traversals[traversalType];
    if (traversalCursor >= seq.length - 1) {
      setTraversalPlaying(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setTraversalCursor((prev) => prev + 1);
    }, 680);

    return () => window.clearTimeout(timer);
  }, [result, traversalCursor, traversalPlaying, traversalType]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeTab !== 'workspace' || !hasStarted || !result) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((prev) => {
          if (!prev && currentStepIndex >= result.steps.length - 1) {
            setCurrentStepIndex(0);
          }
          return !prev;
        });
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentStepIndex((prev) => Math.min(result.steps.length - 1, prev + 1));
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentStepIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        setCurrentStepIndex(0);
        setIsPlaying(result.steps.length > 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, currentStepIndex, hasStarted, result]);

  const currentStep =
    hasStarted && result ? result.steps[currentStepIndex] ?? null : null;

  const simulationCompleted = Boolean(
    hasStarted &&
      result &&
      result.valid &&
      currentStepIndex === result.steps.length - 1
  );

  const isAtErrorStep = Boolean(
    hasStarted && result && !result.valid && currentStep?.phase === 'error'
  );

  const activeTraversalSeq =
    result && result.valid ? result.traversals[traversalType] : [];
  const traversalActiveValue =
    traversalCursor >= 0 && traversalCursor < activeTraversalSeq.length
      ? activeTraversalSeq[traversalCursor]
      : null;
  const traversalVisitedValues =
    traversalCursor >= 0 ? activeTraversalSeq.slice(0, traversalCursor + 1) : [];

  // Dynamic responsive column template for unified workbench
  const showLeftPanel = !presentationMode && !leftCollapsed;
  const showRightPanel = !rightCollapsed;

  let desktopGridCols = 'lg:grid-cols-[minmax(0,1fr)]';
  if (showLeftPanel && showRightPanel) {
    desktopGridCols =
      'lg:grid-cols-[276px_minmax(0,1fr)_292px] xl:grid-cols-[296px_minmax(0,1fr)_316px]';
  } else if (showLeftPanel && !showRightPanel) {
    desktopGridCols = 'lg:grid-cols-[296px_minmax(0,1fr)]';
  } else if (!showLeftPanel && showRightPanel) {
    desktopGridCols = 'lg:grid-cols-[minmax(0,1fr)_316px]';
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <Navbar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          presentationMode={presentationMode}
          onTogglePresentation={() => setPresentationMode((p) => !p)}
          onReset={handleReset}
        />

        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="tab-overview"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <OverviewHero
                onStartReconstruction={() => {
                  setActiveTab('workspace');
                }}
                onExploreExample={() => {
                  handleLoadExample(BUILT_IN_EXAMPLES[0], true);
                }}
              />
            </motion.div>
          )}

          {activeTab === 'examples' && (
            <motion.div
              key="tab-examples"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <ExamplesGallery onSelectExample={handleLoadExample} />
            </motion.div>
          )}

          {activeTab === 'guide' && (
            <motion.div
              key="tab-guide"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <AlgorithmGuide />
            </motion.div>
          )}

          {activeTab === 'workspace' && (
            <motion.main
              key="tab-workspace"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mx-auto max-w-[1720px] px-3 py-4 sm:px-5"
            >
              {/* Unified Architectural Studio Workbench */}
              <div
                className={`grid overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-panel)] shadow-2xl ${desktopGridCols}`}
              >
                {/* LEFT: FRAGMENT BUILDER */}
                {showLeftPanel && (
                  <div className="border-b border-[var(--border-subtle)] lg:h-[660px] lg:border-b-0 lg:border-r">
                    <FragmentPanel
                      fragments={fragments}
                      fragmentErrors={mergedErrors}
                      mainFragmentId={currentStep?.mainFragmentId ?? null}
                      activeFragmentId={currentStep?.activeFragmentId ?? null}
                      mergedFragmentIds={currentStep?.mergedFragmentIds ?? []}
                      errorFragmentIds={currentStep?.errorFragmentIds ?? []}
                      onAddFragment={handleAddFragment}
                      onUpdateFragment={handleUpdateFragment}
                      onDeleteFragment={handleDeleteFragment}
                      onClearAll={handleClearAll}
                      onLoadExample={(ex) => handleLoadExample(ex, false)}
                      onImportJson={handleImportJson}
                      onReconstruct={handleReconstruct}
                      onCollapse={() => setLeftCollapsed(true)}
                    />
                  </div>
                )}

                {/* CENTRE: LARGE BST VISUALIZATION */}
                <div className={presentationMode ? 'lg:h-[700px]' : 'lg:h-[660px]'}>
                  <TreeCanvas
                    fragments={fragments}
                    hasStarted={hasStarted}
                    isPlaying={isPlaying}
                    speed={speed}
                    steps={result?.steps ?? []}
                    currentStepIndex={currentStepIndex}
                    isValidResult={result?.valid ?? null}
                    traversalActiveValue={traversalActiveValue}
                    traversalVisitedValues={traversalVisitedValues}
                    leftCollapsed={!presentationMode && leftCollapsed}
                    rightCollapsed={rightCollapsed}
                    onExpandLeft={() => setLeftCollapsed(false)}
                    onExpandRight={() => setRightCollapsed(false)}
                    onTogglePlay={() => {
                      if (!result) return;
                      if (!isPlaying && currentStepIndex >= result.steps.length - 1) {
                        setCurrentStepIndex(0);
                      }
                      setIsPlaying((p) => !p);
                    }}
                    onPrevStep={() => {
                      setIsPlaying(false);
                      setCurrentStepIndex((prev) => Math.max(0, prev - 1));
                    }}
                    onNextStep={() => {
                      if (!result) return;
                      setIsPlaying(false);
                      setCurrentStepIndex((prev) =>
                        Math.min(result.steps.length - 1, prev + 1)
                      );
                    }}
                    onRestart={() => {
                      if (!result) return;
                      setCurrentStepIndex(0);
                      setIsPlaying(result.steps.length > 1);
                    }}
                    onChangeSpeed={setSpeed}
                    onJumpToStep={(idx) => {
                      setIsPlaying(false);
                      setCurrentStepIndex(idx);
                    }}
                    onLoadDefaultExample={() =>
                      handleLoadExample(BUILT_IN_EXAMPLES[0], false)
                    }
                  />
                </div>

                {/* RIGHT: ALGORITHM EXECUTION */}
                {showRightPanel && (
                  <div
                    className={`border-t border-[var(--border-subtle)] lg:border-l lg:border-t-0 ${
                      presentationMode ? 'lg:h-[700px]' : 'lg:h-[660px]'
                    }`}
                  >
                    <ExecutionLogPanel
                      steps={result?.steps ?? []}
                      currentStepIndex={currentStepIndex}
                      hasStarted={hasStarted}
                      failure={result?.failure ?? null}
                      onSelectStep={(idx) => {
                        setIsPlaying(false);
                        setCurrentStepIndex(idx);
                      }}
                      onCollapse={() => setRightCollapsed(true)}
                    />
                  </div>
                )}
              </div>

              {/* Premium Results Experience & Failure Diagnostics */}
              {result && !presentationMode && (
                <ResultsAndAnalysis
                  result={result}
                  simulationCompleted={simulationCompleted}
                  isAtErrorStep={isAtErrorStep}
                  traversalType={traversalType}
                  traversalPlaying={traversalPlaying}
                  traversalCursor={traversalCursor}
                  onSelectTraversal={(type) => {
                    setTraversalType(type);
                    setTraversalPlaying(false);
                    setTraversalCursor(-1);
                  }}
                  onToggleTraversalPlay={() => {
                    if (!result.valid) return;
                    const seq = result.traversals[traversalType];
                    if (!traversalPlaying && traversalCursor >= seq.length - 1) {
                      setTraversalCursor(0);
                      setTraversalPlaying(true);
                    } else {
                      if (traversalCursor < 0) setTraversalCursor(0);
                      setTraversalPlaying((p) => !p);
                    }
                  }}
                  onResetTraversal={stopTraversal}
                />
              )}
            </motion.main>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;
