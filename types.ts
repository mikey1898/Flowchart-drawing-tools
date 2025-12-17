import { Edge, Node } from 'reactflow';

export interface AIResponse {
  nodes: {
    id: string;
    label: string;
    type: 'input' | 'default' | 'output' | 'decision'; // ReactFlow standard types + custom
    description?: string;
  }[];
  edges: {
    id: string;
    source: string;
    target: string;
    label?: string;
  }[];
}

export enum FlowchartNodeType {
  INPUT = 'input',
  DEFAULT = 'default',
  OUTPUT = 'output',
  DECISION = 'decision', // We will map this to a custom node or style
}

export type FlowNode = Node;
export type FlowEdge = Edge;

export interface LayoutOptions {
  direction: 'TB' | 'LR';
}