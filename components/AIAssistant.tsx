import React, { useState } from 'react';
import { Sparkles, Loader2, Send, X } from 'lucide-react';
import { generateFlowchartFromPrompt } from '../services/geminiService';
import { AIResponse } from '../types';
import { translations, Language } from '../utils/translations';

interface AIAssistantProps {
  onGenerate: (data: AIResponse) => void;
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ onGenerate, isOpen, onClose, lang }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = translations[lang];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await generateFlowchartFromPrompt(prompt);
      onGenerate(data);
      setPrompt(''); // Clear prompt on success
      onClose(); // Auto close on success
    } catch (err) {
      setError(t.aiError);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="absolute top-4 right-4 w-80 bg-white rounded-xl shadow-2xl border border-blue-100 z-50 flex flex-col overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex justify-between items-center">
        <div className="flex items-center gap-2 text-white">
          <Sparkles className="w-5 h-5" />
          <h3 className="font-semibold text-sm">{t.aiTitle}</h3>
        </div>
        <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-4">
        <p className="text-sm text-slate-600">
          {t.aiDesc}
        </p>

        <div className="relative">
          <textarea
            className="w-full h-32 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-slate-800 placeholder-slate-400"
            placeholder={t.aiPlaceholder}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={loading}
          />
        </div>

        {error && (
          <div className="text-xs text-red-500 bg-red-50 p-2 rounded">
            {error}
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={loading || !prompt.trim()}
          className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {t.thinking}
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              {t.generate}
            </>
          )}
        </button>
        
        <div className="text-[10px] text-center text-slate-400">
            Uses Gemini 2.5 Flash. Results may vary.
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;