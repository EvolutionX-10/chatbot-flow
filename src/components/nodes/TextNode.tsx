// src/components/nodes/TextNode.tsx
import { memo } from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { MessageSquareText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Data interface for TextNode
// This defines what data the TextNode component expects
export interface TextNodeData {
	text?: string; // The text content of the message
	selected?: boolean; // Whether the node is currently selected
}

// TextNode component represents a text message in the chatbot flow
// It displays the text content and has connection handles
// Text editing is done via the settings panel that opens when the node is clicked
const TextNode = ({ data }: NodeProps) => {
	const nodeData = data as TextNodeData;
	const { text = "", selected = false } = nodeData;

	return (
		<Card className={"w-64 py-0 overflow-hidden" + (selected ? " outline-blue-500 outline-2" : "")}>
			<Handle type="target" position={Position.Top} className="w-3 h-3 bg-blue-500" />
			<CardHeader className="bg-cyan-200 pt-2">
				<CardTitle className="text-sm">
					<MessageSquareText className="inline-block mr-1 scale-75" />
					Send Message
				</CardTitle>
			</CardHeader>
			<CardContent className="-translate-y-4 mt-1">
				<div
					className={
						"max-h-20 p-2 border rounded bg-gray-50 dark:bg-gray-800 text-sm " +
						(text ? "text-gray-900 dark:text-gray-100" : "text-gray-400 dark:text-gray-600")
					}
				>
					{text || "Click to edit message..."}
				</div>
			</CardContent>
			<Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-blue-500" />
		</Card>
	);
};

// Memoize the component to prevent unnecessary re-renders
export default memo(TextNode);
