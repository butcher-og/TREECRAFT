import {
  FailureDetail,
  FragmentInput,
  FragmentValidationErrors,
  ParsedFragment,
  ReconstructionResult,
  SimulationStep,
  TreeNode,
  TreeStats,
} from '../types/treecraft';

function cloneTree(node: TreeNode | null): TreeNode | null {
  if (!node) return null;
  return {
    data: node.data,
    sourceFragment: node.sourceFragment,
    left: cloneTree(node.left),
    right: cloneTree(node.right),
  };
}

function createNode(val: number, sourceFragment?: string): TreeNode {
  return {
    data: val,
    left: null,
    right: null,
    sourceFragment,
  };
}

/**
 * Faithful TypeScript equivalent of C++ `findLeaf(node* root, int val)`
 * Performs preorder DFS looking for a leaf node whose value equals `val`.
 */
export function findLeaf(root: TreeNode | null, val: number): TreeNode | null {
  if (root === null) return null;
  if (root.data === val && root.left === null && root.right === null) {
    return root;
  }
  const leftResult = findLeaf(root.left, val);
  if (leftResult !== null) {
    return leftResult;
  }
  return findLeaf(root.right, val);
}

/**
 * Faithful TypeScript equivalent of C++ `validateBST(node* root, long long minVal, long long maxVal)`
 * Enhanced to capture exact violation diagnostics for educational visualization.
 */
interface BstViolation {
  nodeValue: number;
  minVal: number;
  maxVal: number;
  reason: string;
}

function validateBSTWithDetails(
  root: TreeNode | null,
  minVal: number,
  maxVal: number
): BstViolation | null {
  if (root === null) return null;

  if (root.data <= minVal || root.data >= maxVal) {
    const minLabel = minVal === -Infinity ? '-∞' : String(minVal);
    const maxLabel = maxVal === Infinity ? '+∞' : String(maxVal);
    const reason =
      root.data <= minVal
        ? `Node ${root.data} must be strictly greater than ${minLabel} to sit in this right subtree.`
        : `Node ${root.data} must be strictly less than ${maxLabel} to sit in this left subtree.`;

    return {
      nodeValue: root.data,
      minVal,
      maxVal,
      reason: `${reason} Allowed range: (${minLabel}, ${maxLabel}).`,
    };
  }

  return (
    validateBSTWithDetails(root.left, minVal, root.data) ||
    validateBSTWithDetails(root.right, root.data, maxVal)
  );
}

export function computeTraversals(root: TreeNode | null) {
  const inorder: number[] = [];
  const preorder: number[] = [];
  const postorder: number[] = [];

  function walkInorder(n: TreeNode | null) {
    if (!n) return;
    walkInorder(n.left);
    inorder.push(n.data);
    walkInorder(n.right);
  }

  function walkPreorder(n: TreeNode | null) {
    if (!n) return;
    preorder.push(n.data);
    walkPreorder(n.left);
    walkPreorder(n.right);
  }

  function walkPostorder(n: TreeNode | null) {
    if (!n) return;
    walkPostorder(n.left);
    walkPostorder(n.right);
    postorder.push(n.data);
  }

  walkInorder(root);
  walkPreorder(root);
  walkPostorder(root);

  return { inorder, preorder, postorder };
}

export function computeTreeStats(
  root: TreeNode | null,
  totalFragments: number,
  mergedFragments: number
): TreeStats {
  if (!root) {
    return {
      totalNodes: 0,
      leafNodes: 0,
      internalNodes: 0,
      height: 0,
      levels: 0,
      totalFragments,
      mergedFragments,
    };
  }

  let totalNodes = 0;
  let leafNodes = 0;
  let maxDepth = 0;

  function walk(node: TreeNode, depth: number) {
    totalNodes++;
    maxDepth = Math.max(maxDepth, depth);
    if (!node.left && !node.right) {
      leafNodes++;
    }
    if (node.left) walk(node.left, depth + 1);
    if (node.right) walk(node.right, depth + 1);
  }

  walk(root, 0);

  return {
    totalNodes,
    leafNodes,
    internalNodes: totalNodes - leafNodes,
    height: maxDepth,
    levels: maxDepth + 1,
    totalFragments,
    mergedFragments,
  };
}

function parseStrictInteger(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  if (!/^-?\d+$/.test(trimmed)) return NaN;
  const num = Number(trimmed);
  if (!Number.isSafeInteger(num)) return NaN;
  return num;
}

