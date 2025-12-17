import React, { memo } from 'react';
import { Handle, Position, NodeProps, NodeResizer } from 'reactflow';

// Generic Shape Node that renders different SVG paths based on data.shapeType
const ShapeNode = ({ data, isConnectable, selected }: NodeProps) => {
  const { shapeType, label } = data;

  const strokeColor = data.borderColor || '#64748b'; 
  const fillColor = data.backgroundColor || '#ffffff'; 
  const textColor = data.textColor || '#334155'; 
  const fontSize = data.fontSize || 12;
  const strokeWidth = data.borderWidth || 2;

  let shapePath = null;
  const labelClass = "absolute inset-0 flex items-center justify-center z-10 text-center p-2 pointer-events-none font-medium break-words leading-tight";
  
  switch (shapeType) {
    case 'database':
      shapePath = (
        <g>
          <path d="M100 20C100 31.0457 77.6142 40 50 40C22.3858 40 0 31.0457 0 20V80C0 91.0457 22.3858 100 50 100C77.6142 100 100 91.0457 100 80V20Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth}/>
          <ellipse cx="50" cy="20" rx="50" ry="20" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth}/>
        </g>
      );
      break;
    case 'document':
      shapePath = (
        <path d="M0 0H100V75C85 75 80 90 65 90C50 90 45 75 30 75C15 75 10 90 0 85V0Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" />
      );
      break;
    case 'triangle':
      shapePath = (
        <path d="M0 0H100L50 100L0 0Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" />
      );
      break;
    case 'hexagon':
      shapePath = (
        <path d="M15 0H85L100 50L85 100H15L0 50L15 0Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" />
      );
      break;
    case 'circle':
      shapePath = (
        <circle cx="50" cy="50" r="48" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" />
      );
      break;
    default:
      shapePath = <rect width="100" height="100" rx="4" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" />;
  }

  const handleStyle = "w-2 h-2 bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity";

  return (
    <div className="w-full h-full relative group min-w-[50px] min-h-[50px]">
       <NodeResizer 
        color="#3b82f6" 
        isVisible={selected} 
        minWidth={50} 
        minHeight={50}
        lineStyle={{ border: 'none' }}
      />

      {/* SVG Shape Layer */}
      <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
        {shapePath}
      </svg>
      
      {/* Text Layer */}
      <div className={labelClass} style={{ color: textColor, fontSize: `${fontSize}px` }}>
        {label}
      </div>

      {/* Handles: All 4 sides, both Source and Target */}

      {/* TOP */}
      <Handle type="target" position={Position.Top} id="top-target" isConnectable={isConnectable} className={handleStyle} />
      <Handle type="source" position={Position.Top} id="top-source" isConnectable={isConnectable} className={handleStyle} />

      {/* BOTTOM */}
      <Handle type="target" position={Position.Bottom} id="bottom-target" isConnectable={isConnectable} className={handleStyle} />
      <Handle type="source" position={Position.Bottom} id="bottom-source" isConnectable={isConnectable} className={handleStyle} />

      {/* RIGHT */}
      <Handle type="target" position={Position.Right} id="right-target" isConnectable={isConnectable} className={handleStyle} />
      <Handle type="source" position={Position.Right} id="right-source" isConnectable={isConnectable} className={handleStyle} />

      {/* LEFT */}
      <Handle type="target" position={Position.Left} id="left-target" isConnectable={isConnectable} className={handleStyle} />
      <Handle type="source" position={Position.Left} id="left-source" isConnectable={isConnectable} className={handleStyle} />
    </div>
  );
};

export default memo(ShapeNode);