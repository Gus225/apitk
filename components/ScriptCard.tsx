import React, { useState } from 'react';
import { SceneScript } from '../types';
import { Copy, Check, Hash, MessageCircle, Clapperboard, Video } from 'lucide-react';

interface ScriptCardProps {
  script: SceneScript;
}

const ScriptCard: React.FC<ScriptCardProps> = ({ script }) => {
  const [copied, setCopied] = useState(false);

  const copyJsonToClipboard = () => {
    const jsonString = JSON.stringify(script, null, 2);
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getSceneColor = (part: string) => {
    switch (part.toLowerCase()) {
      case 'gancho': return 'from-purple-500 to-indigo-600';
      case 'corpo': return 'from-blue-500 to-cyan-500';
      case 'cta': return 'from-emerald-500 to-teal-500';
      default: return 'from-slate-500 to-gray-500';
    }
  };

  const badgeGradient = getSceneColor(script.parte_roteiro);

  return (
    <div className="group flex flex-col bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden w-full hover:shadow-card transition-all duration-500">
      
      {/* Visual Header */}
      <div className="px-6 py-5 border-b border-slate-50 flex justify-between items-center bg-white">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${badgeGradient} flex items-center justify-center text-white shadow-lg shadow-gray-200`}>
             <Hash size={14} strokeWidth={3} />
          </div>
          <div>
              <div className="flex items-center gap-2">
                 <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight">Cena 0{script.cena}</h3>
                 <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-500`}>{script.parte_roteiro}</span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">Duração: ~8s (VEO3)</p>
          </div>
        </div>
        
        <button
            onClick={copyJsonToClipboard}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-300 border
              ${copied 
                ? 'bg-green-50 border-green-100 text-green-600' 
                : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300 hover:text-slate-900'
              }`}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? 'Copiado' : 'Copiar JSON'}
          </button>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50/30">
         {/* Voiceover Section */}
         <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
                <MessageCircle size={14} className="text-tiktok-red" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Áudio / Fala (TTS)</span>
            </div>
            <p className="text-slate-800 text-sm font-medium leading-relaxed">
             "{script.texto_da_fala}"
           </p>
         </div>

         {/* Visual Section */}
         <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
             <div className="flex items-center gap-2 mb-3">
                <Clapperboard size={14} className="text-tiktok-teal" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Direção Visual</span>
            </div>
             <p className="text-slate-600 text-xs leading-relaxed">
             {script.instrucao_de_acao_e_cena}
           </p>
         </div>
      </div>
      
      {/* Code Snippet (Collapsible-like visual) */}
      <div className="bg-[#1e293b] px-6 py-4 overflow-x-auto">
          <div className="flex items-center gap-2 mb-2 text-slate-500">
             <Video size={12} />
             <span className="text-[10px] font-bold uppercase tracking-wider">Prompt Visual (VEO3 - Neutro)</span>
          </div>
          <code className="text-[10px] font-mono text-slate-400 block whitespace-pre-wrap">
              <span className="text-emerald-300">"{script.prompt_tecnico_midjourney_kling}"</span>
          </code>
      </div>

    </div>
  );
};

export default ScriptCard;