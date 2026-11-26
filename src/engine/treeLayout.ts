import { PositionedEdge, PositionedNode, TreeNode } from '../types/treecraft';

export interface TreeLayoutResult {
  nodes: PositionedNode[];
  edges: PositionedEdge[];
  width: number;
  height: number;
  nodeMap: Map<number, PositionedNode>;
}

const X_SPACING = 88;
const Y_SPACING = 96;
const PADDING_X = 64;
const PADDING_Y = 56;

/**
 * Computes clean, collision-free SVG coordinates for any binary tree
 * using inorder horizontal indexing + depth-based vertical spacing,
 * while preserving exact left/right child side offsets for single-child parents.
 */
export function computeTreeLayout(root: TreeNode | null): TreeLayoutResult {
  if (!root) {
    return { nodes: [], edges: [], width: 400, height: 300, nodeMap: new Map() };
  }

  // Assign each node a unique inorder-like slot while ensuring a left child
  // always sits strictly left of its parent and a right child sits strictly right.
  let slotIndex = 0;
  const rawPositions = new Map<
    TreeNode,
    { slot: number; depth: number; parent: number | null }
  >();

  let maxDepth = 0;

  function traverse(node: TreeNode, depth: number, parentVal: number | null) {
    maxDepth = Math.max(maxDepth, depth);
    if (node.left) {
      traverse(node.left, depth + 1, node.data);
    } else if (node.right) {
      // Reserve an empty half-slot on the left so a right-only child clearly slants right
      slotIndex += 0.55;
    }

    const mySlot = slotIndex;
    slotIndex += 1;
    rawPositions.set(node, { slot: mySlot, depth, parent: parentVal });

    if (node.right) {
      traverse(node.right, depth + 1, node.data);
    } else if (node.left) {
      // Reserve an empty half-slot on the right so a left-only child clearly slants left
      slotIndex += 0.55;
    }
  }

  traverse(root, 0, null);

  let minSlot = Infinity;
  let maxSlot = -Infinity;
  rawPositions.forEach((pos) => {
    minSlot = Math.min(minSlot, pos.slot);
    maxSlot = Math.max(maxSlot, pos.slot);
  });

  const spanSlots = Math.max(1, maxSlot - minSlot);
  const width = Math.max(320, spanSlots * X_SPACING + PADDING_X * 2);
  const height = Math.max(240, maxDepth * Y_SPACING + PADDING_Y * 2);

  const nodes: PositionedNode[] = [];
  const edges: PositionedEdge[] = [];
  const nodeMap = new Map<number, PositionedNode>();

  function collect(node: TreeNode, isRoot: boolean) {
    const pos = rawPositions.get(node)!;
    const x = PADDING_X + (pos.slot - minSlot) * X_SPACING;
    const y = PADDING_Y + pos.depth * Y_SPACING;

    const positioned: PositionedNode = {
      data: node.data,
      x,
      y,
      depth: pos.depth,
      parent: pos.parent,
      left: node.left ? node.left.data : null,
      right: node.right ? node.right.data : null,
      isLeaf: node.left === null && node.right === null,
      isRoot,
      sourceFragment: node.sourceFragment,
    };

    nodes.push(positioned);
    nodeMap.set(node.data, positioned);

    if (node.left) {
      collect(node.left, false);
      const childPos = nodeMap.get(node.left.data)!;
      edges.push({
        id: `${node.data}-L-${node.left.data}`,
        from: node.data,
        to: node.left.data,
        x1: x,
        y1: y,
        x2: childPos.x,
        y2: childPos.y,
        side: 'left',
      });
    }

    if (node.right) {
      collect(node.right, false);
      const childPos = nodeMap.get(node.right.data)!;
      edges.push({
        id: `${node.data}-R-${node.right.data}`,
        from: node.data,
        to: node.right.data,
        x1: x,
        y1: y,
        x2: childPos.x,
        y2: childPos.y,
        side: 'right',
      });
    }
  }

  collect(root, true);

  return { nodes, edges, width, height, nodeMap };
}
