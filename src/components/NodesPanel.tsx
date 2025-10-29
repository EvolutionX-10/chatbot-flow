// src/components/NodesPanel.tsx
import { panelItems } from "@/lib/nodeTypes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// NodesPanel component displays a sidebar with draggable node types
// Users can drag items from this panel onto the flow canvas to add new nodes
const NodesPanel = () => {
	// Handle the start of a drag operation
	// Sets the node type in the drag data so the canvas knows what type of node to create
	const onDragStart = (event: React.DragEvent, nodeType: string) => {
		event.dataTransfer.setData("application/reactflow", nodeType);
		event.dataTransfer.effectAllowed = "move";
	};

	return (
		<Card className="min-w-64 h-full animate-in slide-in-from-left duration-300">
			<CardHeader>
				<CardTitle>Nodes Panel</CardTitle>
			</CardHeader>
			<CardContent className="space-y-2">
				{/* Render each panel item as a draggable element */}
				{panelItems.map((item) => (
					<div
						key={item.type}
						draggable // Make the element draggable
						onDragStart={(event) => onDragStart(event, item.type)}
						className="p-3 border rounded-lg cursor-move hover:bg-gray-50 dark:hover:bg-gray-800"
					>
						<div className="font-medium">{item.label}</div>
						{item.icon && <div className="text-sm text-gray-500">{item.icon}</div>}
					</div>
				))}
			</CardContent>
		</Card>
	);
};

export default NodesPanel;