/**
 * Validates raw FragmentInput cards and preserves left/right positions strictly.
 */
export function validateFragmentInputs(inputs: FragmentInput[]): {
  parsed: ParsedFragment[];
  errors: Record<string, FragmentValidationErrors>;
  hasErrors: boolean;
  failure: FailureDetail | null;
} {
  const errors: Record<string, FragmentValidationErrors> = {};
  const parsed: ParsedFragment[] = [];

  if (inputs.length < 1 || inputs.length > 100) {
    return {
      parsed: [],
      errors,
      hasErrors: true,
      failure: {
        code: 'INVALID_FRAGMENT_COUNT',
        title: 'Invalid Fragment Count',
        explanation:
          inputs.length === 0
            ? 'At least 1 fragment is required to reconstruct a Binary Search Tree.'
            : `Received ${inputs.length} fragments, exceeding the maximum limit of 100.`,
        suggestion: 'Add between 1 and 100 valid BST fragments before reconstructing.',
        fragmentIds: [],
        nodeValues: [],
      },
    };
  }

  let hasFieldError = false;

  inputs.forEach((frag, idx) => {
    const ferr: FragmentValidationErrors = {};
    const rootTrim = frag.root.trim();
    const rootVal = parseStrictInteger(frag.root);

    if (rootTrim === '' || rootVal === null) {
      ferr.root = 'Root ID is required.';
      hasFieldError = true;
    } else if (Number.isNaN(rootVal)) {
      ferr.root = 'Must be an integer.';
      hasFieldError = true;
    }

    const leftVal = parseStrictInteger(frag.left);
    if (leftVal !== null && Number.isNaN(leftVal)) {
      ferr.left = 'Must be an integer.';
      hasFieldError = true;
    }

    const rightVal = parseStrictInteger(frag.right);
    if (rightVal !== null && Number.isNaN(rightVal)) {
      ferr.right = 'Must be an integer.';
      hasFieldError = true;
    }

    // Intra-fragment duplicate checks
    if (
      rootVal !== null &&
      !Number.isNaN(rootVal) &&
      leftVal !== null &&
      !Number.isNaN(leftVal) &&
      rootVal === leftVal
    ) {
      ferr.left = 'Left child cannot equal root.';
      hasFieldError = true;
    }

    if (
      rootVal !== null &&
      !Number.isNaN(rootVal) &&
      rightVal !== null &&
      !Number.isNaN(rightVal) &&
      rootVal === rightVal
    ) {
      ferr.right = 'Right child cannot equal root.';
      hasFieldError = true;
    }

    if (
      leftVal !== null &&
      !Number.isNaN(leftVal) &&
      rightVal !== null &&
      !Number.isNaN(rightVal) &&
      leftVal === rightVal
    ) {
      ferr.right = 'Left and right children cannot share the same ID.';
      hasFieldError = true;
    }

    if (Object.keys(ferr).length > 0) {
      errors[frag.id] = ferr;
    } else if (rootVal !== null) {
      parsed.push({
        id: frag.id,
        label: frag.label,
        index: idx,
        root: rootVal,
        left: leftVal,
        right: rightVal,
      });
    }
  });

  if (hasFieldError) {
    const offendingIds = Object.keys(errors);
    return {
      parsed,
      errors,
      hasErrors: true,
      failure: {
        code: 'INVALID_INPUT',
        title: 'Invalid Fragment Input',
        explanation:
          'One or more fragment cards contain missing root IDs, non-integer inputs, or duplicate values within the same fragment.',
        suggestion: 'Fix the highlighted fields in the Fragment Editor and try again.',
        fragmentIds: offendingIds,
        nodeValues: [],
      },
    };
  }

  // Unique fragment root IDs check
  const rootMap = new Map<number, ParsedFragment[]>();
  parsed.forEach((f) => {
    const list = rootMap.get(f.root) ?? [];
    list.push(f);
    rootMap.set(f.root, list);
  });

  const duplicateRoots: Array<{ root: number; frags: ParsedFragment[] }> = [];
  rootMap.forEach((frags, root) => {
    if (frags.length > 1) {
      duplicateRoots.push({ root, frags });
    }
  });

  if (duplicateRoots.length > 0) {
    const dup = duplicateRoots[0];
    dup.frags.forEach((f) => {
      errors[f.id] = {
        ...errors[f.id],
        root: `Duplicate root ID ${dup.root}.`,
      };
    });
    return {
      parsed,
      errors,
      hasErrors: true,
      failure: {
        code: 'DUPLICATE_IDS',
        title: 'Duplicate Fragment Root IDs',
        explanation: `Root value ${dup.root} appears in multiple fragments (${dup.frags
          .map((f) => f.label)
          .join(', ')}). Every fragment root ID must be unique.`,
        suggestion: `Assign unique root IDs or merge the conflicting fragments so ${dup.root} has only one definition.`,
        fragmentIds: dup.frags.map((f) => f.id),
        nodeValues: [dup.root],
      },
    };
  }

  return { parsed, errors, hasErrors: false, failure: null };
}

