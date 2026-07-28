import React, { useState } from 'react';
import { Search, Plus, Clock, ShoppingBag, Utensils, CheckCircle2, ChevronRight, AlertCircle } from 'lucide-react';
import { orderService } from '../services/orderService';
import { Order, Waiter } from '../types';

interface TableSelectionProps {
  onSelectTable: (tableNumber: number) => void;
  currentWaiter: Waiter;
  orders: Order[];
}

export const TableSelection: React.FC<TableSelectionProps> = ({
  onSelectTable,
  currentWaiter,
  orders,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'active' | 'available'>('all');

  const TOTAL_TABLES = 20;
  const tableNumbers = Array.from({ length: TOTAL_TABLES }, (_, i) => i + 1);

  // Quick stats
  const activeTablesCount = tableNumbers.filter(
    (tn) => orderService.getTableInfo(tn).hasActiveOrder
  ).length;

  const filteredTables = tableNumbers.filter((tableNum) => {
    const info = orderService.getTableInfo(tableNum);
    
    // Search filter
    if (searchQuery.trim() !== '') {
      if (!tableNum.toString().includes(searchQuery.trim())) {
        return false;
      }
    }

    // Tab filter
    if (filterMode === 'active') return info.hasActiveOrder;
    if (filterMode === 'available') return !info.hasActiveOrder;

    return true;
  });

  return (
    <div className="p-4 max-w-2xl mx-auto pb-24">
      {/* Waiter Banner */}
      <div className="bg-[#141414] text-white p-4 rounded-2xl mb-5 border border-white/10 flex items-center justify-between shadow-xl">
        <div className="flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#00c896]/20 border border-[#00c896]/40 flex items-center justify-center text-2xl shadow-inner">
            {currentWaiter.avatar}
          </div>
          <div>
            <div className="text-[10px] text-white/50 uppercase font-black tracking-widest">Serveur connecté</div>
            <div className="text-base font-black italic uppercase text-[#00c896] flex items-center space-x-2">
              <span>{currentWaiter.name}</span>
              <span className="text-[9px] bg-white/10 text-white/80 px-2 py-0.5 rounded-full font-bold not-italic">
                {currentWaiter.badge}
              </span>
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="text-[10px] text-white/50 font-black uppercase tracking-wider">Tables occupées</div>
          <div className="text-lg font-black italic text-white tracking-tight">
            <span className="text-[#00c896]">{activeTablesCount}</span> / {TOTAL_TABLES}
          </div>
        </div>
      </div>

      {/* Header & Filter Controls */}
      <div className="mb-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black italic tracking-tight uppercase text-white flex items-center space-x-2">
            <Utensils className="w-5 h-5 text-[#00c896]" />
            <span>Sélectionner une Table</span>
          </h2>
          <span className="text-xs font-black uppercase text-white/40 tracking-widest">1 à 20</span>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="number"
            placeholder="Rechercher N° de table (ex: 3, 12)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#141414] border border-white/15 rounded-xl text-sm font-semibold text-white placeholder-white/30 focus:outline-none focus:border-[#00c896] focus:ring-1 focus:ring-[#00c896] transition"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar pt-1">
          <button
            onClick={() => setFilterMode('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-tight transition ${
              filterMode === 'all'
                ? 'bg-[#00c896] text-slate-950 shadow-md shadow-[#00c896]/20'
                : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white border border-white/5'
            }`}
          >
            Toutes ({TOTAL_TABLES})
          </button>
          <button
            onClick={() => setFilterMode('active')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-tight flex items-center space-x-1.5 transition ${
              filterMode === 'active'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
            <span>Actives ({activeTablesCount})</span>
          </button>
          <button
            onClick={() => setFilterMode('available')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-tight transition ${
              filterMode === 'available'
                ? 'bg-white text-slate-950 font-black'
                : 'bg-white/5 text-white/60 hover:bg-white/10 border border-white/5'
            }`}
          >
            Disponibles ({TOTAL_TABLES - activeTablesCount})
          </button>
        </div>
      </div>

      {/* Grid of Tables - Large Tappable Phone Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {filteredTables.map((tableNum) => {
          const info = orderService.getTableInfo(tableNum);
          const hasActive = info.hasActiveOrder;

          // Status Badge details
          let cardBorder = 'border-white/10 bg-[#141414] hover:border-[#00c896] text-white';
          let badgeBg = 'bg-white/10 text-white/70';
          let statusText = 'Disponible';

          if (hasActive) {
            const isNew = info.lastOrderStatus === 'NEW';
            if (isNew) {
              cardBorder = 'border-amber-500/50 bg-amber-950/20 hover:border-amber-500';
              badgeBg = 'bg-amber-500 text-slate-950 font-black';
              statusText = 'Nouvelle';
            } else if (info.lastOrderStatus === 'PREPARING') {
              cardBorder = 'border-blue-500/50 bg-blue-950/20 hover:border-blue-500';
              badgeBg = 'bg-blue-500 text-slate-950 font-black';
              statusText = 'Préparation';
            } else if (info.lastOrderStatus === 'READY') {
              cardBorder = 'border-[#00c896]/70 bg-[#00c896]/10 hover:border-[#00c896] shadow-lg shadow-[#00c896]/10';
              badgeBg = 'bg-[#00c896] text-slate-950 font-black';
              statusText = 'Prêt !';
            }
          }

          return (
            <button
              key={tableNum}
              onClick={() => onSelectTable(tableNum)}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all active:scale-95 shadow-lg flex flex-col justify-between relative min-h-[120px] ${cardBorder}`}
            >
              {/* Header: Table Number & Badge */}
              <div className="flex items-start justify-between w-full">
                <div>
                  <span className="text-[10px] text-white/40 uppercase font-black tracking-widest block">Table</span>
                  <span className="text-3xl font-black italic tracking-tighter text-white leading-none">
                    #{tableNum < 10 ? `0${tableNum}` : tableNum}
                  </span>
                </div>

                {hasActive ? (
                  <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded-full flex items-center space-x-1 ${badgeBg}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-pulse"></span>
                    <span>{info.activeOrderCount} plat{info.activeOrderCount > 1 ? 's' : ''}</span>
                  </span>
                ) : (
                  <span className="text-[10px] uppercase font-black text-white/40 bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
                    Libre
                  </span>
                )}
              </div>

              {/* Bottom: Total Amount & Status or Quick Action */}
              <div className="mt-3 w-full border-t border-white/10 pt-2 flex items-center justify-between">
                {hasActive ? (
                  <div>
                    <div className="text-[9px] text-white/40 font-bold uppercase tracking-wider leading-none mb-0.5">Total</div>
                    <div className="text-sm font-black italic text-[#00c896]">
                      {info.totalPendingAmount.toFixed(2).replace('.', ',')} €
                    </div>
                  </div>
                ) : (
                  <div className="text-xs font-black uppercase italic text-[#00c896] flex items-center space-x-1">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nouvelle</span>
                  </div>
                )}

                <div className="w-7 h-7 rounded-xl bg-white/10 flex items-center justify-center text-white group-hover:bg-[#00c896] group-hover:text-slate-950 transition">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {filteredTables.length === 0 && (
        <div className="text-center py-12 bg-[#141414] rounded-2xl border border-dashed border-white/10">
          <AlertCircle className="w-8 h-8 text-white/40 mx-auto mb-2" />
          <p className="text-sm font-bold text-white">Aucune table ne correspond à la recherche</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setFilterMode('all');
            }}
            className="mt-2 text-xs text-[#00c896] hover:underline font-black uppercase tracking-wider"
          >
            Réinitialiser les filtres
          </button>
        </div>
      )}
    </div>
  );
};
