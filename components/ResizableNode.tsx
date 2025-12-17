import React, { memo } from 'react';
import { Handle, Position, NodeProps, NodeResizer } from 'reactflow';

const ResizableNode = ({ data, selected, type }: NodeProps) => {
  const label = data.label;
  const bgColor = data.backgroundColor || '#ffffff';
  const color = data.textColor || '#334155';
  const borderColor = data.borderColor || '#334155';
  const fontSize = data.fontSize || 12;
  const borderWidth = data.borderWidth || 2;

  let borderRadius = '4px'; 
  if (type === 'input' || type === 'output') {
    borderRadius = '24px';
  }

  // Common handle style
  const handleStyle = "w-2 h-2 bg-slate-400 opacity-0 group-hover:opacity-100 transition-opacity";

  return (
    <div 
        className="group h-full w-full flex items-center justify-center relative min-w-[50px] min-h-[30px]"
        style={{ 
            backgroundColor: bgColor, 
            borderRadius: borderRadius,
            color: color,
            border: `${borderWidth}px solid ${borderColor}`,
            fontSize: `${fontSize}px`
        }}
    >
      <NodeResizer 
        color="#3b82f6" 
        isVisible={selected} 
        minWidth={50} 
        minHeight={30}
        lineStyle={{ border: 'none' }}
        handleStyle={{ width: 8, height: 8, borderRadius: 2 }}
      />
      
      <div className="px-2 text-center font-bold pointer-events-none break-words w-full">
        {label}
      </div>

      {/* 
         Feature 3: Omni-directional handles.
         We place both Source and Target handles on all 4 sides. 
         They stack on top of each other, allowing dragging OUT (Source) and dragging IN (Target).
      */}

      {/* TOP */}
      <Handle type="target" position={Position.Top} id="top-target" className={handleStyle} />
      <Handle type="source" position={Position.Top} id="top-source" className={handleStyle} />

      {/* BOTTOM */}
      <Handle type="target" position={Position.Bottom} id="bottom-target" className={handleStyle} />
      <Handle type="source" position={Position.Bottom} id="bottom-source" className={handleStyle} />
      
      {/* RIGHT */}
      <Handle type="target" position={Position.Right} id="right-target" className={handleStyle} />
      <Handle type="source" position={Position.Right} id="right-source" className={handleStyle} />

      {/* LEFT */}
      <Handle type="target" position={Position.Left} id="left-target" className={handleStyle} />
      <Handle type="source" position={Position.Left} id="left-source" className={handleStyle} />
    </div>
  );
};

export default memo(ResizableNode);