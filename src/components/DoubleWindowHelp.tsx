import React from 'react';
import { ExternalLink, Smartphone, ChefHat, Sparkles, HelpCircle } from 'lucide-react';

export const DoubleWindowHelp: React.FC = () => {
  const openNewTab = () => {
    window.open(window.location.href, '_blank');
  };

  return (
    <div className="bg-[#141414] text-white p-4 rounded-2xl border border-[#00c896]/30 mb-5 shadow-xl">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-[#00c896]/20 border border-[#00c896]/40 flex items-center justify-center text-[#00c896] flex-none">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black italic uppercase tracking-tight text-white">Test de Synchronisation Multi-Écran</h4>
            <p className="text-[11px] text-white/60 font-semibold mt-0.5">
              Ouvrez une 2nde fenêtre pour voir l'ordre arriver en direct sur l'écran de cuisine !
            </p>
          </div>
        </div>

        <button
          onClick={openNewTab}
          className="bg-[#00c896] hover:bg-[#00c896]/90 text-slate-950 font-black text-xs uppercase italic tracking-tight px-3.5 py-2 rounded-xl flex items-center space-x-1.5 shadow-lg shadow-[#00c896]/20 active:scale-95 transition flex-none"
        >
          <span>Ouvrir 2e Onglet</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
