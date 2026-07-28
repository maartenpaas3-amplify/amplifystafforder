import React, { useState } from 'react';
import { Send, X, Trash2, Plus, Minus, MessageSquare, Utensils, AlertCircle, CheckCircle2 } from 'lucide-react';
import { SelectedOrderItem, Order } from '../types';

interface OrderReviewModalProps {
  tableNumber: number;
  serverName: string;
  selectedItems: SelectedOrderItem[];
  setSelectedItems: React.Dispatch<React.SetStateAction<SelectedOrderItem[]>>;
  onClose: () => void;
  onSendOrder: (generalNotes?: string) => void;
  existingOrders: Order[];
}

export const OrderReviewModal: React.FC<OrderReviewModalProps> = ({
  tableNumber,
  serverName,
  selectedItems,
  setSelectedItems,
  onClose,
  onSendOrder,
  existingOrders,
}) => {
  const [generalNotes, setGeneralNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalItemsCount = selectedItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const isFollowUp = existingOrders.length > 0;

  const handleUpdateQuantity = (itemId: string, delta: number) => {
    setSelectedItems((prev) =>
      prev
        .map((item) => {
          if (item.itemId === itemId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as SelectedOrderItem[]
    );
  };

  const handleRemoveItem = (itemId: string) => {
    setSelectedItems((prev) => prev.filter((i) => i.itemId !== itemId));
  };

  const handleSubmit = () => {
    if (selectedItems.length === 0 || isSubmitting) return;
    setIsSubmitting(true);
    onSendOrder(generalNotes.trim() || undefined);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-[#141414] text-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden border border-white/15 animate-in slide-in-from-bottom duration-200">
        {/* Header */}
        <div className="bg-[#080808] px-5 py-4 flex items-center justify-between border-b border-white/10">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-lg font-black italic uppercase tracking-tight text-white">Récapitulatif</span>
              <span className="text-[9px] bg-[#00c896] text-slate-950 font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                Sur Place
              </span>
            </div>
            <div className="text-xs text-white/50 font-bold uppercase tracking-wider mt-0.5">
              Table #{tableNumber < 10 ? `0${tableNumber}` : tableNumber} · Serveur: <span className="text-[#00c896] font-black">{serverName}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Follow-up Banner if adding to existing table order */}
        {isFollowUp && (
          <div className="bg-amber-500/10 text-amber-300 border-b border-amber-500/20 px-4 py-2.5 flex items-center space-x-2 text-xs font-black uppercase tracking-wide">
            <AlertCircle className="w-4 h-4 text-amber-400 flex-none" />
            <span>
              Suivi #{existingOrders.length + 1} (Sera notifié en cuisine comme un rajout)
            </span>
          </div>
        )}

        {/* Item List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 divide-y divide-white/10">
          {selectedItems.length === 0 ? (
            <div className="text-center py-12">
              <Utensils className="w-8 h-8 text-white/30 mx-auto mb-2" />
              <p className="text-sm font-bold text-white/60">Aucun article dans la commande</p>
            </div>
          ) : (
            selectedItems.map((item, index) => (
              <div key={`${item.itemId}-${index}`} className="pt-3.5 first:pt-0">
                <div className="flex items-start justify-between">
                  <div className="flex-1 pr-3">
                    <h4 className="text-base font-black italic text-white uppercase tracking-tight">{item.name}</h4>
                    <div className="text-sm font-black italic text-[#00c896] mt-0.5">
                      {(item.price * item.quantity).toFixed(2).replace('.', ',')} €
                      <span className="text-[10px] text-white/40 font-normal not-italic ml-1">
                        ({item.price.toFixed(2)} € / un.)
                      </span>
                    </div>

                    {/* Notes display */}
                    {(item.presetNotes || item.notes) && (
                      <div className="mt-1.5 bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2 py-1 rounded-lg text-[11px] font-semibold inline-block">
                        <span className="font-bold text-amber-400">Consigne: </span>
                        {item.presetNotes?.join(', ')} {item.notes ? `(${item.notes})` : ''}
                      </div>
                    )}
                  </div>

                  {/* Quantity & Delete Controls */}
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center space-x-1.5 bg-[#080808] border border-white/15 p-1 rounded-xl">
                      <button
                        onClick={() => handleUpdateQuantity(item.itemId, -1)}
                        className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-white hover:bg-white/20"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-black w-5 text-center text-[#00c896]">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleUpdateQuantity(item.itemId, 1)}
                        className="w-6 h-6 rounded-lg bg-[#00c896] text-slate-950 font-black flex items-center justify-center hover:bg-[#00c896]/90"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      onClick={() => handleRemoveItem(item.itemId)}
                      className="p-1.5 text-white/40 hover:text-rose-400 rounded-lg hover:bg-white/5"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}

          {/* Table General Note */}
          <div className="pt-4">
            <label className="text-xs font-black uppercase text-white/60 tracking-wider block mb-1.5">
              Consigne globale pour la table (optionnel)
            </label>
            <input
              type="text"
              placeholder="ex: Table VIP, servir rapidement..."
              value={generalNotes}
              onChange={(e) => setGeneralNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#080808] border border-white/15 rounded-xl text-xs font-semibold text-white placeholder-white/30 focus:outline-none focus:border-[#00c896]"
            />
          </div>
        </div>

        {/* Footer Summary & Primary Action */}
        <div className="p-4 bg-[#080808] border-t border-white/10">
          <div className="flex items-center justify-between mb-3.5 text-sm">
            <span className="text-white/60 font-black uppercase tracking-wider text-xs">Total ({totalItemsCount} articles)</span>
            <span className="text-xl font-black italic text-[#00c896]">
              {totalAmount.toFixed(2).replace('.', ',')} €
            </span>
          </div>

          <button
            onClick={handleSubmit}
            disabled={selectedItems.length === 0 || isSubmitting}
            className="w-full py-4 px-4 bg-[#00c896] hover:bg-[#00c896]/90 text-slate-950 font-black rounded-2xl shadow-xl shadow-[#00c896]/20 uppercase italic tracking-tight flex items-center justify-center space-x-2 transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            <Send className="w-4 h-4" />
            <span>Envoyer en cuisine</span>
          </button>
        </div>
      </div>
    </div>
  );
};
