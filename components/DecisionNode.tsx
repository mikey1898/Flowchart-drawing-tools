import React, { memo } from 'react';
import { Handle, Position, NodeProps, NodeResizer } from 'reactflow';

const DecisionNode = ({ data, isConnectable, selected }: NodeProps) => {
  const bgColor = data.backgroundColor || '#ffffff';
  const textColor = data.textColor || '#334155';
  const fontSize = data.fontSize || 12;
  const borderWidth = data.borderWidth || 2;

  // Handles adjusted to be slightly outside or on the edge of the diamond visual
  // Orange color for Decision node handles to distinguish them
  const handleStyle = "w-2 h-2 bg-orange-500 opacity-0 group-hover:opacity-100 transition-opacity";
  
  return (
    <div className="group w-full h-full relative flex items-center justify-center min-w-[50px] min-h-[50px]">
      <NodeResizer 
        color="#f97316" 
        isVisible={selected} 
        minWidth={50} 
        minHeight={50}
        lineStyle={{ border: 'none' }} 
      />

      {/* Diamond Shape */}
      <svg className="absolute inset-0 w-full h-full overflow-visible drop-shadow-sm" viewBox="0 0 100 100" preserveAspectRatio="none">
          <polygon points="50,0 100,50 50,100 0,50" fill={bgColor} stroke="#f97316" strokeWidth={borderWidth} vectorEffect="non-scaling-stroke" />
      </svg>
      
      {/* Content */}
      <div 
        className="relative z-10 text-center p-2 pointer-events-none font-bold leading-tight" 
        style={{ color: textColor, fontSize: `${fontSize}px` }}
      >
        {data.label}
      </div>

      {/* TOP */}
      <Handle type="target" position={Position.Top} id="top-target" isConnectable={isConnectable} className={`${handleStyle} -mt-1`} />
      <Handle type="source" position={Position.Top} id="top-source" isConnectable={isConnectable} className={`${handleStyle} -mt-1`} />

      {/* BOTTOM */}
      <Handle type="target" position={Position.Bottom} id="bottom-target" isConnectable={isConnectable} className={`${handleStyle} -mb-1`} />
      <Handle type="source" position={Position.Bottom} id="bottom-source" isConnectable={isConnectable} className={`${handleStyle} -mb-1`} />
      
      {/* RIGHT */}
      <Handle type="target" position={Position.Right} id="right-target" isConnectable={isConnectable} className={`${handleStyle} -mr-1`} />
      <Handle type="source" position={Position.Right} id="right-source" isConnectable={isConnectable} className={`${handleStyle} -mr-1`} />

      {/* LEFT */}
      <Handle type="target" position={Position.Left} id="left-target" isConnectable={isConnectable} className={`${handleStyle} -ml-1`} />
      <Handle type="source" position={Position.Left} id="left-source" isConnectable={isConnectable} className={`${handleStyle} -ml-1`} />
    </div>
  );
};

export default memo(DecisionNode);