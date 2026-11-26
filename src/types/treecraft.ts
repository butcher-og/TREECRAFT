export interface FragmentInput {
  id: string;
  label: string; // e.g. T1, T2
  root: string; // raw input string for controlled editing
  left: string;
  right: string;
}

export interface ParsedFragment {
  id: string;
  label: string;
  index: number;
  root: number;
  left: number | null;
  right: number | null;
}

export interface TreeNode {
  data: number;
  left: TreeNode | null;
  right: TreeNode | null;
  sourceFragment?: string; // label of fragment that introduced this node
}

export interface PositionedNode {
  data: number;
  x: number;
  y: number;
  depth: number;
  parent: number | null;
  left: number | null;
  right: number | null;
  isLeaf: boolean;
  isRoot: boolean;
  sourceFragment?: string;
}

export interface PositionedEdge {
  id: string;
  from: number;
  to: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  side: 'left' | 'right';
}

export type LogStatus = 'info' | 'success' | 'warning' | 'error';

export interface ExecutionLogEntry {
  stepNumber: number;
  message: string;
  detail?: string;
  status: LogStatus;
}

export type SimulationPhase =
  | 'read'
  | 'extract-roots'
  | 'identify-main'
  | 'init-tree'
  | 'search-leaf'
  | 'leaf-found'
  | 'attach-fragment'
  | 'defer-fragment'
  | 'merge-complete'
  | 'validate-bst'
  | 'success'
  | 'error';

export interface SimulationStep {
  stepNumber: number;
  phase: SimulationPhase;
  title: string;
  description: string;
  treeSnapshot: TreeNode | null;
  mainFragmentId: string | null;
  activeFragmentId: string | null;
  mergedFragmentIds: string[];
  searchingNodeValue: number | null;
  highlightedNodeValue: number | null;
  newlyAttachedValues: number[];
  errorNodeValue: number | null;
  errorFragmentIds: string[];
  logEntry: ExecutionLogEntry;
}

export type FailureCode =
  | 'INVALID_FRAGMENT_COUNT'
  | 'INVALID_INPUT'
  | 'DUPLICATE_IDS'
  | 'MULTIPLE_ROOT_REFERENCES'
  | 'NO_UNIQUE_MAIN_ROOT'
  | 'DISCONNECTED_FRAGMENTS'
  | 'INVALID_BST_ORDERING';

export interface FailureDetail {
  code: FailureCode;
  title: string;
  explanation: string;
  suggestion: string;
  fragmentIds: string[];
  nodeValues: number[];
}

export interface FragmentValidationErrors {
  root?: string;
  left?: string;
  right?: string;
  general?: string;
}

export type TraversalType = 'inorder' | 'preorder' | 'postorder';

export interface TreeStats {
  totalNodes: number;
  leafNodes: number;
  internalNodes: number;
  height: number; // max edge depth (0 for single node)
  levels: number; // node layers (1 for single node)
  totalFragments: number;
  mergedFragments: number;
}

export interface ReconstructionResult {
  valid: boolean;
  parsedFragments: ParsedFragment[];
  fragmentErrors: Record<string, FragmentValidationErrors>;
  mainRoot: number | null;
  mainFragmentId: string | null;
  mainFragmentLabel: string | null;
  rootReferenceCounts: Record<number, number>;
  finalTree: TreeNode | null;
  mergeSequence: string[];
  steps: SimulationStep[];
  failure: FailureDetail | null;
  traversals: {
    inorder: number[];
    preorder: number[];
    postorder: number[];
  };
  stats: TreeStats;
}

export interface BuiltInExample {
  id: string;
  name: string;
  category: 'valid' | 'error';
  description: string;
  fragments: Array<{ root: number; left: number | null; right: number | null }>;
}

export interface AlgorithmReport {
  generatedAt: string;
  originalFragments: Array<{ label: string; root: number; left: number | null; right: number | null }>;
  mainRoot: number | null;
  mainFragment: string | null;
  mergeSequence: string[];
  validationStatus: 'PASSED' | 'FAILED';
  failureReason: string | null;
  finalTree: TreeNode | null;
  traversals: {
    inorder: number[];
    preorder: number[];
    postorder: number[];
  };
  statistics: TreeStats;
}
