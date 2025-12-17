import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  Connection,
  Edge,
  Node,
  ReactFlowInstance,
  MarkerType,
  getRectOfNodes,
  getTransformForBounds,
  reconnectEdge,
} from 'reactflow';
import { toPng, toJpeg } from 'html-to-image';
import jsPDF from 'jspdf';
import Sidebar from './components/Sidebar';
import DecisionNode from './components/DecisionNode';
import ShapeNode from './components/ShapeNode';
import ResizableNode from './components/ResizableNode';
import Toolbar from './components/Toolbar';
import AIAssistant from './components/AIAssistant';
import EditElementDialog from './components/EditNodeDialog';
import ConfirmationDialog from './components/ConfirmationDialog';
import SaveFileDialog from './components/SaveFileDialog';
import { getLayoutedElements } from './utils/layoutUtils';
import { AIResponse } from './types';
import { translations, Language } from './utils/translations';

// ReactFlow wants a unique ID generator
let id = 0;
const getId = () => `node_${id++}_${Date.now()}`;

const defaultNodes: Node[] = [
  {
    id: '1',
    type: 'input',
    data: { 
        label: 'Start', 
        backgroundColor: '#ffffff', 
        textColor: '#334155', 
        borderColor: '#334155',
        fontSize: 14,
        borderWidth: 2
    },
    position: { x: 250, y: 5 },
    style: { width: 120, height: 60 } 
  },
];

