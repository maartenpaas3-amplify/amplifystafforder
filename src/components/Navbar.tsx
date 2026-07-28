import React, { useState } from 'react';
import { Utensils, Smartphone, ChefHat, Monitor, UserCheck, RefreshCw } from 'lucide-react';
import { WAITERS } from '../data/menu';
import { Waiter } from '../types';

interface NavbarProps {
  activeView: 'waiter' | 'kitchen' | 'split';
  setActiveView: (view: 'waiter' | 'kitchen' | 'split') => void;
  currentWaiter: Waiter;
  setCurrentWaiter: (waiter: Waiter) => void;
  onResetData: () => void;
  selectedTableNumber: number | null;
  onBackToTables?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  currentWaiter,
  setCurrentWaiter,
  onResetData,
  selectedTableNumber,
  onBackToTables,
}) => {
  const [showWaiterDropdown, setShowWaiterDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0c0c0c] text-white shadow-xl border-b border-white/10">
      {/* Top Main Bar */}
      <div className="px-3.5 py-2.5 flex items-center justify-between max-w-7xl mx-auto">
        {/* Brand & Table Back Button */}
        <div className="flex items-center space-x-2.5">
          {selectedTableNumber && activeView === 'waiter' ? (
            <button
              onClick={onBackToTables}
              className="flex items-center space-x-1 bg-[#00c896]/20 text-[#00c896] hover:bg-[#00c896]/30 px-3 py-1.5 rounded-xl text-xs font-black uppercase italic tracking-tight border border-[#00c896]/40 transition active:scale-95"
              title="Retour aux tables"
            >
              <span>← Tables</span>
            </button>
          ) : (
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#00c896] flex items-center justify-center text-slate-950 font-black shadow-lg shadow-[#00c896]/20">
                <Utensils className="w-5 h-5 text-slate-950" />
              </div>
              <div>
                <h1 className="text-xl font-black italic tracking-tighter uppercase text-[#00c896] leading-none">
                  Artigiano
                </h1>
                <p className="text-[9px] tracking-[0.2em] uppercase opacity-70 font-bold text-white -mt-0.5">
                  Service en Salle
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Waiter Switcher & Sync Indicator */}
        <div className="flex items-center space-x-2">
          {/* Live Sync Pulse */}
          <div className="hidden sm:flex items-center space-x-1.5 bg-white/5 px-2.5 py-1 rounded-full text-[11px] text-white/80 border border-white/10">
            <span className="w-2 h-2 rounded-full bg-[#00c896] animate-pulse"></span>
            <span className="font-bold text-[10px] uppercase tracking-wider">En direct</span>
          </div>

          {/* Waiter Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowWaiterDropdown(!showWaiterDropdown)}
              className="flex items-center space-x-2 bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-bold text-white transition"
            >
              <span className="text-sm">{currentWaiter.avatar}</span>
              <span className="font-extrabold text-white max-w-[80px] truncate">
                {currentWaiter.name}
              </span>
              <span className="text-[9px] bg-[#00c896]/20 text-[#00c896] font-black px-1.5 py-0.5 rounded uppercase">
                {currentWaiter.badge}
              </span>
            </button>

            {showWaiterDropdown && (
              <div className="absolute right-0 mt-2 w-52 bg-[#141414] rounded-2xl shadow-2xl border border-white/15 py-1 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-3.5 py-2 text-[10px] font-black text-white/40 uppercase tracking-widest border-b border-white/10">
                  Changer de Serveur
                </div>
                {WAITERS.map((w) => (
                  <button
                    key={w.id}
                    onClick={() => {
                      setCurrentWaiter(w);
                      setShowWaiterDropdown(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 text-xs flex items-center justify-between hover:bg-white/10 transition ${
                      currentWaiter.id === w.id ? 'bg-[#00c896]/20 text-[#00c896] font-black' : 'text-slate-200 font-semibold'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span>{w.avatar}</span>
                      <span>{w.name}</span>
                    </div>
                    <span className="text-[10px] text-white/50 font-bold">{w.badge}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mode Navigation Bar */}
      <div className="px-2 py-1.5 bg-[#080808] flex items-center justify-between border-t border-white/10">
        <div className="flex items-center space-x-1.5 w-full max-w-md mx-auto">
          {/* Staff Waiter App Tab */}
          <button
            onClick={() => setActiveView('waiter')}
            className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-black uppercase italic tracking-tight flex items-center justify-center space-x-1.5 transition ${
              activeView === 'waiter'
                ? 'bg-[#00c896] text-slate-950 shadow-md shadow-[#00c896]/20'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Prise Commande</span>
          </button>

          {/* Kitchen Display Screen Tab */}
          <button
            onClick={() => setActiveView('kitchen')}
            className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-black uppercase italic tracking-tight flex items-center justify-center space-x-1.5 transition ${
              activeView === 'kitchen'
                ? 'bg-[#00c896] text-slate-950 shadow-md shadow-[#00c896]/20'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <ChefHat className="w-3.5 h-3.5" />
            <span>Écran Cuisine</span>
          </button>

          {/* Split / Dual Screen view */}
          <button
            onClick={() => setActiveView('split')}
            className={`py-1.5 px-2.5 rounded-xl text-xs font-black uppercase italic tracking-tight flex items-center justify-center space-x-1 transition ${
              activeView === 'split'
                ? 'bg-[#00c896] text-slate-950 shadow-md shadow-[#00c896]/20'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
            title="Vue côte à côte pour tester la synchro"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">2 Écrans</span>
          </button>
        </div>

        {/* Demo Data Reset button */}
        <button
          onClick={onResetData}
          className="ml-2 text-white/40 hover:text-rose-400 p-1.5 rounded-lg hover:bg-white/5 transition"
          title="Réinitialiser les données démo"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
