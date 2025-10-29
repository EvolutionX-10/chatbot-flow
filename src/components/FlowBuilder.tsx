// src/components/FlowBuilder.tsx
"use client";

import { useCallback, useRef, useState, useEffect } from "react";
import {
	ReactFlow,
	Node,
	Edge,
	addEdge,
	Connection,
	useNodesState,
	useEdgesState,
	Controls,
	MiniMap,
	ReactFlowProvider,
	OnConnect,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { nodeTypes } from "@/lib/nodeTypes";
import NodesPanel from "./NodesPanel";
import SettingsPanel from "./SettingsPanel";
import { TextNodeData } from "./nodes/TextNode";
import { useFlowStore } from "@/store/flowStore";

// Main flow builder content component
// This component manages the state of nodes and edges, handles connections and drag-and-drop
const FlowBuilderContent = () => {
	const reactFlowWrapper = useRef<HTMLDivElement>(null);
	const {
		nodes: storedNodes,
		edges: storedEdges,
		setNodes: setStoredNodes,
		setEdges: setStoredEdges,
		_hasHydrated,
	} = useFlowStore();
	const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
	const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
	const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
	const [selectedNode, setSelectedNode] = useState<Node | null>(null);
	const initializedRef = useRef(false);

	// Wait for Zustand to hydrate from localStorage, then load into React Flow
	useEffect(() => {
		if (_hasHydrated && !initializedRef.current) {
			setNodes(storedNodes);
			setEdges(storedEdges);
			initializedRef.current = true;
		}
	}, [_hasHydrated, storedNodes, storedEdges, setNodes, setEdges]);

	// Sync local state changes back to Zustand store (only after initialization)
	useEffect(() => {
		if (initializedRef.current) {
			setStoredNodes(nodes);
		}
	}, [nodes, setStoredNodes]);

	useEffect(() => {
		if (initializedRef.current) {
			setStoredEdges(edges);
		}
	}, [edges, setStoredEdges]);

	// Handle node data changes (e.g., when text is edited in settings panel)
	const onNodeDataChange = useCallback(
		(id: string, newData: Partial<TextNodeData>) => {
			setNodes((nds) =>
				nds.map((node) => {
					if (node.id === id) {
						const updatedNode = {
							...node,
							data: { ...node.data, ...newData },
						};
						// Update selectedNode if it's the same node
						if (selectedNode && selectedNode.id === id) {
							setSelectedNode(updatedNode);
						}
						return updatedNode;
					}
					return node;
				})
			);
		},
		[setNodes, selectedNode]
	);

	// Handle node selection
	const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
		setSelectedNode(node);
		setNodes((nds) =>
			nds.map((n) => ({
				...n,
				data: {
					...n.data,
					selected: n.id === node.id,
				},
			}))
		);
	}, []);

	// Handle closing the settings panel
	const onCloseSettings = useCallback(() => {
		setSelectedNode(null);
		setNodes((nds) =>
			nds.map((n) => ({
				...n,
				data: {
					...n.data,
					selected: false,
				},
			}))
		);
	}, []);

	// Handle saving from settings panel
	const onSaveSettings = useCallback(
		(nodeId: string, text: string) => {
			onNodeDataChange(nodeId, { text });
		},
		[onNodeDataChange]
	);

	// Add the onChange callback to all nodes' data so they can update themselves
	const nodesWithOnChange = nodes;

	// Handle connecting edges between nodes
	const onConnect: OnConnect = useCallback(
		(params: Connection) => {
			// Business rule: Source handles can only have one outgoing edge
			const sourceEdges = edges.filter((edge) => edge.source === params.source);
			if (sourceEdges.length > 0) {
				// Source already has an edge, prevent creating another
				return;
			}
			setEdges((eds) => addEdge(params, eds));
		},
		[edges, setEdges]
	);

	// Handle drag over for drop functionality
	const onDragOver = useCallback((event: React.DragEvent) => {
		event.preventDefault();
		event.dataTransfer.dropEffect = "move";
	}, []);

	// Handle dropping nodes from the panel onto the canvas
	const onDrop = useCallback(
		(event: React.DragEvent) => {
			event.preventDefault();

			const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
			const type = event.dataTransfer.getData("application/reactflow");

			// Check if the dropped element is a valid node type
			if (typeof type === "undefined" || !type) {
				return;
			}

			// Calculate the position where the node should be placed
			const position = reactFlowInstance?.screenToFlowPosition({
				x: event.clientX - (reactFlowBounds?.left || 0),
				y: event.clientY - (reactFlowBounds?.top || 0),
			});

			// Create a new node
			const newNode: Node = {
				id: `${nodes.length + 1}`,
				type,
				position,
				data: { text: "", selected: false }, // Initialize with empty text for TextNode
			};

			setNodes((nds) => nds.concat(newNode));
		},
		[reactFlowInstance, nodes.length, setNodes]
	);

	return (
		<div className="flex h-screen">
			{/* Nodes Panel - sidebar with draggable node types */}
			<div className="w-64 border-r">
				<NodesPanel />
			</div>

			{/* React Flow Canvas - main area where the flow is built */}
			<div className="flex-1" ref={reactFlowWrapper}>
				<ReactFlow
					nodes={nodesWithOnChange}
					edges={edges}
					onNodesChange={onNodesChange}
					onEdgesChange={onEdgesChange}
					onConnect={onConnect}
					onNodeClick={onNodeClick}
					onDrop={onDrop}
					onDragOver={onDragOver}
					onInit={setReactFlowInstance}
					nodeTypes={nodeTypes}
					fitView // Automatically fit the view to show all nodes
				>
					<Controls /> {/* Zoom and fit controls */}
					<MiniMap /> {/* Mini map for navigation */}
				</ReactFlow>
			</div>

			{/* Settings Panel - slides in from the right when a node is selected */}
			<SettingsPanel
				selectedNode={selectedNode}
				onSave={onSaveSettings}
				onClose={onCloseSettings}
				nodes={nodes}
				edges={edges}
			/>
		</div>
	);
};

// Wrapper component that provides React Flow context
const FlowBuilder = () => {
	return (
		<ReactFlowProvider>
			<FlowBuilderContent />
		</ReactFlowProvider>
	);
};

export default FlowBuilder;
