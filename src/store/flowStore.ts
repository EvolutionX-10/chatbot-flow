// src/store/flowStore.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { Node, Edge } from "@xyflow/react";

interface FlowState {
	nodes: Node[];
	edges: Edge[];
	setNodes: (nodes: Node[]) => void;
	setEdges: (edges: Edge[]) => void;
	updateNode: (id: string, data: any) => void;
	addNode: (node: Node) => void;
	reset: () => void;
	_hasHydrated: boolean;
	setHasHydrated: (state: boolean) => void;
}

const initialNodes: Node[] = [
	{
		id: "1",
		type: "textNode",
		position: { x: 250, y: 25 },
		data: { text: "", selected: false },
	},
];

const initialEdges: Edge[] = [];

export const useFlowStore = create<FlowState>()(
	persist(
		(set) => ({
			nodes: initialNodes,
			edges: initialEdges,
			_hasHydrated: false,
			setNodes: (nodes) => set({ nodes }),
			setEdges: (edges) => set({ edges }),
			updateNode: (id, data) =>
				set((state) => ({
					nodes: state.nodes.map((node) =>
						node.id === id ? { ...node, data: { ...node.data, ...data } } : node
					),
				})),
			addNode: (node) =>
				set((state) => ({
					nodes: [...state.nodes, node],
				})),
			reset: () => set({ nodes: initialNodes, edges: initialEdges }),
			setHasHydrated: (state) => set({ _hasHydrated: state }),
		}),
		{
			name: "chatbot-flow-storage",
			storage: createJSONStorage(() => localStorage),
			onRehydrateStorage: () => (state) => {
				state?.setHasHydrated(true);
			},
		}
	)
);