const AppContent = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false); // New State for Save Dialog
  const [lang, setLang] = useState<Language>('zh'); 
  const [currentFileName, setCurrentFileName] = useState<string>(''); 
  
  const t = translations[lang];

  // --- Persistence: Load from Local Storage on Mount ---
  useEffect(() => {
    const savedNodes = localStorage.getItem('flow-nodes');
    const savedEdges = localStorage.getItem('flow-edges');
    const savedFileName = localStorage.getItem('flow-filename');

    if (savedNodes) {
        setNodes(JSON.parse(savedNodes));
    } else {
        setNodes(defaultNodes);
    }

    if (savedEdges) {
        setEdges(JSON.parse(savedEdges));
    }

    if (savedFileName) {
        setCurrentFileName(savedFileName);
    }
  }, []);

  // --- Persistence: Save to Local Storage on Change ---
  useEffect(() => {
    localStorage.setItem('flow-nodes', JSON.stringify(nodes));
    localStorage.setItem('flow-edges', JSON.stringify(edges));
    if (currentFileName) {
        localStorage.setItem('flow-filename', currentFileName);
    }
  }, [nodes, edges, currentFileName]);


  // Generic editing state
  const [editingElement, setEditingElement] = useState<{ 
      id: string, 
      type: 'node' | 'edge',
      label: string,
      color?: string,
      textColor?: string,
      fontSize?: number,
      borderWidth?: number,
      edgeType?: string,
  } | null>(null);

  // Define Custom Node Types
  const nodeTypes = useMemo(() => ({
    decision: DecisionNode,
    customShape: ShapeNode,
    input: ResizableNode,
    output: ResizableNode,
    default: ResizableNode,
  }), []);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ 
        ...params, 
        type: 'smoothstep', 
        markerEnd: { type: MarkerType.ArrowClosed },
        style: { stroke: '#64748b', strokeWidth: 2 }
    }, eds)),
    [setEdges]
  );

  const onReconnect = useCallback(
    (oldEdge: Edge, newConnection: Connection) => {
      setEdges((els) => reconnectEdge(oldEdge, newConnection, els));
    },
    [setEdges]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!reactFlowWrapper.current || !reactFlowInstance) return;

      const type = event.dataTransfer.getData('application/reactflow/type');
      const label = event.dataTransfer.getData('application/reactflow/label');
      const shapeType = event.dataTransfer.getData('application/reactflow/shapeType');

      if (typeof type === 'undefined' || !type) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: getId(),
        type,
        position,
        data: { 
            label: label, 
            shapeType: shapeType,
            backgroundColor: '#ffffff',
            textColor: '#334155',
            borderColor: '#334155',
            fontSize: 12,
            borderWidth: 2
        },
        style: { width: 120, height: 60 } 
      };
      
      if (type === 'decision') {
        newNode.style = { width: 80, height: 80 };
      }

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  const onLayout = useCallback(() => {
    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      nodes,
      edges,
      'TB'
    );
    setNodes([...layoutedNodes]);
    setEdges([...layoutedEdges]);
    setTimeout(() => {
        reactFlowInstance?.fitView({ padding: 0.2 });
    }, 50);
  }, [nodes, edges, setNodes, setEdges, reactFlowInstance]);

  // Triggered by Toolbar button
  const onClearClick = useCallback(() => {
    setIsClearDialogOpen(true);
  }, []);

  // Triggered by Confirmation Dialog
  const handleConfirmClear = useCallback(() => {
    setNodes([]);
    setEdges([]);
    setCurrentFileName('');
    localStorage.removeItem('flow-nodes');
    localStorage.removeItem('flow-edges');
    localStorage.removeItem('flow-filename');
    setIsClearDialogOpen(false);
  }, [setNodes, setEdges]);

  // Handle Double Clicks
  const onNodeDoubleClick = useCallback((event: React.MouseEvent, node: Node) => {
    const bgColor = node.data.backgroundColor || '#ffffff';
    const txtColor = node.data.textColor || '#334155';
    
    setEditingElement({ 
        id: node.id, 
        type: 'node', 
        label: node.data.label,
        color: bgColor,
        textColor: txtColor,
        fontSize: node.data.fontSize || 12,
        borderWidth: node.data.borderWidth || 2
    });
  }, []);

  const onEdgeDoubleClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    setEditingElement({
        id: edge.id,
        type: 'edge',
        label: edge.label as string || '',
        color: edge.style?.stroke as string || '#64748b',
        textColor: (edge.labelStyle?.fill as string) || '#334155',
        borderWidth: parseInt(edge.style?.strokeWidth as string) || 2,
        edgeType: edge.type || 'smoothstep'
    });
  }, []);

  // Save changes from Dialog
  const handleSaveElement = useCallback((data: {
      label: string, 
      color: string, 
      textColor: string,
      fontSize: number,
      borderWidth: number,
      edgeType: string
  }) => {
    if (!editingElement) return;

    if (editingElement.type === 'node') {
        setNodes((nds) => nds.map((node) => {
            if (node.id === editingElement.id) {
                return { 
                    ...node, 
                    data: { 
                        ...node.data, 
                        label: data.label,
                        backgroundColor: data.color,
                        textColor: data.textColor,
                        fontSize: data.fontSize,
                        borderColor: node.data.borderColor,
                        borderWidth: data.borderWidth
                    },
                    style: { ...node.style }
                };
            }
            return node;
        }));
    } else {
        setEdges((eds) => eds.map((edge) => {
            if (edge.id === editingElement.id) {
                return {
                    ...edge,
                    label: data.label,
                    type: data.edgeType,
                    style: { 
                        ...edge.style, 
                        stroke: data.color,
                        strokeWidth: data.borderWidth 
                    },
                    labelStyle: { ...edge.labelStyle, fill: data.textColor }
                };
            }
            return edge;
        }));
    }
    setEditingElement(null);
  }, [editingElement, setNodes, setEdges]);


  // Image Export Logic
  const handleExport = useCallback(async (type: 'png' | 'jpeg' | 'pdf') => {
    if (nodes.length === 0) return;

    const viewport = document.querySelector('.react-flow__viewport') as HTMLElement;
    if (!viewport) return;

    const nodesBounds = getRectOfNodes(nodes);
    const padding = 20; // 20px padding
    const imageWidth = nodesBounds.width + (padding * 2);
    const imageHeight = nodesBounds.height + (padding * 2);
    
    // transform is only used to calculate pixel ratio related stuff internally in getTransformForBounds but we construct style manually
    
    const options: any = {
        width: imageWidth,
        height: imageHeight,
        style: {
            width: `${imageWidth}px`,
            height: `${imageHeight}px`,
            // Shift content by -x + padding, -y + padding to center it with margins
            transform: `translate(${-nodesBounds.x + padding}px, ${-nodesBounds.y + padding}px)`,
        },
        pixelRatio: 2,
        backgroundColor: '#ffffff', // Force white background to avoid dark mode issues in export
        skipAutoScale: true, // Prevents resizing issues with text
        filter: (node: HTMLElement) => {
            const classList = node.classList;
            if (!classList) return true;
            return !(
                classList.contains('react-flow__resize-control') ||
                classList.contains('react-flow__handle') || 
                classList.contains('react-flow__controls') ||
                classList.contains('react-flow__panel')
            );
        }
    };

    if (type === 'jpeg' || type === 'pdf') {
        options.backgroundColor = '#ffffff';
    }

    const download = (dataUrl: string, ext: string) => {
        const a = document.createElement('a');
        a.setAttribute('download', `flowchart.${ext}`);
        a.setAttribute('href', dataUrl);
        a.click();
    };

    try {
        if (type === 'png') {
            const dataUrl = await toPng(viewport, options);
            download(dataUrl, 'png');
        } else if (type === 'jpeg') {
            const dataUrl = await toJpeg(viewport, options);
            download(dataUrl, 'jpg');
        } else if (type === 'pdf') {
             const dataUrl = await toPng(viewport, options);
             const orientation = imageWidth > imageHeight ? 'l' : 'p';
             const pdf = new jsPDF(orientation, 'px', [imageWidth + 50, imageHeight + 50]);
             pdf.addImage(dataUrl, 'PNG', 25, 25, imageWidth, imageHeight);
             pdf.save('flowchart.pdf');
        }
    } catch (err) {
        console.error("Export failed:", err);
        // Fallback for strict CORS issues: try again skipping fonts
        if (!options.skipFonts) {
             try {
                 console.log("Retrying export without fonts...");
                 const fallbackOptions = { ...options, skipFonts: true };
                 if (type === 'png') {
                    const dataUrl = await toPng(viewport, fallbackOptions);
                    download(dataUrl, 'png');
                 } else if (type === 'jpeg') {
                    const dataUrl = await toJpeg(viewport, fallbackOptions);
                    download(dataUrl, 'jpg');
                 }
             } catch (retryErr) {
                 alert("Failed to export image due to browser security restrictions.");
             }
        } else {
             alert("Failed to export.");
        }
    }

  }, [nodes]);

  // --- Feature: Save Project Logic ---
  const handleSaveProject = useCallback(async () => {
    const flowData = {
        nodes,
        edges,
        viewport: reactFlowInstance?.getViewport()
    };
    
    const jsonString = JSON.stringify(flowData, null, 2);
    const baseName = currentFileName || `flowchart_${new Date().toISOString().slice(0, 10)}`;

    // Try modern File System Access API first
    if ('showSaveFilePicker' in window) {
        try {
            // @ts-ignore
            const handle = await window.showSaveFilePicker({
                suggestedName: `${baseName}.json`,
                types: [{
                    description: 'JSON Files',
                    accept: { 'application/json': ['.json'] },
                }],
            });
            const writable = await handle.createWritable();
            await writable.write(jsonString);
            await writable.close();
            
            // Update current filename
            setCurrentFileName(handle.name.replace(/\.json$/i, ''));
            return; // Success, exit
        } catch (err: any) {
            // If user cancelled, just stop
            if (err.name === 'AbortError') return;
            // For other errors, fall through to dialog
            console.warn('File System API failed, falling back to manual save.', err);
        }
    } 
    
    // Fallback: Open Save Dialog
    setIsSaveDialogOpen(true);
  }, [nodes, edges, reactFlowInstance, currentFileName]);

  // Callback for Save Dialog
  const handleManualSave = useCallback((fileName: string) => {
    const flowData = {
        nodes,
        edges,
        viewport: reactFlowInstance?.getViewport()
    };
    const jsonString = JSON.stringify(flowData, null, 2);
    
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const finalName = fileName.endsWith('.json') ? fileName : `${fileName}.json`;

    const a = document.createElement('a');
    a.href = url;
    a.download = finalName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setCurrentFileName(finalName.replace(/\.json$/i, ''));
    setIsSaveDialogOpen(false);
  }, [nodes, edges, reactFlowInstance]);

  // --- Feature: Load Project (Handles File object from Toolbar) ---
  const handleLoadFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const content = e.target?.result as string;
            if (!content) return;
            
            const flowData = JSON.parse(content);

            if (flowData.nodes && Array.isArray(flowData.nodes) && flowData.edges && Array.isArray(flowData.edges)) {
                setNodes(flowData.nodes);
                setEdges(flowData.edges);
                
                // Update filename state (remove extension)
                setCurrentFileName(file.name.replace(/\.json$/i, ''));

                // Restore viewport if available, otherwise fitView
                if (flowData.viewport && reactFlowInstance) {
                    const { x, y, zoom } = flowData.viewport;
                    reactFlowInstance.setViewport({ x, y, zoom });
                } else {
                    setTimeout(() => {
                        reactFlowInstance?.fitView();
                    }, 100);
                }
            } else {
                alert(t.importError);
            }
        } catch (err) {
            console.error("Error parsing JSON:", err);
            alert(t.importError);
        }
    };
    reader.readAsText(file);
  }, [reactFlowInstance, setNodes, setEdges, t]);


  const handleAIGeneration = useCallback((data: AIResponse) => {
    const newNodes: Node[] = data.nodes.map(n => ({
        id: n.id,
        type: n.type, 
        data: { 
            label: n.label,
            backgroundColor: '#ffffff',
            textColor: '#334155',
            borderColor: '#334155',
            fontSize: 12,
            borderWidth: 2
        },
        position: { x: 0, y: 0 },
        style: { width: 120, height: 60 }
    }));

    const newEdges: Edge[] = data.edges.map(e => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label,
        type: 'smoothstep',
        markerEnd: { type: MarkerType.ArrowClosed },
        style: { stroke: '#64748b', strokeWidth: 2 },
        labelStyle: { fill: '#334155' }
    }));

    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(newNodes, newEdges);

    setNodes(layoutedNodes);
    setEdges(layoutedEdges);
    
    setTimeout(() => {
        reactFlowInstance?.fitView({ padding: 0.2, duration: 800 });
    }, 100);
  }, [reactFlowInstance, setNodes, setEdges]);

  // Enhanced edge styling
  const defaultEdgeOptions = useMemo(() => ({ 
    type: 'smoothstep', 
    style: { strokeWidth: 2, stroke: '#64748b' }, 
    labelStyle: { fill: '#334155', fontWeight: 500, fontSize: 12 },
    labelBgStyle: { fill: '#ffffff', stroke: '#cbd5e1', strokeWidth: 1, rx: 4, ry: 4 },
    labelBgPadding: [8, 4] as [number, number],
    labelBgBorderRadius: 4,
  }), []);

  return (
    <div className="w-full h-screen flex flex-col md:flex-row bg-slate-50 overflow-hidden">
        <Sidebar lang={lang} />

        <div className="flex-1 h-full relative" ref={reactFlowWrapper}>
            <Toolbar 
                lang={lang}
                onLayout={onLayout} 
                onClear={onClearClick}
                onZoomIn={() => reactFlowInstance?.zoomIn()}
                onZoomOut={() => reactFlowInstance?.zoomOut()}
                onFitView={() => reactFlowInstance?.fitView()}
                onOpenAI={() => setIsAIOpen(true)}
                onExport={handleExport}
                onSaveProject={handleSaveProject}
                onLoadFile={handleLoadFile}
                onToggleLanguage={() => setLang(prev => prev === 'en' ? 'zh' : 'en')}
            />

            <AIAssistant 
                lang={lang}
                isOpen={isAIOpen} 
                onClose={() => setIsAIOpen(false)}
                onGenerate={handleAIGeneration}
            />

            <EditElementDialog 
                lang={lang}
                isOpen={!!editingElement}
                title={editingElement?.type === 'node' ? t.editNode : t.editConnection}
                type={editingElement?.type || 'node'}
                initialLabel={editingElement?.label || ''}
                initialColor={editingElement?.color}
                initialTextColor={editingElement?.textColor}
                initialFontSize={editingElement?.fontSize}
                initialBorderWidth={editingElement?.borderWidth}
                initialEdgeType={editingElement?.edgeType}
                onSave={handleSaveElement}
                onClose={() => setEditingElement(null)}
            />

            {/* Clear Confirmation Dialog */}
            <ConfirmationDialog 
                isOpen={isClearDialogOpen}
                title={t.clearTitle}
                description={t.clearDesc}
                confirmText={t.confirm}
                cancelText={t.cancel}
                onConfirm={handleConfirmClear}
                onCancel={() => setIsClearDialogOpen(false)}
            />

            {/* Save File Dialog */}
            <SaveFileDialog
                isOpen={isSaveDialogOpen}
                initialFileName={currentFileName || `flowchart_${new Date().toISOString().slice(0, 10)}`}
                lang={lang}
                onSave={handleManualSave}
                onClose={() => setIsSaveDialogOpen(false)}
            />

            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onReconnect={onReconnect} /* Enable edge dragging */
                onInit={setReactFlowInstance}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onNodeDoubleClick={onNodeDoubleClick}
                onEdgeDoubleClick={onEdgeDoubleClick}
                nodeTypes={nodeTypes}
                fitView
                attributionPosition="bottom-right"
                snapToGrid={true}
                snapGrid={[15, 15]}
                defaultEdgeOptions={defaultEdgeOptions}
                deleteKeyCode="Delete"
            >
                <Background color="#94a3b8" gap={16} size={1} />
                <Controls showInteractive={false} className="!bg-white !shadow-md !border-slate-200" />
            </ReactFlow>
        </div>
    </div>
  );
};

const App = () => {
  return (
    <ReactFlowProvider>
      <AppContent />
    </ReactFlowProvider>
  );
};

export default App;