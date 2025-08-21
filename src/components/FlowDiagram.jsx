import React, { useCallback, useState, useRef, useEffect } from "react";
import ReactFlow, {
  addEdge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
} from "reactflow";
import { useHotkeys } from "react-hotkeys-hook";
import { v4 as uuidv4 } from "uuid";
import {
  PlusIcon,
  TrashIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  DocumentArrowDownIcon,
  DocumentArrowUpIcon,
  PlayIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import "reactflow/dist/style.css";
import { nodeTypes } from "./CustomNodes";
import { useMemo } from "react";

const initialNodes = [
  {
    id: "start-1",
    position: { x: 250, y: 50 },
    data: {
      label: "Welcome",
      content: "Start of conversation flow",
      onUpdate: null,
    },
    type: "start",
  },
];

const initialEdges = [];

// Node creation templates
const nodeTemplates = [
  { type: "message", label: "Message", icon: "💬" },
  { type: "question", label: "Question", icon: "❓" },
  { type: "condition", label: "Condition", icon: "⚠️" },
  { type: "action", label: "Action", icon: "✅" },
  { type: "end", label: "End", icon: "🛑" },
];

function FlowCanvasInner({ onFlowChange, aiCommands, onAiResponse }) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [history, setHistory] = useState([
    { nodes: initialNodes, edges: initialEdges },
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [selectedNodes, setSelectedNodes] = useState([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [versions, setVersions] = useState([]);
  const [showNodeMenu, setShowNodeMenu] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });

  const reactFlowWrapper = useRef(null);
  const { project, getViewport } = useReactFlow();

  // Save current state to history
  const saveToHistory = useCallback(
    (newNodes, newEdges) => {
      const newState = { nodes: newNodes, edges: newEdges };
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(newState);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    },
    [history, historyIndex]
  );

  // Update node data
  const updateNodeData = useCallback(
    (nodeId, newData) => {
      setNodes((nds) => {
        const updatedNodes = nds.map((node) =>
          node.id === nodeId ? { ...node, data: newData } : node
        );
        saveToHistory(updatedNodes, edges);
        return updatedNodes;
      });
    },
    [edges, saveToHistory, setNodes]
  );

  // Add onUpdate function to all nodes (only run once on mount)
  useEffect(() => {
    setNodes((nds) =>
      nds.map((node) => ({
        ...node,
        data: { ...node.data, onUpdate: updateNodeData },
      }))
    );
  }, []);

  // Handle connections
  const onConnect = useCallback(
    (params) => {
      const newEdges = addEdge(
        {
          ...params,
          animated: true,
          style: { stroke: "#3b82f6", strokeWidth: 2 },
          markerEnd: { type: "arrowclosed", color: "#3b82f6" },
        },
        edges
      );
      setEdges(newEdges);
      saveToHistory(nodes, newEdges);
    },
    [setEdges, edges, nodes, saveToHistory]
  );

  // Add new node
  const addNode = useCallback(
    (type, position) => {
      const newNode = {
        id: `${type}-${uuidv4()}`,
        position: position || {
          x: Math.random() * 400 + 100,
          y: Math.random() * 400 + 100,
        },
        data: {
          label: `New ${type}`,
          content: "",
          onUpdate: updateNodeData,
        },
        type,
      };
      const newNodes = [...nodes, newNode];
      setNodes(newNodes);
      saveToHistory(newNodes, edges);
      setShowNodeMenu(false);
    },
    [nodes, edges, setNodes, saveToHistory, updateNodeData]
  );

  // Delete selected nodes
  const deleteSelectedNodes = useCallback(() => {
    if (selectedNodes.length === 0) return;

    const nodeIdsToDelete = selectedNodes.map((node) => node.id);
    const newNodes = nodes.filter((node) => !nodeIdsToDelete.includes(node.id));
    const newEdges = edges.filter(
      (edge) =>
        !nodeIdsToDelete.includes(edge.source) &&
        !nodeIdsToDelete.includes(edge.target)
    );

    setNodes(newNodes);
    setEdges(newEdges);
    setSelectedNodes([]);
    saveToHistory(newNodes, newEdges);
  }, [selectedNodes, nodes, edges, setNodes, setEdges, saveToHistory]);

  // Undo/Redo functionality
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      const state = history[newIndex];
      setNodes(state.nodes);
      setEdges(state.edges);
      setHistoryIndex(newIndex);
    }
  }, [history, historyIndex, setNodes, setEdges]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      const state = history[newIndex];
      setNodes(state.nodes);
      setEdges(state.edges);
      setHistoryIndex(newIndex);
    }
  }, [history, historyIndex, setNodes, setEdges]);

  // Keyboard shortcuts
  useHotkeys("ctrl+z, cmd+z", undo);
  useHotkeys("ctrl+y, cmd+y, ctrl+shift+z, cmd+shift+z", redo);
  useHotkeys("delete, backspace", deleteSelectedNodes);
  useHotkeys("ctrl+s, cmd+s", (e) => {
    e.preventDefault();
    saveFlow();
  });

  // Save/Load functionality
  const saveFlow = useCallback(() => {
    const flowData = {
      nodes,
      edges,
      viewport: getViewport(),
      timestamp: new Date().toISOString(),
      version: versions.length + 1,
    };

    localStorage.setItem("ai-flow-builder", JSON.stringify(flowData));

    // Add to version history
    const newVersion = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      summary: `Version ${versions.length + 1} - ${nodes.length} nodes, ${
        edges.length
      } connections`,
      data: flowData,
    };

    const updatedVersions = [...versions, newVersion];
    setVersions(updatedVersions);
    localStorage.setItem("ai-flow-versions", JSON.stringify(updatedVersions));

    if (onAiResponse) {
      onAiResponse("Flow saved successfully! 💾");
    }
  }, [nodes, edges, getViewport, versions, onAiResponse]);

  const loadFlow = useCallback(() => {
    try {
      const savedFlow = localStorage.getItem("ai-flow-builder");
      if (savedFlow) {
        const flowData = JSON.parse(savedFlow);
        setNodes(flowData.nodes || []);
        setEdges(flowData.edges || []);

        if (onAiResponse) {
          onAiResponse("Flow loaded successfully! 📂");
        }
      }
    } catch (error) {
      console.error("Error loading flow:", error);
      if (onAiResponse) {
        onAiResponse("Error loading flow. Please try again.");
      }
    }
  }, [setNodes, setEdges, onAiResponse]);

  useEffect(() => {
    try {
      const savedVersions = localStorage.getItem("ai-flow-versions");
      if (savedVersions) {
        setVersions(JSON.parse(savedVersions));
      }
    } catch (error) {
      console.error("Error loading versions:", error);
    }
  }, []);

  const animateFlow = useCallback(() => {
    setIsAnimating(true);

    const startNode = nodes.find((node) => node.type === "start");
    if (!startNode) {
      setIsAnimating(false);
      return;
    }
    let currentNodeId = startNode.id;
    const animatedNodes = new Set();

    const animateNext = () => {
      setNodes((nds) =>
        nds.map((node) => ({
          ...node,
          style:
            node.id === currentNodeId
              ? {
                  ...node.style,
                  boxShadow: "0 0 20px #3b82f6",
                  transform: "scale(1.05)",
                }
              : { ...node.style, boxShadow: "none", transform: "scale(1)" },
        }))
      );

      animatedNodes.add(currentNodeId);

      const nextEdge = edges.find((edge) => edge.source === currentNodeId);
      if (nextEdge && !animatedNodes.has(nextEdge.target)) {
        currentNodeId = nextEdge.target;
        setTimeout(animateNext, 1000);
      } else {
        setTimeout(() => {
          setNodes((nds) =>
            nds.map((node) => ({
              ...node,
              style: {
                ...node.style,
                boxShadow: "none",
                transform: "scale(1)",
              },
            }))
          );
          setIsAnimating(false);
        }, 1000);
      }
    };

    animateNext();
  }, [nodes, edges, setNodes]);

  // Manage AI commands
  const processedCommands = useRef(new Set());

  useEffect(() => {
    if (!aiCommands || aiCommands.length === 0) return;

    const latestCommand = aiCommands[aiCommands.length - 1];
    const commandKey = `${latestCommand}-${aiCommands.length}`;

    if (processedCommands.current.has(commandKey)) return;
    processedCommands.current.add(commandKey);

    const command = latestCommand.toLowerCase();

    try {
      if (command.includes("add") && command.includes("node")) {
        // Extract node type
        let nodeType = "message";
        if (command.includes("start")) nodeType = "start";
        else if (command.includes("end")) nodeType = "end";
        else if (command.includes("question")) nodeType = "question";
        else if (command.includes("condition")) nodeType = "condition";
        else if (command.includes("action")) nodeType = "action";

        addNode(nodeType);
        onAiResponse && onAiResponse(`Added ${nodeType} node! 🎯`);
      } else if (command.includes("delete") || command.includes("remove")) {
        if (selectedNodes.length > 0) {
          deleteSelectedNodes();
          onAiResponse &&
            onAiResponse(`Deleted ${selectedNodes.length} node(s)! 🗑️`);
        } else {
          onAiResponse && onAiResponse("Please select nodes to delete first.");
        }
      } else if (command.includes("save")) {
        saveFlow();
      } else if (command.includes("load")) {
        loadFlow();
      } else if (command.includes("animate") || command.includes("play")) {
        animateFlow();
        onAiResponse && onAiResponse("Playing flow animation! ▶️");
      } else if (command.includes("undo")) {
        undo();
        onAiResponse && onAiResponse("Undone last action! ↶");
      } else if (command.includes("redo")) {
        redo();
        onAiResponse && onAiResponse("Redone action! ↷");
      } else if (command.includes("summary") || command.includes("summarize")) {
        const summary = `Flow Summary:
• ${nodes.length} nodes (${
          nodes.filter((n) => n.type === "start").length
        } start, ${nodes.filter((n) => n.type === "end").length} end)
• ${edges.length} connections
• Node types: ${[...new Set(nodes.map((n) => n.type))].join(", ")}`;
        onAiResponse && onAiResponse(summary);
      } else {
        onAiResponse &&
          onAiResponse(
            "I can help you with: add nodes, delete nodes, save/load flow, animate flow, undo/redo, or summarize flow. Try commands like 'add a welcome node' or 'save the flow'."
          );
      }
    } catch (error) {
      console.error("Error processing AI command:", error);
      onAiResponse &&
        onAiResponse(
          "Sorry, I had trouble processing that command. Please try again."
        );
    }
  }, [aiCommands]);

  // Handle canvas right-click
  const onPaneContextMenu = useCallback((event) => {
    event.preventDefault();
    const bounds = reactFlowWrapper.current.getBoundingClientRect();
    setMenuPosition({
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    });
    setShowNodeMenu(true);
  }, []);

  // Handle node selection
  const onSelectionChange = useCallback((elements) => {
    setSelectedNodes(elements.nodes || []);
  }, []);

  return (
    <div
      className="flex-1 bg-gradient-to-br from-gray-50 to-gray-100 relative"
      ref={reactFlowWrapper}
    >
      <div className="absolute top-2 left-2 z-10 flex flex-col sm:flex-row gap-2">
        <div className="bg-white rounded-lg shadow-lg border p-1 sm:p-2 flex gap-1 overflow-x-auto">
          {nodeTemplates.map((template) => (
            <button
              key={template.type}
              onClick={() => addNode(template.type)}
              className="flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-2 text-gray-900 text-xs sm:text-sm bg-gray-50 hover:bg-blue-50 hover:text-blue-600 rounded-md transition-colors whitespace-nowrap"
              title={`Add ${template.label}`}
            >
              <span className="text-sm">{template.icon}</span>
              <span className="hidden md:inline">{template.label}</span>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow-lg border p-1 sm:p-2 flex gap-1">
          <button
            onClick={undo}
            disabled={historyIndex <= 0}
            className="p-1 sm:p-2 text-gray-600 hover:text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Undo (Ctrl+Z)"
          >
            <ArrowUturnLeftIcon className="w-3 h-3 sm:w-4 sm:h-4" />
          </button>
          <button
            onClick={redo}
            disabled={historyIndex >= history.length - 1}
            className="p-1 sm:p-2 text-gray-600 hover:text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Redo (Ctrl+Y)"
          >
            <ArrowUturnRightIcon className="w-3 h-3 sm:w-4 sm:h-4" />
          </button>
          <button
            onClick={saveFlow}
            className="p-1 sm:p-2 text-gray-600 hover:text-green-600"
            title="Save Flow (Ctrl+S)"
          >
            <DocumentArrowDownIcon className="w-3 h-3 sm:w-4 sm:h-4" />
          </button>
          <button
            onClick={loadFlow}
            className="p-1 sm:p-2 text-gray-600 hover:text-blue-600"
            title="Load Flow"
          >
            <DocumentArrowUpIcon className="w-3 h-3 sm:w-4 sm:h-4" />
          </button>
          <button
            onClick={animateFlow}
            disabled={isAnimating}
            className="p-1 sm:p-2 text-gray-600 hover:text-purple-600 disabled:opacity-50"
            title="Animate Flow"
          >
            <PlayIcon className="w-3 h-3 sm:w-4 sm:h-4" />
          </button>
          {selectedNodes.length > 0 && (
            <button
              onClick={deleteSelectedNodes}
              className="p-1 sm:p-2 text-red-600 hover:text-red-700"
              title="Delete Selected (Del)"
            >
              <TrashIcon className="w-3 h-3 sm:w-4 sm:h-4" />
            </button>
          )}
        </div>
      </div>

      {versions.length > 0 && (
        <div className="absolute top-2 right-2 z-10 w-48 sm:w-64 hidden sm:block">
          <div className="bg-white rounded-lg shadow-lg border p-2 sm:p-3">
            <div className="flex items-center gap-2 mb-2">
              <ClockIcon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
              <span className="text-xs sm:text-sm font-semibold text-gray-800">
                Versions
              </span>
            </div>
            <div className="max-h-24 sm:max-h-32 overflow-y-auto space-y-1">
              {versions
                .slice(-2)
                .reverse()
                .map((version) => (
                  <div
                    key={version.id}
                    className="text-xs p-1 sm:p-2 bg-gray-50 rounded cursor-pointer hover:bg-blue-50 text-gray-600"
                    onClick={() => {
                      setNodes(version.data.nodes);
                      setEdges(version.data.edges);
                      onAiResponse &&
                        onAiResponse(`Restored to ${version.summary}`);
                    }}
                  >
                    <div className="font-medium truncate">
                      {version.summary}
                    </div>
                    <div className="text-gray-500 text-xs">
                      {new Date(version.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {showNodeMenu && (
        <div
          className="absolute z-20 bg-white rounded-lg shadow-lg border py-2 min-w-[150px]"
          style={{ left: menuPosition.x, top: menuPosition.y }}
        >
          {nodeTemplates.map((template) => (
            <button
              key={template.type}
              onClick={() =>
                addNode(
                  template.type,
                  project({ x: menuPosition.x, y: menuPosition.y })
                )
              }
              className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center gap-2"
            >
              <span>{template.icon}</span>
              <span>Add {template.label}</span>
            </button>
          ))}
        </div>
      )}

      {showNodeMenu && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setShowNodeMenu(false)}
        />
      )}

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onSelectionChange={onSelectionChange}
        onPaneContextMenu={onPaneContextMenu}
        nodeTypes={nodeTypes}
        fitView
        className="bg-transparent"
        defaultEdgeOptions={{
          animated: true,
          style: { stroke: "#3b82f6", strokeWidth: 2 },
          markerEnd: { type: "arrowclosed", color: "#3b82f6" },
        }}
      >
        <Background gap={20} size={1} color="#e5e7eb" variant="dots" />
        <Controls
          className="bg-white border shadow-lg rounded-lg"
          showInteractive={false}
        />
        <MiniMap
          className="bg-white border shadow-lg rounded-lg"
          nodeColor={(node) => {
            switch (node.type) {
              case "start":
                return "#10b981";
              case "end":
                return "#ef4444";
              case "message":
                return "#3b82f6";
              case "question":
                return "#f59e0b";
              case "condition":
                return "#f97316";
              case "action":
                return "#8b5cf6";
              default:
                return "#6b7280";
            }
          }}
        />
      </ReactFlow>
    </div>
  );
}

export default function FlowCanvas(props) {
  return (
    <ReactFlowProvider>
      <FlowCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
