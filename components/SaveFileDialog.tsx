import React, { useState, useEffect } from 'react';
import { X, Save, FileJson } from 'lucide-react';
import { translations, Language } from '../utils/translations';

interface SaveFileDialogProps {
  isOpen: boolean;
  initialFileName: string;
  lang: Language;
  onSave: (fileName: string) => void;
  onClose: () => void;
}

const SaveFileDialog: React.FC<SaveFileDialogProps> = ({ 
    isOpen, initialFileName, lang, onSave, onClose 
}) => {
  const [fileName, setFileName] = useState(initialFileName);
  const t = translations[lang];

  useEffect(() => {
    setFileName(initialFileName);
  }, [initialFileName, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fileName.trim()) {
        onSave(fileName.trim());
    }
  };

  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center bg-slate-900/30 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-96 p-6 transform transition-all scale-100">
        <div className="flex justify-between items-center mb-5">
            <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-50 rounded-lg">
                    <FileJson className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">{t.saveProject}</h3>
            </div>
            <button 
                onClick={onClose} 
                className="text-slate-400 hover:text-slate-600 transition-colors p-1 hover:bg-slate-100 rounded-full"
            >
                <X className="w-5 h-5" />
            </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">
                {t.enterFilename}
            </label>
            <div className="relative">
                <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-sm"
                placeholder="flowchart-name"
                autoFocus
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium">
                    .json
                </span>
            </div>
          </div>
          
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={!fileName.trim()}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              {t.confirm}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SaveFileDialog;