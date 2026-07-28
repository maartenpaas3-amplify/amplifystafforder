import React from 'react';
import { ChevronLeft, Plus, CheckCircle2, Clock, ChefHat, Receipt, AlertCircle, Utensils } from 'lucide-react';
import { Order } from '../types';

interface ExistingTableOrderViewProps {
  tableNumber: number;
  orders: Order[];
  onStartFollowUpOrder: () => void;
  onCloseTable: () => void;
  onBack: () => void;
}

export const ExistingTableOrderView: React.FC<ExistingTableOrderViewProps> = ({
  tableNumber,
  orders,
  onStartFollowUpOrder,
  onCloseTable,
  onBack,
}) => {
  const activeOrders = orders.filter(
    (o) => o.tableNumber === tableNumber && o.status !== 'SERVED' && o.status !== 'CANCELLED'
  );

  const grandTotal = activeOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'NEW':
        return (
          <span className="bg-amber-500 text-slate-950 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-pulse"></span>
            <span>En cuisine</span>
          </span>
        );
      case 'PREPARING':
        return (
          <span className="bg-blue-500 text-slate-950 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center space-x-1">
            <ChefHat className="w-3 h-3 text-slate-950" />
            <span>Préparation</span>
          </span>
        );
      case 'READY':
        return (
          <span className="bg-[#00c896] text-slate-950 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center space-x-1">
            <CheckCircle2 className="w-3 h-3 text-slate-950" />
            <span>Prêt à servir</span>
          </span>
        );
      default:
        return (
          <span className="bg-white/10 text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
            En cours
          </span>
        );
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 pb-28 text-white">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onBack}
          className="flex items-center space-x-1 text-[#00c896] hover:bg-[#00c896]/10 px-3 py-1.5 rounded-xl text-xs font-black uppercase italic tracking-tight border border-[#00c896]/30 transition"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Retour aux tables</span>
        </button>

        <span className="text-[9px] bg-[#00c896]/20 text-[#00c896] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
          Sur Place
        </span>
      </div>

      {/* Main Table Banner */}
      <div className="bg-[#141414] text-white p-5 rounded-2xl mb-4 shadow-xl border border-white/10">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] text-white/50 uppercase font-black tracking-widest block">Commande active</span>
            <h2 className="text-3xl font-black italic tracking-tight uppercase text-white">Table #{tableNumber < 10 ? `0${tableNumber}` : tableNumber}</h2>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-white/50 uppercase font-black tracking-widest">Addition</div>
            <div className="text-2xl font-black italic text-[#00c896]">
              {grandTotal.toFixed(2).replace('.', ',')} €
            </div>
          </div>
        </div>
      </div>

      {/* Prominent Action Button: Add Follow-up items */}
      <button
        onClick={onStartFollowUpOrder}
        className="w-full py-4 px-4 bg-[#00c896] hover:bg-[#00c896]/90 text-slate-950 font-black rounded-2xl shadow-xl shadow-[#00c896]/20 uppercase italic tracking-tight flex items-center justify-center space-x-2.5 mb-6 active:scale-95 transition"
      >
        <Plus className="w-5 h-5" />
        <span className="text-sm">Ajouter des articles à la Table #{tableNumber}</span>
      </button>

      {/* List of Sent Orders for this Table */}
      <div className="space-y-3.5 mb-6">
        <div className="text-xs font-black uppercase italic text-white/40 tracking-widest px-1">
          Commandes déjà envoyées en cuisine ({activeOrders.length})
        </div>

        {activeOrders.map((order, idx) => (
          <div
            key={order.id}
            className="bg-[#141414] rounded-2xl p-4 border border-white/10 shadow-lg relative overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-black text-white italic uppercase">{order.id}</span>
                {order.isFollowUp && (
                  <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[9px] font-black uppercase px-2 py-0.5 rounded-full">
                    Rajout #{order.followUpIndex || idx + 1}
                  </span>
                )}
              </div>
              <div>{getStatusBadge(order.status)}</div>
            </div>

            {/* Items */}
            <div className="space-y-2.5 mb-3">
              {order.items.map((item, iIdx) => (
                <div key={iIdx} className="flex items-start justify-between text-xs">
                  <div className="flex items-start space-x-2">
                    <span className="font-black italic text-[#00c896] min-w-[20px]">
                      {item.quantity}x
                    </span>
                    <div>
                      <span className="font-bold text-white uppercase italic">{item.name}</span>
                      {(item.presetNotes || item.notes) && (
                        <div className="text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded mt-0.5">
                          Note: {item.presetNotes?.join(', ')} {item.notes ? `(${item.notes})` : ''}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className="font-black text-white italic">
                    {(item.price * item.quantity).toFixed(2).replace('.', ',')} €
                  </span>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="text-[10px] text-white/40 font-bold uppercase tracking-wider flex items-center justify-between pt-2 border-t border-white/10">
              <span>Envoyé par {order.serverName}</span>
              <span className="flex items-center space-x-1">
                <Clock className="w-3 h-3 text-white/40" />
                <span>
                  {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Settle / Clear Table Button */}
      <div className="pt-2 border-t border-white/10">
        <button
          onClick={onCloseTable}
          className="w-full py-3.5 px-4 bg-white/5 hover:bg-white/10 text-white font-black uppercase tracking-wider rounded-xl text-xs flex items-center justify-center space-x-2 border border-white/10 transition"
        >
          <Receipt className="w-4 h-4 text-white/60" />
          <span>Solder l'addition & Libérer la table #{tableNumber}</span>
        </button>
      </div>
    </div>
  );
};
