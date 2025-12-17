import React from 'react';
import { Square, ArrowRight, Activity, Database, FileText, Triangle, Hexagon, Circle as CircleIcon } from 'lucide-react';
import { translations, Language } from '../utils/translations';

interface SidebarProps {
    lang: Language;
}

const Sidebar: React.FC<SidebarProps> = ({ lang }) => {
  const t = translations[lang];

  const onDragStart = (event: React.DragEvent, nodeType: string, label: string, shapeType?: string) => {
    event.dataTransfer.setData('application/reactflow/type', nodeType);
    event.dataTransfer.setData('application/reactflow/label', label);
    if (shapeType) {
        event.dataTransfer.setData('application/reactflow/shapeType', shapeType);
    }
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="w-64 h-full bg-white border-r border-slate-200 flex flex-col shadow-sm z-10">
      <div className="p-4 border-b border-slate-100">
        <h2 className="font-bold text-slate-800 flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-600" />
          {t.sidebarTitle}
        </h2>
        <p className="text-xs text-slate-500 mt-1">{t.dragText}</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">{t.basicShapes}</h3>
          <div className="grid grid-cols-2 gap-3">
            <div 
              className="flex flex-col items-center justify-center p-3 bg-slate-50 border border-slate-200 rounded hover:border-blue-400 hover:shadow-sm cursor-grab active:cursor-grabbing transition-all"
              onDragStart={(event) => onDragStart(event, 'input', t.start)} 
              draggable
            >
              <div className="w-10 h-6 border-2 border-slate-400 rounded-full mb-2 bg-white"></div>
              <span className="text-xs text-slate-600 font-medium">{t.start}</span>
            </div>

             <div 
              className="flex flex-col items-center justify-center p-3 bg-slate-50 border border-slate-200 rounded hover:border-blue-400 hover:shadow-sm cursor-grab active:cursor-grabbing transition-all"
              onDragStart={(event) => onDragStart(event, 'output', t.end)} 
              draggable
            >
              <div className="w-10 h-6 border-2 border-slate-400 rounded-full mb-2 bg-white"></div>
              <span className="text-xs text-slate-600 font-medium">{t.end}</span>
            </div>

            <div 
              className="flex flex-col items-center justify-center p-3 bg-slate-50 border border-slate-200 rounded hover:border-blue-400 hover:shadow-sm cursor-grab active:cursor-grabbing transition-all"
              onDragStart={(event) => onDragStart(event, 'default', t.process)} 
              draggable
            >
              <Square className="w-6 h-6 text-slate-400 mb-2" />
              <span className="text-xs text-slate-600 font-medium">{t.process}</span>
            </div>

            <div 
              className="flex flex-col items-center justify-center p-3 bg-slate-50 border border-slate-200 rounded hover:border-blue-400 hover:shadow-sm cursor-grab active:cursor-grabbing transition-all"
              onDragStart={(event) => onDragStart(event, 'decision', t.decision)} 
              draggable
            >
              <div className="w-6 h-6 border-2 border-slate-400 transform rotate-45 mb-2 bg-white"></div>
              <span className="text-xs text-slate-600 font-medium mt-1">{t.decision}</span>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">{t.extendedShapes}</h3>
          <div className="grid grid-cols-2 gap-3">
             {/* Database */}
             <div 
              className="flex flex-col items-center justify-center p-3 bg-slate-50 border border-slate-200 rounded hover:border-blue-400 hover:shadow-sm cursor-grab active:cursor-grabbing transition-all"
              onDragStart={(event) => onDragStart(event, 'customShape', t.database, 'database')} 
              draggable
            >
              <Database className="w-6 h-6 text-slate-400 mb-2" />
              <span className="text-xs text-slate-600 font-medium">{t.database}</span>
            </div>

             {/* Document */}
             <div 
              className="flex flex-col items-center justify-center p-3 bg-slate-50 border border-slate-200 rounded hover:border-blue-400 hover:shadow-sm cursor-grab active:cursor-grabbing transition-all"
              onDragStart={(event) => onDragStart(event, 'customShape', t.document, 'document')} 
              draggable
            >
              <FileText className="w-6 h-6 text-slate-400 mb-2" />
              <span className="text-xs text-slate-600 font-medium">{t.document}</span>
            </div>

            {/* Triangle */}
             <div 
              className="flex flex-col items-center justify-center p-3 bg-slate-50 border border-slate-200 rounded hover:border-blue-400 hover:shadow-sm cursor-grab active:cursor-grabbing transition-all"
              onDragStart={(event) => onDragStart(event, 'customShape', t.merge, 'triangle')} 
              draggable
            >
              <Triangle className="w-6 h-6 text-slate-400 mb-2 rotate-180" />
              <span className="text-xs text-slate-600 font-medium">{t.merge}</span>
            </div>

            {/* Hexagon */}
            <div 
              className="flex flex-col items-center justify-center p-3 bg-slate-50 border border-slate-200 rounded hover:border-blue-400 hover:shadow-sm cursor-grab active:cursor-grabbing transition-all"
              onDragStart={(event) => onDragStart(event, 'customShape', t.prep, 'hexagon')} 
              draggable
            >
              <Hexagon className="w-6 h-6 text-slate-400 mb-2" />
              <span className="text-xs text-slate-600 font-medium">{t.prep}</span>
            </div>

            {/* Circle */}
            <div 
              className="flex flex-col items-center justify-center p-3 bg-slate-50 border border-slate-200 rounded hover:border-blue-400 hover:shadow-sm cursor-grab active:cursor-grabbing transition-all"
              onDragStart={(event) => onDragStart(event, 'customShape', t.connector, 'circle')} 
              draggable
            >
              <CircleIcon className="w-6 h-6 text-slate-400 mb-2" />
              <span className="text-xs text-slate-600 font-medium">{t.connector}</span>
            </div>

          </div>
        </div>

        <div>
           <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">{t.instructionsTitle}</h3>
           <div className="text-xs text-slate-500 space-y-2">
             <p className="flex items-start gap-2">
               <ArrowRight className="w-3 h-3 mt-0.5 flex-shrink-0" />
               {t.instDrag}
             </p>
             <p className="flex items-start gap-2">
               <ArrowRight className="w-3 h-3 mt-0.5 flex-shrink-0" />
               {t.instConnect}
             </p>
             <p className="flex items-start gap-2">
               <ArrowRight className="w-3 h-3 mt-0.5 flex-shrink-0" />
               {t.instEdit}
             </p>
             <p className="flex items-start gap-2">
               <ArrowRight className="w-3 h-3 mt-0.5 flex-shrink-0" />
               {t.instDelete}
             </p>
           </div>
        </div>

      </div>
      
      <div className="p-4 border-t border-slate-100 bg-slate-50">
        <p className="text-[10px] text-slate-400 text-center">
          Powered by React Flow & Gemini 2.5
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;