// src/lib/nodeTypes.ts
import { NodeTypes } from "@xyflow/react";
import TextNode from "../components/nodes/TextNode";

// Define the node types for React Flow
// This object maps node type strings to their React components
// To add a new node type:
// 1. Create a new component in src/components/nodes/
// 2. Import it here
// 3. Add it to the nodeTypes object
export const nodeTypes: NodeTypes = {
	textNode: TextNode,
};

// Panel items for the nodes panel
// These represent the draggable items in the sidebar
// Each item corresponds to a node type that can be added to the flow
export interface PanelItem {
	type: string; // Must match a key in nodeTypes
	label: string; // Display name in the panel
	icon?: string; // Optional icon (not implemented yet)
}

export const panelItems: PanelItem[] = [
	{
		type: "textNode",
		label: "Text Node",
	},
];

// To add new node types in the future:
// 1. Create a new component in src/components/nodes/
// 2. Add it to nodeTypes above
// 3. Add a corresponding entry to panelItems above
// 4. Ensure the component follows the same pattern as TextNode (handles, data structure)
