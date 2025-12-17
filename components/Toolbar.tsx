import React, { useState, useRef } from 'react';
import { Layout, ZoomIn, ZoomOut, Maximize, Sparkles, Download, Eraser, FileImage, FileText, Globe, Save, FolderOpen } from 'lucide-react';
import { translations, Language } from '../utils/translations';

interface ToolbarProps {
  onLayout: () => void;
  onClear: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  onOpenAI: () => void;
  onExport: (type: 'png' | 'jpeg' | 'pdf') => void;
  onSaveProject: () => void;
  onLoadFile: (file: File) => void;
  onToggleLanguage: () => void;
  lang: Language;
}

const Toolbar: React.FC<ToolbarProps> = ({ 
    onLayout, onClear, onZoomIn, onZoomOut, onFitView, onOpenAI, 
    onExport, onSaveProject, onLoadFile, onToggleLanguage, lang 
}) => {
  const [showExportMenu, setShowExportMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[lang];

  // Try to use modern File System Access API for opening files
  const handleOpenClick = async () => {
    // @ts-ignore
    if (window.showOpenFilePicker) {
        try {
            // @ts-ignore
            const [handle] = await window.showOpenFilePicker({
                types: [{
                    description: 'JSON Files',
                    accept: { 'application/json': ['.json'] },
                }],
                multiple: false
            });
            const file = await handle.getFile();
            onLoadFile(file);
        } catch (err) {
            // User cancelled or error, just ignore or log
            if ((err as Error).name !== 'AbortError') {
                 console.warn("Modern open file failed, falling back to input", err);
                 fileInputRef.current?.click();
            }
        }
    } else {
        // Fallback
        fileInputRef.current?.click();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
          onLoadFile(file);
      }
      // Reset so same file can be selected again
      event.target.value = '';
  };

  return (
    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-sm border border-slate-200 shadow-lg rounded-full p-1.5 flex items-center gap-1 z-20">
      
      {/* Hidden File Input for Loading Projects (Fallback) */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept=".json" 
        className="hidden" 
      />

      <button 
        onClick={onOpenAI}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full text-xs font-semibold hover:shadow-md transition-all mr-2"
      >
        <Sparkles className="w-3.5 h-3.5" />
        {t.aiAssistant}
      </button>

      <div className="w-px h-6 bg-slate-200 mx-1"></div>

      {/* Save Project (JSON) */}
      <button 
        onClick={onSaveProject}
        title={t.saveProject}
        className="p-2 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-full transition-colors"
      >
        <Save className="w-4 h-4" />
      </button>

      {/* Open Project (JSON) */}
      <button 
        onClick={handleOpenClick}
        title={t.openProject}
        className="p-2 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-full transition-colors"
      >
        <FolderOpen className="w-4 h-4" />
      </button>

      <div className="w-px h-6 bg-slate-200 mx-1"></div>

      {/* Export Dropdown (Images) */}
      <div className="relative">
        <button 
            onClick={() => setShowExportMenu(!showExportMenu)}
            title={t.export} 
            className="flex items-center gap-1 px-3 py-2 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-full transition-colors"
        >
            <Download className="w-4 h-4" />
            <span className="text-xs font-medium">{t.export}</span>
        </button>

        {showExportMenu && (
            <div className="absolute top-full mt-2 left-0 bg-white border border-slate-200 shadow-xl rounded-lg w-32 py-1 flex flex-col z-30 animate-in fade-in zoom-in-95 duration-150">
                <button onClick={() => { onExport('png'); setShowExportMenu(false); }} className="px-4 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-2">
                    <FileImage className="w-3 h-3" /> PNG
                </button>
                <button onClick={() => { onExport('jpeg'); setShowExportMenu(false); }} className="px-4 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-2">
                    <FileImage className="w-3 h-3" /> JPG
                </button>
                <button onClick={() => { onExport('pdf'); setShowExportMenu(false); }} className="px-4 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-2">
                    <FileText className="w-3 h-3" /> PDF
                </button>
            </div>
        )}
      </div>

      <div className="w-px h-6 bg-slate-200 mx-1"></div>

      <button onClick={onLayout} title={t.autoLayout} className="p-2 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-full transition-colors">
        <Layout className="w-4 h-4" />
      </button>
      
      <button onClick={onFitView} title={t.fitView} className="p-2 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-full transition-colors">
        <Maximize className="w-4 h-4" />
      </button>

       <button onClick={onZoomOut} title="Zoom Out" className="p-2 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-full transition-colors">
        <ZoomOut className="w-4 h-4" />
      </button>

      <button onClick={onZoomIn} title="Zoom In" className="p-2 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-full transition-colors">
        <ZoomIn className="w-4 h-4" />
      </button>

      <div className="w-px h-6 bg-slate-200 mx-1"></div>

      <button onClick={onToggleLanguage} title="Switch Language" className="p-2 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-full transition-colors flex items-center gap-1 font-bold text-xs uppercase w-10 justify-center">
         {lang === 'en' ? 'EN' : '中'}
      </button>

      <div className="w-px h-6 bg-slate-200 mx-1"></div>

      <button onClick={onClear} title={t.clearCanvas} className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors">
        <Eraser className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Toolbar;