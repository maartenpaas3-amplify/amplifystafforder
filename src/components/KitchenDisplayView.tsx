import React, { useState, useEffect } from 'react';
import { ChefHat, Clock, CheckCircle2, AlertCircle, Bell, RefreshCw, Volume2, VolumeX, Sparkles, Filter } from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { orderService } from '../services/orderService';
import { audioService } from '../services/audioService';

interface KitchenDisplayViewProps {
  orders: Order[];
  onResetData: () => void;
}

export const KitchenDisplayView: React.FC<KitchenDisplayViewProps> = ({ orders, onResetData }) => {
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'NEW' | 'PREPARING' | 'READY'>('ALL');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [, setTick] = useState(0);

  // Re-render elapsed time every 10s
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 10000);
    return () => clearInterval(timer);
  }, []);

  const handleUpdateStatus = (orderId: string, newStatus: OrderStatus) => {
    orderService.updateOrderStatus(orderId, newStatus);
    if (soundEnabled && newStatus === 'READY') {
      audioService.playKitchenBellSound();
    }
  };

  const getElapsedTime = (isoString: string) => {
    const elapsedMinutes = Math.floor((Date.now() - new Date(isoString).getTime()) / 60000);
    if (elapsedMinutes < 1) return 'À l\'instant';
    if (elapsedMinutes === 1) return 'il y a 1 min';
    return `il y a ${elapsedMinutes} min`;
  };

  // Active kitchen orders (excluding already served)
  const kitchenOrders = orders.filter((o) => o.status !== 'SERVED' && o.status !== 'CANCELLED');

  const filteredOrders = kitchenOrders.filter((o) => {
    if (activeFilter === 'ALL') return true;
    return o.status === activeFilter;
  });

  const newCount = kitchenOrders.filter((o) => o.status === 'NEW').length;
  const prepCount = kitchenOrders.filter((o) => o.status === 'PREPARING').length;
  const readyCount = kitchenOrders.filter((o) => o.status === 'READY').length;

  return (
    <div className="bg-[#0c0c0c] text-white min-h-screen p-4 sm:p-6 pb-24">
      {/* Top KDS Header */}
      <div className="bg-[#141414] border border-white/10 rounded-2xl p-4 sm:p-5 mb-5 flex flex-wrap items-center justify-between gap-3 shadow-xl max-w-7xl mx-auto">
        <div className="flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#00c896]/20 border border-[#00c896]/40 flex items-center justify-center text-[#00c896] shadow-inner">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black italic uppercase tracking-tight text-white flex items-center space-x-2">
              <span>Écran Cuisine (KDS)</span>
              <span className="text-[10px] bg-[#00c896]/20 text-[#00c896] border border-[#00c896]/40 px-2.5 py-0.5 rounded-full font-black not-italic uppercase tracking-widest">
                Artigiano
              </span>
            </h2>
            <p className="text-xs text-white/50 font-semibold mt-0.5">
              Commandes reçues en direct des téléphones des serveurs
            </p>
          </div>
        </div>

        {/* Audio Toggle & Quick Actions */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              if (!soundEnabled) audioService.playKitchenBellSound();
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase italic tracking-tight flex items-center space-x-1.5 border transition ${
              soundEnabled
                ? 'bg-[#00c896]/20 text-[#00c896] border-[#00c896]/40 shadow-lg shadow-[#00c896]/10'
                : 'bg-white/5 text-white/50 border-white/10'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{soundEnabled ? 'Son : Actif' : 'Son : Muet'}</span>
          </button>

          <button
            onClick={onResetData}
            className="p-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 text-xs transition"
            title="Réinitialiser les données"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Tabs / Status Columns */}
      <div className="flex items-center space-x-2 mb-6 overflow-x-auto no-scrollbar pb-1 max-w-7xl mx-auto">
        <button
          onClick={() => setActiveFilter('ALL')}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase italic tracking-tight transition flex items-center space-x-1.5 ${
            activeFilter === 'ALL'
              ? 'bg-[#00c896] text-slate-950 shadow-lg shadow-[#00c896]/20'
              : 'bg-[#141414] text-white/60 hover:text-white border border-white/10'
          }`}
        >
          <span>Toutes ({kitchenOrders.length})</span>
        </button>

        <button
          onClick={() => setActiveFilter('NEW')}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase italic tracking-tight transition flex items-center space-x-1.5 ${
            activeFilter === 'NEW'
              ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
              : 'bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
          <span>Nouvelles ({newCount})</span>
        </button>

        <button
          onClick={() => setActiveFilter('PREPARING')}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase italic tracking-tight transition flex items-center space-x-1.5 ${
            activeFilter === 'PREPARING'
              ? 'bg-blue-500 text-slate-950 shadow-lg shadow-blue-500/20'
              : 'bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20'
          }`}
        >
          <span>En Préparation ({prepCount})</span>
        </button>

        <button
          onClick={() => setActiveFilter('READY')}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase italic tracking-tight transition flex items-center space-x-1.5 ${
            activeFilter === 'READY'
              ? 'bg-[#00c896] text-slate-950 shadow-lg shadow-[#00c896]/20'
              : 'bg-[#00c896]/10 text-[#00c896] border border-[#00c896]/20 hover:bg-[#00c896]/20'
          }`}
        >
          <span>Prêt à servir ({readyCount})</span>
        </button>
      </div>

      {/* Order Cards Grid */}
      {filteredOrders.length === 0 ? (
        <div className="text-center py-20 bg-[#141414] rounded-3xl border border-dashed border-white/10 max-w-7xl mx-auto">
          <ChefHat className="w-12 h-12 text-white/30 mx-auto mb-3" />
          <p className="text-base font-black italic uppercase text-white">Aucune commande dans cette catégorie</p>
          <p className="text-xs text-white/50 mt-1 font-semibold">
            Les nouvelles commandes envoyées par les serveurs apparaîtront ici automatiquement.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-7xl mx-auto">
          {filteredOrders.map((order) => {
            const isNew = order.status === 'NEW';
            const isPrep = order.status === 'PREPARING';
            const isReady = order.status === 'READY';

            let cardBorder = 'border-white/10 bg-[#141414]';
            let headerBg = 'bg-[#080808]';

            if (isNew) {
              cardBorder = 'border-amber-500/80 bg-[#141414] shadow-amber-500/10 shadow-2xl';
              headerBg = 'bg-amber-950/40 border-b border-amber-500/30';
            } else if (isPrep) {
              cardBorder = 'border-blue-500/80 bg-[#141414] shadow-blue-500/10 shadow-2xl';
              headerBg = 'bg-blue-950/40 border-b border-blue-500/30';
            } else if (isReady) {
              cardBorder = 'border-[#00c896] bg-[#141414] shadow-[#00c896]/15 shadow-2xl';
              headerBg = 'bg-[#00c896]/15 border-b border-[#00c896]/30';
            }

            return (
              <div
                key={order.id}
                className={`rounded-2xl border-2 overflow-hidden flex flex-col justify-between transition-all ${cardBorder}`}
              >
                {/* Order Header */}
                <div className={`p-4 ${headerBg}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-black italic uppercase text-white">Table #{order.tableNumber < 10 ? `0${order.tableNumber}` : order.tableNumber}</span>
                      <span className="bg-[#00c896] text-slate-950 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                        Sur Place
                      </span>
                    </div>

                    <span className="text-xs font-black uppercase text-white/80 flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      <span>{getElapsedTime(order.createdAt)}</span>
                    </span>
                  </div>

                  {/* Follow-up / Rajout Tag */}
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/10 text-xs">
                    <span className="text-white/60 font-semibold">
                      Serveur : <span className="text-white font-black">{order.serverName}</span>
                    </span>

                    {order.isFollowUp && (
                      <span className="bg-amber-500 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded-full uppercase italic animate-pulse">
                        ⚡ RAJOUT #{order.followUpIndex || 2}
                      </span>
                    )}
                  </div>
                </div>

                {/* Items List */}
                <div className="p-4 flex-1 space-y-3.5 divide-y divide-white/10">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="pt-3 first:pt-0">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <span className="w-8 h-8 rounded-xl bg-[#00c896]/20 border border-[#00c896]/40 text-[#00c896] font-black text-base flex items-center justify-center flex-none">
                            {item.quantity}
                          </span>
                          <div>
                            <div className="text-base font-black italic uppercase text-white leading-tight">
                              {item.name}
                            </div>

                            {/* Prominent Notes */}
                            {(item.presetNotes || item.notes) && (
                              <div className="mt-1.5 bg-amber-500 text-slate-950 font-black text-xs px-2.5 py-1 rounded-xl inline-block shadow-md">
                                ⚠ {item.presetNotes?.join(', ')} {item.notes ? `(${item.notes})` : ''}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* General Table Note */}
                  {order.notes && (
                    <div className="pt-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 p-2.5 rounded-xl font-semibold">
                      <span className="font-black text-amber-400 uppercase">Note table : </span> {order.notes}
                    </div>
                  )}
                </div>

                {/* Status Action Buttons */}
                <div className="p-3.5 bg-[#080808] border-t border-white/10 flex items-center space-x-2">
                  {isNew && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'PREPARING')}
                      className="w-full py-3 bg-blue-500 hover:bg-blue-400 text-slate-950 font-black text-xs uppercase italic tracking-tight rounded-xl shadow-lg flex items-center justify-center space-x-2 transition active:scale-95"
                    >
                      <ChefHat className="w-4 h-4" />
                      <span>Commencer la préparation</span>
                    </button>
                  )}

                  {isPrep && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'READY')}
                      className="w-full py-3 bg-[#00c896] hover:bg-[#00c896]/90 text-slate-950 font-black text-xs uppercase italic tracking-tight rounded-xl shadow-lg shadow-[#00c896]/20 flex items-center justify-center space-x-2 transition active:scale-95"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Marquer Prêt à Servir</span>
                    </button>
                  )}

                  {isReady && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'SERVED')}
                      className="w-full py-3 bg-white/10 hover:bg-white/20 text-white font-black text-xs uppercase tracking-wider rounded-xl border border-white/10 flex items-center justify-center space-x-2 transition"
                    >
                      <span>Archiver / Servi</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
