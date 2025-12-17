import React, { useState, useEffect } from 'react';
import { X, Check, Type, Palette, Maximize, Activity } from 'lucide-react';
import { translations, Language } from '../utils/translations';

interface EditElementDialogProps {
  isOpen: boolean;
  title: string;
  type: 'node' | 'edge';
  initialLabel: string;
  initialColor?: string;
  initialTextColor?: string;
  initialFontSize?: number;
  initialBorderWidth?: number;
  initialEdgeType?: string;
  lang: Language;
  onSave: (data: {
      label: string, 
      color: string, 
      textColor: string,
      fontSize: number,
      borderWidth: number,
      edgeType: string
  }) => void;
  onClose: () => void;
}

const EditElementDialog: React.FC<EditElementDialogProps> = ({ 
    isOpen, title, type, initialLabel, initialColor, initialTextColor, 
    initialFontSize, initialBorderWidth, initialEdgeType, lang, onSave, onClose 
}) => {
  const t = translations[lang];
  const [label, setLabel] = useState(initialLabel);
  const [color, setColor] = useState(initialColor || '#ffffff');
  const [textColor, setTextColor] = useState(initialTextColor || '#000000');
  const [fontSize, setFontSize] = useState(initialFontSize || 12);
  const [borderWidth, setBorderWidth] = useState(initialBorderWidth || 2);
  const [edgeType, setEdgeType] = useState(initialEdgeType || 'smoothstep');

  useEffect(() => {
    setLabel(initialLabel);
    setColor(initialColor || '#ffffff');
    setTextColor(initialTextColor || '#334155');
    setFontSize(initialFontSize || 12);
    setBorderWidth(initialBorderWidth || 2);
    setEdgeType(initialEdgeType || 'smoothstep');
  }, [initialLabel, initialColor, initialTextColor, initialFontSize, initialBorderWidth, initialEdgeType, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ label, color, textColor, fontSize, borderWidth, edgeType });
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-[2px]">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-80 p-5 transform transition-all animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-bold text-slate-800">{title}</h3>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-slate-600 transition-colors p-1 hover:bg-slate-100 rounded-full"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          {/* Label Input */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-500 mb-1">{t.label}</label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              placeholder=""
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            {/* Color 1: Node Background or Edge Line Color */}
            <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
                    <Palette className="w-3 h-3" />
                    {type === 'node' ? t.fillColor : t.lineColor}
                </label>
                <div className="flex items-center gap-2">
                <input 
                    type="color" 
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-full h-8 p-0.5 rounded cursor-pointer border border-slate-200"
                />
                </div>
            </div>

            {/* Color 2: Text Color */}
            <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
                    <Type className="w-3 h-3" />
                    {t.textColor}
                </label>
                <div className="flex items-center gap-2">
                <input 
                    type="color" 
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="w-full h-8 p-0.5 rounded cursor-pointer border border-slate-200"
                />
                </div>
            </div>
          </div>

          {/* Size Controls */}
          <div className="grid grid-cols-2 gap-4 mb-4">
             {/* Font Size (Node Only for now, usually edge labels are fixed but we could add if needed) */}
             {type === 'node' && (
                <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
                        <Type className="w-3 h-3" />
                        {t.fontSize} ({fontSize}px)
                    </label>
                    <input 
                        type="range" 
                        min="10" 
                        max="32" 
                        value={fontSize}
                        onChange={(e) => setFontSize(parseInt(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                    />
                </div>
             )}

             {/* Border/Stroke Width */}
             <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
                    <Maximize className="w-3 h-3" />
                    {type === 'node' ? t.borderWidth : t.strokeWidth} ({borderWidth}px)
                </label>
                <input 
                    type="range" 
                    min="1" 
                    max="10" 
                    value={borderWidth}
                    onChange={(e) => setBorderWidth(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                />
             </div>
          </div>

          {/* Edge Specific Types */}
          {type === 'edge' && (
              <div className="mb-6">
                <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
                    <Activity className="w-3 h-3" />
                    {t.edgeType}
                </label>
                <select 
                    value={edgeType}
                    onChange={(e) => setEdgeType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="smoothstep">{t.edgeStep}</option>
                    <option value="default">{t.edgeBezier}</option>
                    <option value="straight">{t.edgeStraight}</option>
                </select>
              </div>
          )}
          
          <div className="flex justify-end gap-2 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-3 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditElementDialog;