/**
 * 工作流解析器
 */
import type { WorkflowDefinition, WorkflowNode, WorkflowEdge } from '../types/index.js';

export interface ParsedWorkflow {
  nodes: Map<string, WorkflowNode>;
  edges: WorkflowEdge[];
  adjacencyList: Map<string, string[]>; // 节点 -> 依赖节点
  reverseAdjacencyList: Map<string, string[]>; // 节点 -> 下游节点
  executionOrder: string[][]; // 按层级分组执行
}

/**
 * 解析工作流为可执行的任务图
 */
export function parseWorkflow(workflow: WorkflowDefinition): ParsedWorkflow {
  const nodes = new Map<string, WorkflowNode>();
  const edges = workflow.edges || [];
  const adjacencyList = new Map<string, string[]>();
  const reverseAdjacencyList = new Map<string, string[]>();

  // 构建节点映射
  for (const node of workflow.nodes) {
    nodes.set(node.id, node);
    adjacencyList.set(node.id, []);
    reverseAdjacencyList.set(node.id, []);
  }

  // 构建依赖关系
  for (const edge of edges) {
    adjacencyList.get(edge.target)?.push(edge.source);
    reverseAdjacencyList.get(edge.source)?.push(edge.target);
  }

  // 计算执行顺序（拓扑排序 + 分层）
  const executionOrder = topologicalSort(nodes, adjacencyList, reverseAdjacencyList);

  return {
    nodes,
    edges,
    adjacencyList,
    reverseAdjacencyList,
    executionOrder,
  };
}

/**
 * 拓扑排序 - 返回分层执行顺序
 */
function topologicalSort(
  nodes: Map<string, WorkflowNode>,
  adjacencyList: Map<string, string[]>,
  reverseAdjacencyList: Map<string, string[]>
): string[][] {
  const inDegree = new Map<string, number>();
  const result: string[][] = [];

  // 初始化入度
  for (const [nodeId] of nodes) {
    inDegree.set(nodeId, adjacencyList.get(nodeId)?.length || 0);
  }

  while (inDegree.size > 0) {
    // 找出入度为 0 的节点（没有依赖，可以执行）
    const level: string[] = [];
    for (const [nodeId, degree] of inDegree) {
      if (degree === 0) {
        level.push(nodeId);
      }
    }

    if (level.length === 0) {
      // 存在循环依赖
      throw new Error('Circular dependency detected in workflow');
    }

    result.push(level);

    // 移除这一层的节点，更新入度
    for (const nodeId of level) {
      inDegree.delete(nodeId);

      // 更新下游节点的入度
      const downstream = reverseAdjacencyList.get(nodeId) || [];
      for (const downstreamId of downstream) {
        const currentDegree = inDegree.get(downstreamId) || 0;
        inDegree.set(downstreamId, currentDegree - 1);
      }
    }
  }

  return result;
}

/**
 * 获取节点的依赖节点
 */
export function getNodeDependencies(
  parsed: ParsedWorkflow,
  nodeId: string
): WorkflowNode[] {
  const deps = parsed.adjacencyList.get(nodeId) || [];
  return deps.map(id => parsed.nodes.get(id)!).filter(Boolean);
}

/**
 * 检查节点是否可以执行（所有依赖是否完成）
 */
export function canExecuteNode(
  parsed: ParsedWorkflow,
  nodeId: string,
  completedNodes: Set<string>
): boolean {
  const deps = parsed.adjacencyList.get(nodeId) || [];
  return deps.every(depId => completedNodes.has(depId));
}

/**
 * 获取节点的输出数据
 */
export function getNodeOutput(
  parsed: ParsedWorkflow,
  nodeId: string,
  results: Map<string, any>
): any {
  const node = parsed.nodes.get(nodeId);
  if (!node) return undefined;

  // 简单实现：返回节点的执行结果
  return results.get(nodeId);
}