/**
 * Runs the complete C++-faithful BST Fragment Merger algorithm and builds
 * synchronized step-by-step simulation frames and execution logs.
 */
export function runBstFragmentMerger(inputs: FragmentInput[]): ReconstructionResult {
  const emptyResult = (
    errors: Record<string, FragmentValidationErrors>,
    failure: FailureDetail,
    parsed: ParsedFragment[] = []
  ): ReconstructionResult => ({
    valid: false,
    parsedFragments: parsed,
    fragmentErrors: errors,
    mainRoot: null,
    mainFragmentId: null,
    mainFragmentLabel: null,
    rootReferenceCounts: {},
    finalTree: null,
    mergeSequence: [],
    steps: [
      {
        stepNumber: 1,
        phase: 'error',
        title: failure.title,
        description: failure.explanation,
        treeSnapshot: null,
        mainFragmentId: null,
        activeFragmentId: failure.fragmentIds[0] ?? null,
        mergedFragmentIds: [],
        searchingNodeValue: null,
        highlightedNodeValue: null,
        newlyAttachedValues: [],
        errorNodeValue: failure.nodeValues[0] ?? null,
        errorFragmentIds: failure.fragmentIds,
        logEntry: {
          stepNumber: 1,
          message: failure.title,
          detail: failure.explanation,
          status: 'error',
        },
      },
    ],
    failure,
    traversals: { inorder: [], preorder: [], postorder: [] },
    stats: computeTreeStats(null, inputs.length, 0),
  });

  const validation = validateFragmentInputs(inputs);
  if (validation.hasErrors && validation.failure) {
    return emptyResult(validation.errors, validation.failure, validation.parsed);
  }

  const frags = validation.parsed;
  const fragmentErrors: Record<string, FragmentValidationErrors> = {};
  const steps: SimulationStep[] = [];
  let stepCounter = 0;

  const pushStep = (
    step: Omit<SimulationStep, 'stepNumber' | 'logEntry'> & {
      logMessage: string;
      logDetail?: string;
      logStatus: 'info' | 'success' | 'warning' | 'error';
    }
  ) => {
    stepCounter += 1;
    steps.push({
      stepNumber: stepCounter,
      phase: step.phase,
      title: step.title,
      description: step.description,
      treeSnapshot: cloneTree(step.treeSnapshot),
      mainFragmentId: step.mainFragmentId,
      activeFragmentId: step.activeFragmentId,
      mergedFragmentIds: [...step.mergedFragmentIds],
      searchingNodeValue: step.searchingNodeValue,
      highlightedNodeValue: step.highlightedNodeValue,
      newlyAttachedValues: [...step.newlyAttachedValues],
      errorNodeValue: step.errorNodeValue,
      errorFragmentIds: [...step.errorFragmentIds],
      logEntry: {
        stepNumber: stepCounter,
        message: step.logMessage,
        detail: step.logDetail,
        status: step.logStatus,
      },
    });
  };

  // Step 1: Reading fragments
  pushStep({
    phase: 'read',
    title: 'Reading Input Fragments',
    description: `Loaded ${frags.length} BST fragment${frags.length === 1 ? '' : 's'} (${frags
      .map((f) => f.label)
      .join(', ')}). Validated size bounds and integer IDs.`,
    treeSnapshot: null,
    mainFragmentId: null,
    activeFragmentId: null,
    mergedFragmentIds: [],
    searchingNodeValue: null,
    highlightedNodeValue: null,
    newlyAttachedValues: [],
    errorNodeValue: null,
    errorFragmentIds: [],
    logMessage: `Reading ${frags.length} fragment${frags.length === 1 ? '' : 's'}.`,
    logDetail: frags.map((f) => `${f.label}[${f.root}]`).join(' · '),
    logStatus: 'info',
  });

  // Check duplicate child values across all fragments (even for non-root leaves)
  const childOccurrences = new Map<number, ParsedFragment[]>();
  frags.forEach((f) => {
    if (f.left !== null) {
      const list = childOccurrences.get(f.left) ?? [];
      list.push(f);
      childOccurrences.set(f.left, list);
    }
    if (f.right !== null) {
      const list = childOccurrences.get(f.right) ?? [];
      list.push(f);
      childOccurrences.set(f.right, list);
    }
  });

  // Faithful extractroot(): compute count[i] for each fragment root
  const rootCounts: Record<number, number> = {};
  const multiRefRoots: Array<{ frag: ParsedFragment; refs: ParsedFragment[] }> = [];
  const mainCandidates: ParsedFragment[] = [];

  frags.forEach((f) => {
    const refs = childOccurrences.get(f.root) ?? [];
    rootCounts[f.root] = refs.length;
    if (refs.length > 1) {
      multiRefRoots.push({ frag: f, refs });
    } else if (refs.length === 0) {
      mainCandidates.push(f);
    }
  });

  // Step 2: Extracting root IDs
  pushStep({
    phase: 'extract-roots',
    title: 'Extracting Root IDs',
    description: `Extracted fragment roots: ${frags
      .map((f) => `${f.root}`)
      .join(', ')}. Counting how many times each root appears as a child in other fragments.`,
    treeSnapshot: null,
    mainFragmentId: null,
    activeFragmentId: null,
    mergedFragmentIds: [],
    searchingNodeValue: null,
    highlightedNodeValue: null,
    newlyAttachedValues: [],
    errorNodeValue: null,
    errorFragmentIds: [],
    logMessage: `Extracting root IDs: ${frags.map((f) => f.root).join(', ')}.`,
    logDetail: frags.map((f) => `${f.root} (refs: ${rootCounts[f.root]})`).join(', '),
    logStatus: 'info',
  });

  // Check multiple references to a fragment root (count[i] > 1)
  if (multiRefRoots.length > 0) {
    const bad = multiRefRoots[0];
    const involvedIds = [bad.frag.id, ...bad.refs.map((r) => r.id)];
    bad.refs.forEach((r) => {
      if (r.left === bad.frag.root) {
        fragmentErrors[r.id] = {
          ...fragmentErrors[r.id],
          left: `Root ${bad.frag.root} is referenced multiple times.`,
        };
      }
      if (r.right === bad.frag.root) {
        fragmentErrors[r.id] = {
          ...fragmentErrors[r.id],
          right: `Root ${bad.frag.root} is referenced multiple times.`,
        };
      }
    });

    const failure: FailureDetail = {
      code: 'MULTIPLE_ROOT_REFERENCES',
      title: 'Multiple References to a Fragment Root',
      explanation: `Fragment ${bad.frag.label} (root ${bad.frag.root}) is referenced as a child ${
        bad.refs.length
      } times (in ${bad.refs.map((r) => r.label).join(' and ')}). In a valid tree, every non-root node has exactly one parent.`,
      suggestion: `Remove the duplicate child reference to ${bad.frag.root} so each fragment root is referenced at most once.`,
      fragmentIds: involvedIds,
      nodeValues: [bad.frag.root],
    };

    pushStep({
      phase: 'error',
      title: failure.title,
      description: failure.explanation,
      treeSnapshot: null,
      mainFragmentId: null,
      activeFragmentId: bad.frag.id,
      mergedFragmentIds: [],
      searchingNodeValue: null,
      highlightedNodeValue: null,
      newlyAttachedValues: [],
      errorNodeValue: bad.frag.root,
      errorFragmentIds: involvedIds,
      logMessage: `Error: Multiple references to root ${bad.frag.root}.`,
      logDetail: failure.explanation,
      logStatus: 'error',
    });

    return {
      valid: false,
      parsedFragments: frags,
      fragmentErrors,
      mainRoot: null,
      mainFragmentId: null,
      mainFragmentLabel: null,
      rootReferenceCounts: rootCounts,
      finalTree: null,
      mergeSequence: [],
      steps,
      failure,
      traversals: { inorder: [], preorder: [], postorder: [] },
      stats: computeTreeStats(null, frags.length, 0),
    };
  }

  // Check duplicate non-root child IDs
  const duplicateChildIds: Array<{ val: number; refs: ParsedFragment[] }> = [];
  childOccurrences.forEach((refs, val) => {
    if (refs.length > 1) {
      duplicateChildIds.push({ val, refs });
    }
  });

  if (duplicateChildIds.length > 0) {
    const dup = duplicateChildIds[0];
    const involvedIds = dup.refs.map((r) => r.id);
    dup.refs.forEach((r) => {
      if (r.left === dup.val) {
        fragmentErrors[r.id] = { ...fragmentErrors[r.id], left: `Duplicate node ID ${dup.val}.` };
      }
      if (r.right === dup.val) {
        fragmentErrors[r.id] = { ...fragmentErrors[r.id], right: `Duplicate node ID ${dup.val}.` };
      }
    });

    const failure: FailureDetail = {
      code: 'DUPLICATE_IDS',
      title: 'Duplicate Node IDs Across Fragments',
      explanation: `Node value ${dup.val} appears as a child in multiple fragments (${dup.refs
        .map((r) => r.label)
        .join(' and ')}). Strict BSTs cannot contain duplicate keys.`,
      suggestion: `Ensure every node value in the reconstructed tree is unique by editing ${dup.val} in one of the fragments.`,
      fragmentIds: involvedIds,
      nodeValues: [dup.val],
    };

    pushStep({
      phase: 'error',
      title: failure.title,
      description: failure.explanation,
      treeSnapshot: null,
      mainFragmentId: null,
      activeFragmentId: involvedIds[0],
      mergedFragmentIds: [],
      searchingNodeValue: null,
      highlightedNodeValue: null,
      newlyAttachedValues: [],
      errorNodeValue: dup.val,
      errorFragmentIds: involvedIds,
      logMessage: `Error: Duplicate node ID ${dup.val}.`,
      logDetail: failure.explanation,
      logStatus: 'error',
    });

    return {
      valid: false,
      parsedFragments: frags,
      fragmentErrors,
      mainRoot: null,
      mainFragmentId: null,
      mainFragmentLabel: null,
      rootReferenceCounts: rootCounts,
      finalTree: null,
      mergeSequence: [],
      steps,
      failure,
      traversals: { inorder: [], preorder: [], postorder: [] },
      stats: computeTreeStats(null, frags.length, 0),
    };
  }

  // Check unique main root (main.size() != 1)
  if (mainCandidates.length !== 1) {
    const isCycle = mainCandidates.length === 0;
    const candidateIds = isCycle ? frags.map((f) => f.id) : mainCandidates.map((f) => f.id);
    const candidateRoots = mainCandidates.map((f) => f.root);

    if (!isCycle) {
      mainCandidates.forEach((f) => {
        fragmentErrors[f.id] = {
          ...fragmentErrors[f.id],
          general: `Candidate main root (${f.root}) has 0 incoming references.`,
        };
      });
    }

    const failure: FailureDetail = {
      code: 'NO_UNIQUE_MAIN_ROOT',
      title: isCycle ? 'No Main Root Found (Cycle Detected)' : 'Multiple Possible Main Roots',
      explanation: isCycle
        ? 'Every fragment root appears as a child in another fragment, creating a cycle with no top-level root.'
        : `Found ${mainCandidates.length} candidate main roots (${candidateRoots.join(
            ', '
          )}) with zero parent references. A single tree must have exactly one main root.`,
      suggestion: isCycle
        ? 'Break the cycle so one fragment root is not referenced as a child by any other fragment.'
        : `Connect the fragments by making ${candidateRoots
            .slice(1)
            .join(', ')} appear as a child leaf in another fragment, or remove disconnected fragments.`,
      fragmentIds: candidateIds,
      nodeValues: candidateRoots,
    };

    pushStep({
      phase: 'error',
      title: failure.title,
      description: failure.explanation,
      treeSnapshot: null,
      mainFragmentId: null,
      activeFragmentId: candidateIds[0] ?? null,
      mergedFragmentIds: [],
      searchingNodeValue: null,
      highlightedNodeValue: null,
      newlyAttachedValues: [],
      errorNodeValue: candidateRoots[0] ?? null,
      errorFragmentIds: candidateIds,
      logMessage: isCycle
        ? 'Error: No main root found (cycle detected).'
        : `Error: Multiple candidate main roots (${candidateRoots.join(', ')}).`,
      logDetail: failure.explanation,
      logStatus: 'error',
    });

    return {
      valid: false,
      parsedFragments: frags,
      fragmentErrors,
      mainRoot: null,
      mainFragmentId: null,
      mainFragmentLabel: null,
      rootReferenceCounts: rootCounts,
      finalTree: null,
      mergeSequence: [],
      steps,
      failure,
      traversals: { inorder: [], preorder: [], postorder: [] },
      stats: computeTreeStats(null, frags.length, 0),
    };
  }

  // Unique main root found!
  const mainFrag = mainCandidates[0];
  const mainRoot = mainFrag.root;

  pushStep({
    phase: 'identify-main',
    title: `Main Fragment Identified: ${mainFrag.label}`,
    description: `Root ${mainRoot} has 0 incoming references across all fragments. ${mainFrag.label} is the main fragment.`,
    treeSnapshot: null,
    mainFragmentId: mainFrag.id,
    activeFragmentId: mainFrag.id,
    mergedFragmentIds: [],
    searchingNodeValue: null,
    highlightedNodeValue: null,
    newlyAttachedValues: [],
    errorNodeValue: null,
    errorFragmentIds: [],
    logMessage: `Identifying main root: ${mainRoot} (${mainFrag.label}).`,
    logStatus: 'success',
  });

  // Create initial tree from main fragment
  const tree = createNode(mainFrag.root, mainFrag.label);
  const initAdded = [mainFrag.root];
  if (mainFrag.left !== null) {
    tree.left = createNode(mainFrag.left, mainFrag.label);
    initAdded.push(mainFrag.left);
  }
  if (mainFrag.right !== null) {
    tree.right = createNode(mainFrag.right, mainFrag.label);
    initAdded.push(mainFrag.right);
  }

  const used = new Array<boolean>(frags.length).fill(false);
  used[mainFrag.index] = true;
  const mergedFragmentIds = [mainFrag.id];
  const mergeSequence = [mainFrag.label];

  pushStep({
    phase: 'init-tree',
    title: `Creating Initial Tree Using ${mainFrag.label}`,
    description: `Placed ${mainFrag.label} (root ${mainFrag.root}${
      mainFrag.left !== null ? `, left ${mainFrag.left}` : ''
    }${mainFrag.right !== null ? `, right ${mainFrag.right}` : ''}) into the workspace.`,
    treeSnapshot: tree,
    mainFragmentId: mainFrag.id,
    activeFragmentId: mainFrag.id,
    mergedFragmentIds,
    searchingNodeValue: null,
    highlightedNodeValue: mainFrag.root,
    newlyAttachedValues: initAdded,
    errorNodeValue: null,
    errorFragmentIds: [],
    logMessage: `Creating initial tree using ${mainFrag.label}.`,
    logStatus: 'info',
  });

  // Merge remaining fragments using C++ `while (remaining > 0)` algorithm
  let remaining = frags.length - 1;
  while (remaining > 0) {
    let progress = false;

    for (let i = 0; i < frags.length; i++) {
      if (used[i]) continue;
      const frag = frags[i];

      // Search step
      pushStep({
        phase: 'search-leaf',
        title: `Searching for Leaf Node ${frag.root}`,
        description: `Running findLeaf(tree, ${frag.root}) to locate where fragment ${frag.label} can attach.`,
        treeSnapshot: tree,
        mainFragmentId: mainFrag.id,
        activeFragmentId: frag.id,
        mergedFragmentIds,
        searchingNodeValue: frag.root,
        highlightedNodeValue: null,
        newlyAttachedValues: [],
        errorNodeValue: null,
        errorFragmentIds: [],
        logMessage: `Searching for leaf node ${frag.root} (${frag.label}).`,
        logStatus: 'info',
      });

      const targetLeaf = findLeaf(tree, frag.root);

      if (targetLeaf !== null) {
        // Matching leaf found
        pushStep({
          phase: 'leaf-found',
          title: `Matching Leaf ${frag.root} Found`,
          description: `Located leaf node ${frag.root} in the active tree. Ready to attach ${frag.label}.`,
          treeSnapshot: tree,
          mainFragmentId: mainFrag.id,
          activeFragmentId: frag.id,
          mergedFragmentIds,
          searchingNodeValue: null,
          highlightedNodeValue: frag.root,
          newlyAttachedValues: [],
          errorNodeValue: null,
          errorFragmentIds: [],
          logMessage: `Matching leaf ${frag.root} found.`,
          logStatus: 'info',
        });

        // Attach children preserving left/right positions strictly
        const attachedVals: number[] = [];
        if (frag.left !== null) {
          targetLeaf.left = createNode(frag.left, frag.label);
          attachedVals.push(frag.left);
        }
        if (frag.right !== null) {
          targetLeaf.right = createNode(frag.right, frag.label);
          attachedVals.push(frag.right);
        }

        used[i] = true;
        remaining -= 1;
        progress = true;
        mergedFragmentIds.push(frag.id);
        mergeSequence.push(frag.label);

        pushStep({
          phase: 'attach-fragment',
          title: `${frag.label} Attached to Node ${frag.root}`,
          description:
            attachedVals.length > 0
              ? `Merged ${frag.label} onto leaf ${frag.root} (${
                  frag.left !== null ? `left → ${frag.left}` : ''
                }${frag.left !== null && frag.right !== null ? ', ' : ''}${
                  frag.right !== null ? `right → ${frag.right}` : ''
                }).`
              : `Matched single-node fragment ${frag.label} at leaf ${frag.root}.`,
          treeSnapshot: tree,
          mainFragmentId: mainFrag.id,
          activeFragmentId: frag.id,
          mergedFragmentIds,
          searchingNodeValue: null,
          highlightedNodeValue: frag.root,
          newlyAttachedValues: attachedVals,
          errorNodeValue: null,
          errorFragmentIds: [],
          logMessage: `${frag.label} merged successfully.`,
          logStatus: 'success',
        });
      } else {
        // Not currently a leaf in tree; deferred to next pass
        pushStep({
          phase: 'defer-fragment',
          title: `Deferring ${frag.label} (Leaf ${frag.root} Not Ready)`,
          description: `Leaf ${frag.root} is not yet exposed in the tree. Deferring ${frag.label} until its parent fragment merges.`,
          treeSnapshot: tree,
          mainFragmentId: mainFrag.id,
          activeFragmentId: frag.id,
          mergedFragmentIds,
          searchingNodeValue: frag.root,
          highlightedNodeValue: null,
          newlyAttachedValues: [],
          errorNodeValue: null,
          errorFragmentIds: [],
          logMessage: `Leaf ${frag.root} not in tree yet — deferring ${frag.label}.`,
          logStatus: 'warning',
        });
      }
    }

    if (!progress) {
      const unmerged = frags.filter((_, idx) => !used[idx]);
      unmerged.forEach((f) => {
        fragmentErrors[f.id] = {
          ...fragmentErrors[f.id],
          root: `Could not attach to any leaf in the tree.`,
        };
      });

      const failure: FailureDetail = {
        code: 'DISCONNECTED_FRAGMENTS',
        title: 'Disconnected or Unmergeable Fragments',
        explanation: `No remaining fragment could attach to a leaf in the reconstructed tree. Unmerged fragment${
          unmerged.length > 1 ? 's' : ''
        }: ${unmerged.map((f) => `${f.label} (root ${f.root})`).join(', ')}.`,
        suggestion:
          'Verify that each non-main fragment root matches an existing leaf node in another fragment (and has no circular dependencies).',
        fragmentIds: unmerged.map((f) => f.id),
        nodeValues: unmerged.map((f) => f.root),
      };

      pushStep({
        phase: 'error',
        title: failure.title,
        description: failure.explanation,
        treeSnapshot: tree,
        mainFragmentId: mainFrag.id,
        activeFragmentId: unmerged[0]?.id ?? null,
        mergedFragmentIds,
        searchingNodeValue: null,
        highlightedNodeValue: null,
        newlyAttachedValues: [],
        errorNodeValue: null,
        errorFragmentIds: unmerged.map((f) => f.id),
        logMessage: `Merge halted: disconnected fragments (${unmerged
          .map((f) => f.label)
          .join(', ')}).`,
        logDetail: failure.explanation,
        logStatus: 'error',
      });

      return {
        valid: false,
        parsedFragments: frags,
        fragmentErrors,
        mainRoot,
        mainFragmentId: mainFrag.id,
        mainFragmentLabel: mainFrag.label,
        rootReferenceCounts: rootCounts,
        finalTree: tree,
        mergeSequence,
        steps,
        failure,
        traversals: computeTraversals(tree),
        stats: computeTreeStats(tree, frags.length, mergedFragmentIds.length),
      };
    }
  }

  // All fragments merged!
  if (frags.length > 1) {
    pushStep({
      phase: 'merge-complete',
      title: 'All Fragments Merged',
      description: `All ${frags.length} fragments have been structurally connected into a single binary tree.`,
      treeSnapshot: tree,
      mainFragmentId: mainFrag.id,
      activeFragmentId: null,
      mergedFragmentIds,
      searchingNodeValue: null,
      highlightedNodeValue: null,
      newlyAttachedValues: [],
      errorNodeValue: null,
      errorFragmentIds: [],
      logMessage: 'All fragments merged.',
      logStatus: 'info',
    });
  }

  // Step: Validate BST properties
  pushStep({
    phase: 'validate-bst',
    title: 'Validating BST Properties',
    description:
      'Running validateBST(root, -∞, +∞) to verify strict Left < Root < Right ordering across all subtrees.',
    treeSnapshot: tree,
    mainFragmentId: mainFrag.id,
    activeFragmentId: null,
    mergedFragmentIds,
    searchingNodeValue: null,
    highlightedNodeValue: mainRoot,
    newlyAttachedValues: [],
    errorNodeValue: null,
    errorFragmentIds: [],
    logMessage: 'Validating BST properties.',
    logStatus: 'info',
  });

  const bstViolation = validateBSTWithDetails(tree, -Infinity, Infinity);
  const traversals = computeTraversals(tree);
  const stats = computeTreeStats(tree, frags.length, mergedFragmentIds.length);

  if (bstViolation) {
    // Highlight fragment that introduced the violating node if known
    const culpritFrag = frags.find(
      (f) => f.left === bstViolation.nodeValue || f.right === bstViolation.nodeValue
    );
    if (culpritFrag) {
      if (culpritFrag.left === bstViolation.nodeValue) {
        fragmentErrors[culpritFrag.id] = {
          ...fragmentErrors[culpritFrag.id],
          left: `Violates BST bounds.`,
        };
      }
      if (culpritFrag.right === bstViolation.nodeValue) {
        fragmentErrors[culpritFrag.id] = {
          ...fragmentErrors[culpritFrag.id],
          right: `Violates BST bounds.`,
        };
      }
    }

    const failure: FailureDetail = {
      code: 'INVALID_BST_ORDERING',
      title: 'BST Ordering Violation',
      explanation: bstViolation.reason,
      suggestion: `Adjust node ${bstViolation.nodeValue}${
        culpritFrag ? ` in ${culpritFrag.label}` : ''
      } or move it to the correct left/right position so every subtree obeys Left < Root < Right.`,
      fragmentIds: culpritFrag ? [culpritFrag.id] : [],
      nodeValues: [bstViolation.nodeValue],
    };

    pushStep({
      phase: 'error',
      title: 'BST Validation Failed',
      description: failure.explanation,
      treeSnapshot: tree,
      mainFragmentId: mainFrag.id,
      activeFragmentId: culpritFrag?.id ?? null,
      mergedFragmentIds,
      searchingNodeValue: null,
      highlightedNodeValue: null,
      newlyAttachedValues: [],
      errorNodeValue: bstViolation.nodeValue,
      errorFragmentIds: culpritFrag ? [culpritFrag.id] : [],
      logMessage: `BST validation failed at node ${bstViolation.nodeValue}.`,
      logDetail: failure.explanation,
      logStatus: 'error',
    });

    return {
      valid: false,
      parsedFragments: frags,
      fragmentErrors,
      mainRoot,
      mainFragmentId: mainFrag.id,
      mainFragmentLabel: mainFrag.label,
      rootReferenceCounts: rootCounts,
      finalTree: tree,
      mergeSequence,
      steps,
      failure,
      traversals,
      stats,
    };
  }

  // Success!
  pushStep({
    phase: 'success',
    title: 'BST Validation Successful',
    description: `All ${stats.totalNodes} nodes satisfy strict BST invariants. Inorder traversal: [${traversals.inorder.join(
      ', '
    )}].`,
    treeSnapshot: tree,
    mainFragmentId: mainFrag.id,
    activeFragmentId: null,
    mergedFragmentIds,
    searchingNodeValue: null,
    highlightedNodeValue: null,
    newlyAttachedValues: [],
    errorNodeValue: null,
    errorFragmentIds: [],
    logMessage: 'BST validation successful.',
    logDetail: `Inorder: [${traversals.inorder.join(', ')}]`,
    logStatus: 'success',
  });

  return {
    valid: true,
    parsedFragments: frags,
    fragmentErrors,
    mainRoot,
    mainFragmentId: mainFrag.id,
    mainFragmentLabel: mainFrag.label,
    rootReferenceCounts: rootCounts,
    finalTree: tree,
    mergeSequence,
    steps,
    failure: null,
    traversals,
    stats,
  };
}
