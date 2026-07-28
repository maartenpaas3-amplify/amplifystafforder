import React, { useState } from 'react';
import {
  UtensilsCrossed,
  Salad,
  Beef,
  Cake,
  Wine,
  Plus,
  Minus,
  MessageSquare,
  ChevronLeft,
  ShoppingBag,
  Sparkles,
  Check,
  X,
  PlusCircle,
  Clock,
  History,
} from 'lucide-react';
import { CATEGORIES, MENU_ITEMS, PRESET_NOTES } from '../data/menu';
import { CategoryId, MenuItem, SelectedOrderItem, Order } from '../types';

interface MenuSelectionProps {
  tableNumber: number;
  onBack: () => void;
  selectedItems: SelectedOrderItem[];
  setSelectedItems: React.Dispatch<React.SetStateAction<SelectedOrderItem[]>>;
  onOpenReview: () => void;
  existingOrders: Order[];
}

export const MenuSelection: React.FC<MenuSelectionProps> = ({
  tableNumber,
  onBack,
  selectedItems,
  setSelectedItems,
  onOpenReview,
  existingOrders,
}) => {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('entrees');
  const [noteModalItem, setNoteModalItem] = useState<MenuItem | null>(null);
  const [customNoteText, setCustomNoteText] = useState('');
  const [selectedPresetNotes, setSelectedPresetNotes] = useState<string[]>([]);

  // Calculate totals
  const totalItemsCount = selectedItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const isFollowUp = existingOrders.length > 0;

  // Add / Increment Item
  const handleAddItem = (menuItem: MenuItem) => {
    setSelectedItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.itemId === menuItem.id && !i.notes && (!i.presetNotes || i.presetNotes.length === 0));
      if (existingIndex !== -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + 1,
        };
        return updated;
      } else {
        return [
          ...prev,
          {
            itemId: menuItem.id,
            name: menuItem.name,
            price: menuItem.price,
            quantity: 1,
            categoryId: menuItem.categoryId,
          },
        ];
      }
    });
  };

  // Decrement Item
  const handleRemoveItem = (itemId: string) => {
    setSelectedItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.itemId === itemId);
      if (existingIndex !== -1) {
        const updated = [...prev];
        if (updated[existingIndex].quantity > 1) {
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity - 1,
          };
          return updated;
        } else {
          return updated.filter((_, idx) => idx !== existingIndex);
        }
      }
      return prev;
    });
  };

  // Open Note Modal for item
  const handleOpenNoteModal = (menuItem: MenuItem) => {
    setNoteModalItem(menuItem);
    // Find existing notes for this item if any
    const existing = selectedItems.find((i) => i.itemId === menuItem.id);
    if (existing) {
      setCustomNoteText(existing.notes || '');
      setSelectedPresetNotes(existing.presetNotes || []);
    } else {
      setCustomNoteText('');
      setSelectedPresetNotes([]);
    }
  };

  // Save Note to item
  const handleSaveNote = () => {
    if (!noteModalItem) return;

    setSelectedItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.itemId === noteModalItem.id);
      if (existingIndex !== -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          notes: customNoteText.trim() || undefined,
          presetNotes: selectedPresetNotes.length > 0 ? selectedPresetNotes : undefined,
        };
        return updated;
      } else {
        // If item wasn't in cart yet, add it with quantity 1
        return [
          ...prev,
          {
            itemId: noteModalItem.id,
            name: noteModalItem.name,
            price: noteModalItem.price,
            quantity: 1,
            categoryId: noteModalItem.categoryId,
            notes: customNoteText.trim() || undefined,
            presetNotes: selectedPresetNotes.length > 0 ? selectedPresetNotes : undefined,
          },
        ];
      }
    });

    setNoteModalItem(null);
    setCustomNoteText('');
    setSelectedPresetNotes([]);
  };

  // Preset note chips options based on current category
  const availablePresets = [
    ...(PRESET_NOTES[activeCategory] || []),
    ...PRESET_NOTES['general'],
  ];

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Salad':
        return <Salad className="w-4 h-4" />;
      case 'UtensilsCrossed':
        return <UtensilsCrossed className="w-4 h-4" />;
      case 'Beef':
        return <Beef className="w-4 h-4" />;
      case 'Cake':
        return <Cake className="w-4 h-4" />;
      case 'Wine':
        return <Wine className="w-4 h-4" />;
      default:
        return <UtensilsCrossed className="w-4 h-4" />;
    }
  };

  const filteredMenuItems = MENU_ITEMS.filter((item) => item.categoryId === activeCategory);

  return (
    <div className="max-w-2xl mx-auto pb-32 min-h-screen bg-[#0c0c0c] text-white">
      {/* Top Header Bar */}
      <div className="bg-[#141414] px-4 py-3 border-b border-white/10 sticky top-[53px] z-20 shadow-xl flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-1 text-[#00c896] hover:bg-[#00c896]/10 px-3 py-1.5 rounded-xl text-xs font-black uppercase italic tracking-tight border border-[#00c896]/30 transition"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Tables</span>
        </button>

        <div className="text-center">
          <div className="flex items-center justify-center space-x-2">
            <span className="text-base font-black italic tracking-tight uppercase text-white">Table #{tableNumber < 10 ? `0${tableNumber}` : tableNumber}</span>
            <span className="text-[9px] bg-[#00c896]/20 text-[#00c896] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
              Sur Place
            </span>
          </div>
          {isFollowUp && (
            <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider flex items-center justify-center space-x-1 mt-0.5">
              <PlusCircle className="w-3 h-3 text-amber-400" />
              <span>Rajout #{existingOrders.length + 1}</span>
            </span>
          )}
        </div>

        <div className="text-right">
          <span className="text-sm font-black italic text-[#00c896]">
            {totalAmount.toFixed(2).replace('.', ',')} €
          </span>
        </div>
      </div>

      {/* Category Tabs Bar - Optimized for mobile scroll */}
      <div className="bg-[#101010] px-3 py-2 border-b border-white/10 sticky top-[106px] z-10 shadow-md">
        <div className="flex space-x-2 overflow-x-auto no-scrollbar py-0.5">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex-none px-3.5 py-2 rounded-xl text-xs font-black uppercase italic tracking-tight flex items-center space-x-2 transition whitespace-nowrap active:scale-95 ${
                  isActive
                    ? 'bg-[#00c896] text-slate-950 shadow-lg shadow-[#00c896]/20'
                    : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white border border-white/5'
                }`}
              >
                {getCategoryIcon(cat.icon)}
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Dishes List */}
      <div className="p-4 space-y-3.5">
        <div className="text-xs font-black uppercase italic text-white/40 tracking-widest px-1">
          {CATEGORIES.find((c) => c.id === activeCategory)?.name} ({filteredMenuItems.length})
        </div>

        {filteredMenuItems.map((item) => {
          // Find selected quantities and notes for this item
          const selectedForThisItem = selectedItems.filter((i) => i.itemId === item.id);
          const totalQty = selectedForThisItem.reduce((sum, i) => sum + i.quantity, 0);
          const hasNotes = selectedForThisItem.some(
            (i) => (i.notes && i.notes.length > 0) || (i.presetNotes && i.presetNotes.length > 0)
          );

          return (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border transition-all bg-[#141414] shadow-lg ${
                totalQty > 0 ? 'border-[#00c896] bg-[#00c896]/10' : 'border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 pr-3">
                  <div className="flex items-center space-x-2">
                    <h3 className="text-base font-black text-white italic tracking-tight">{item.name}</h3>
                    {item.popular && (
                      <span className="text-[9px] bg-amber-500 text-slate-950 font-black px-1.5 py-0.5 rounded uppercase tracking-wider">
                        ★ Top
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-white/60 mt-1 line-clamp-2 leading-relaxed font-normal">
                    {item.description}
                  </p>
                  <div className="text-base font-black italic text-[#00c896] mt-2">
                    {item.price.toFixed(2).replace('.', ',')} €
                  </div>
                </div>

                {/* Quick Add / Quantity Controls */}
                <div className="flex flex-col items-end space-y-2">
                  {totalQty === 0 ? (
                    <button
                      onClick={() => handleAddItem(item)}
                      className="bg-[#00c896] hover:bg-[#00c896]/90 text-slate-950 font-black px-3.5 py-2.5 rounded-xl text-xs uppercase italic tracking-tight flex items-center space-x-1.5 shadow-lg shadow-[#00c896]/20 active:scale-95 transition"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Ajouter</span>
                    </button>
                  ) : (
                    <div className="flex items-center space-x-1.5 bg-[#080808] border border-white/15 text-white rounded-xl p-1 shadow-lg">
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white active:scale-90 transition"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-black w-6 text-center text-[#00c896]">
                        {totalQty}
                      </span>
                      <button
                        onClick={() => handleAddItem(item)}
                        className="w-7 h-7 rounded-lg bg-[#00c896] hover:bg-[#00c896]/90 flex items-center justify-center text-slate-950 font-black active:scale-90 transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Button for Item Consignes / Notes */}
                  <button
                    onClick={() => handleOpenNoteModal(item)}
                    className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg border flex items-center space-x-1 transition ${
                      hasNotes
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                        : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <MessageSquare className="w-3 h-3" />
                    <span>{hasNotes ? 'Consigne ★' : 'Consigne'}</span>
                  </button>
                </div>
              </div>

              {/* Render Attached Notes if present */}
              {hasNotes && (
                <div className="mt-3 pt-2 border-t border-white/10 flex flex-wrap gap-1.5 text-[10px]">
                  {selectedForThisItem.map(
                    (st, idx) =>
                      (st.notes || (st.presetNotes && st.presetNotes.length > 0)) && (
                        <div
                          key={idx}
                          className="bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-md font-semibold"
                        >
                          <span className="font-bold mr-1 text-amber-400">Note:</span>
                          {st.presetNotes?.join(', ')} {st.notes ? `(${st.notes})` : ''}
                        </div>
                      )
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Note Drawer / Modal */}
      {noteModalItem && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-end justify-center p-0 sm:p-4">
          <div className="bg-[#141414] text-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl p-5 border border-white/15 shadow-2xl animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <div>
                <span className="text-[10px] uppercase font-black tracking-widest text-[#00c896]">
                  Consigne Cuisine
                </span>
                <h3 className="text-lg font-black italic uppercase text-white">{noteModalItem.name}</h3>
              </div>
              <button
                onClick={() => setNoteModalItem(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Preset Chips */}
            <div className="mb-4">
              <label className="text-xs font-black uppercase text-white/60 tracking-wider block mb-2">
                Options rapides (toucher pour cocher)
              </label>
              <div className="flex flex-wrap gap-2">
                {availablePresets.map((preset) => {
                  const isSelected = selectedPresetNotes.includes(preset);
                  return (
                    <button
                      key={preset}
                      onClick={() => {
                        if (isSelected) {
                          setSelectedPresetNotes(selectedPresetNotes.filter((p) => p !== preset));
                        } else {
                          setSelectedPresetNotes([...selectedPresetNotes, preset]);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-tight border transition active:scale-95 flex items-center space-x-1.5 ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                          : 'bg-white/5 text-white/80 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                      <span>{preset}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Instructions Input */}
            <div className="mb-5">
              <label className="text-xs font-black uppercase text-white/60 tracking-wider block mb-1.5">
                Instruction spécifique pour le chef
              </label>
              <input
                type="text"
                placeholder="ex: cuisson saignante, sans poivre..."
                value={customNoteText}
                onChange={(e) => setCustomNoteText(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#080808] border border-white/15 rounded-xl text-sm font-semibold text-white placeholder-white/30 focus:outline-none focus:border-[#00c896]"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2.5 pt-3 border-t border-white/10">
              <button
                onClick={() => setNoteModalItem(null)}
                className="flex-1 py-3 rounded-xl border border-white/15 text-xs font-black uppercase text-white/70 hover:bg-white/10"
              >
                Annuler
              </button>
              <button
                onClick={handleSaveNote}
                className="flex-1 py-3 rounded-xl bg-[#00c896] text-slate-950 text-xs font-black uppercase italic tracking-tight hover:bg-[#00c896]/90 shadow-lg shadow-[#00c896]/20"
              >
                Enregistrer la consigne
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Running Order Bar */}
      {selectedItems.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 p-3.5 bg-[#080808] border-t border-white/15 shadow-2xl">
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <div className="text-white">
              <div className="text-[10px] text-white/50 font-black uppercase tracking-wider flex items-center space-x-1">
                <ShoppingBag className="w-3.5 h-3.5 text-[#00c896]" />
                <span>Table #{tableNumber < 10 ? `0${tableNumber}` : tableNumber} · {totalItemsCount} article{totalItemsCount > 1 ? 's' : ''}</span>
              </div>
              <div className="text-xl font-black italic text-[#00c896]">
                {totalAmount.toFixed(2).replace('.', ',')} €
              </div>
            </div>

            <button
              onClick={onOpenReview}
              className="bg-[#00c896] hover:bg-[#00c896]/90 text-slate-950 font-black px-5 py-3 rounded-2xl text-xs uppercase italic tracking-tight shadow-lg shadow-[#00c896]/25 flex items-center space-x-2.5 active:scale-95 transition"
            >
              <span>Voir l'addition & Envoyer</span>
              <span className="bg-slate-950 text-[#00c896] text-xs font-black px-2 py-0.5 rounded-full">
                {totalItemsCount}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
