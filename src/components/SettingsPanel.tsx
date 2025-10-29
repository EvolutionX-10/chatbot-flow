// src/components/SettingsPanel.tsx
import { useState, useEffect, useRef } from "react";
import { Node, Edge } from "@xyflow/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { TextNodeData } from "./nodes/TextNode";
import { toast } from "sonner";

interface SettingsPanelProps {
	selectedNode: Node | null;
	onSave: (nodeId: string, text: string) => void;
	onClose: () => void;
	nodes: Node[];
	edges: Edge[];
}

// SettingsPanel component - slides in from the right when a node is selected
// Allows editing the node's text content
const SettingsPanel = ({ selectedNode, onSave, onClose, nodes, edges }: SettingsPanelProps) => {
	const [text, setText] = useState("");
	const closeRef = useRef<HTMLButtonElement>(null);

	// Update local text state when selected node changes
	useEffect(() => {
		if (selectedNode) {
			const nodeData = selectedNode.data as TextNodeData;
			setText(nodeData.text || "");
		}
	}, [selectedNode]);

	// Validation: Check if more than one node has empty target handles
	const validateFlow = (): string | null => {
		// Only validate if there's more than one node
		if (nodes.length <= 1) {
			return null;
		}

		// Find nodes with empty target handles (no incoming edges)
		const nodesWithEmptyTargets = nodes.filter((node) => {
			const hasIncomingEdge = edges.some((edge) => edge.target === node.id);
			return !hasIncomingEdge;
		});

		// If more than one node has empty target handles, show error
		if (nodesWithEmptyTargets.length > 1) {
			return "Cannot save! More than one node has no incoming connections.";
		}

		return null;
	};

	// Handle saving the text
	const handleSave = () => {
		if (selectedNode) {
			// Validate the flow first
			const validationError = validateFlow();
			if (validationError) {
				toast.error(validationError);
				return;
			}

			toast.promise(
				new Promise<void>((resolve, reject) => {
					const randomDelay = Math.random() * 1000 + 500; // Simulate network delay
					setTimeout(() => {
						if (text.length > 0) {
							onSave(selectedNode.id, text);
							onClose();
							resolve();
						} else {
							reject("Text cannot be empty.");
						}
					}, randomDelay);
				}),
				{
					loading: "Saving...",
					success: "Changes saved!",
					error: (msg) => msg || "Error saving changes.",
				}
			);
		}
	};

	// Don't render if no node is selected
	if (!selectedNode) return null;

	return (
		<div className="fixed top-0 right-0 h-full w-80 bg-white dark:bg-gray-900 border-l shadow-lg z-50 transform transition-transform duration-300 ease-in-out">
			<Card className="h-full rounded-none border-0">
				<CardHeader className="flex flex-row items-center justify-between">
					<CardTitle className="text-lg">Node Settings</CardTitle>
					<Button variant="ghost" size="sm" onClick={onClose} ref={closeRef}>
						<X className="h-4 w-4" />
					</Button>
				</CardHeader>
				<CardContent className="space-y-4">
					<div>
						<label className="text-sm font-medium mb-2 block">Message</label>
						<Textarea
							value={text}
							onChange={(e) => setText(e.target.value)}
							placeholder="Enter your message..."
							className="min-h-32 resize-none"
						/>
					</div>
					<Button onClick={handleSave} className="w-full">
						Save Changes
					</Button>
				</CardContent>
			</Card>
		</div>
	);
};

export default SettingsPanel;
