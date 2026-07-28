import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { TableSelection } from './components/TableSelection';
import { MenuSelection } from './components/MenuSelection';
import { OrderReviewModal } from './components/OrderReviewModal';
import { ExistingTableOrderView } from './components/ExistingTableOrderView';
import { KitchenDisplayView } from './components/KitchenDisplayView';
import { DoubleWindowHelp } from './components/DoubleWindowHelp';
import { WAITERS } from './data/menu';
import { Order, SelectedOrderItem, Waiter } from './types';
import { orderService } from './services/orderService';
import { CheckCircle2 } from 'lucide-react';

export default function App() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeView, setActiveView] = useState<'waiter' | 'kitchen' | 'split'>('waiter');
  const [currentWaiter, setCurrentWaiter] = useState<Waiter>(WAITERS[0]);

  // Selected Table & Order Building State
  const [selectedTableNumber, setSelectedTableNumber] = useState<number | null>(null);
  const [selectedItems, setSelectedItems] = useState<SelectedOrderItem[]>([]);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isAddingFollowUp, setIsAddingFollowUp] = useState(false);

  // Success Notification Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Subscribe to real-time order service
  useEffect(() => {
    const unsubscribe = orderService.subscribe((updatedOrders) => {
      setOrders(updatedOrders);
    });
    return () => unsubscribe();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleSelectTable = (tableNumber: number) => {
    setSelectedTableNumber(tableNumber);
    setSelectedItems([]);
    setIsAddingFollowUp(false);
  };

  const handleBackToTables = () => {
    setSelectedTableNumber(null);
    setSelectedItems([]);
    setIsAddingFollowUp(false);
    setIsReviewModalOpen(false);
  };

  const handleSendOrder = async (generalNotes?: string) => {
    if (!selectedTableNumber || selectedItems.length === 0) return;

    const existingTableOrders = orders.filter(
      (o) => o.tableNumber === selectedTableNumber && o.status !== 'SERVED' && o.status !== 'CANCELLED'
    );

    const isFollowUp = existingTableOrders.length > 0;

    await orderService.addOrder({
      tableNumber: selectedTableNumber,
      serverName: currentWaiter.name,
      items: selectedItems,
      isFollowUp,
      notes: generalNotes,
    });

    showToast(`Commande de la Table #${selectedTableNumber} envoyée en cuisine !`);

    // Reset and return to Table Selection screen as required by prompt
    setSelectedTableNumber(null);
    setSelectedItems([]);
    setIsReviewModalOpen(false);
    setIsAddingFollowUp(false);
  };

  const handleCloseTable = async (tableNumber: number) => {
    await orderService.clearTableOrders(tableNumber);
    showToast(`Table #${tableNumber} soldée et libérée.`);
    handleBackToTables();
  };

  const handleResetData = () => {
    orderService.resetDemoData();
    showToast('Données démo réinitialisées.');
  };

  // Check if current selected table has existing active orders
  const existingOrdersForSelectedTable = selectedTableNumber
    ? orders.filter(
        (o) => o.tableNumber === selectedTableNumber && o.status !== 'SERVED' && o.status !== 'CANCELLED'
      )
    : [];

  const tableHasExistingOrders = existingOrdersForSelectedTable.length > 0;

  return (
    <div className="min-h-screen bg-[#0c0c0c] font-sans text-white antialiased selection:bg-[#00c896] selection:text-slate-950">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#141414] text-white px-5 py-3 rounded-2xl shadow-2xl border border-[#00c896] flex items-center space-x-2 text-xs font-black uppercase italic tracking-tight animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 text-[#00c896]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main App Layout */}
      {activeView === 'split' ? (
        /* Split Dual-Screen Mode for Testing Sync */
        <div className="flex flex-col h-screen overflow-hidden">
          <Navbar
            activeView={activeView}
            setActiveView={setActiveView}
            currentWaiter={currentWaiter}
            setCurrentWaiter={setCurrentWaiter}
            onResetData={handleResetData}
            selectedTableNumber={selectedTableNumber}
            onBackToTables={handleBackToTables}
          />
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/10 overflow-hidden bg-[#0c0c0c]">
            {/* Left: Mobile Waiter App Simulator */}
            <div className="overflow-y-auto bg-[#0c0c0c] p-2 sm:p-4 border-r border-white/10">
              <div className="max-w-sm mx-auto bg-[#141414] rounded-3xl shadow-2xl border border-white/15 overflow-hidden min-h-[600px]">
                <div className="bg-[#080808] text-white px-3 py-2.5 text-center text-xs font-black uppercase tracking-wider flex items-center justify-between border-b border-white/10">
                  <span>📱 App Mobile Serveur</span>
                  <span className="text-[9px] bg-[#00c896] text-slate-950 font-black px-2 py-0.5 rounded-full">
                    Artigiano
                  </span>
                </div>
                {selectedTableNumber === null ? (
                  <TableSelection
                    onSelectTable={handleSelectTable}
                    currentWaiter={currentWaiter}
                    orders={orders}
                  />
                ) : tableHasExistingOrders && !isAddingFollowUp ? (
                  <ExistingTableOrderView
                    tableNumber={selectedTableNumber}
                    orders={orders}
                    onStartFollowUpOrder={() => setIsAddingFollowUp(true)}
                    onCloseTable={() => handleCloseTable(selectedTableNumber)}
                    onBack={handleBackToTables}
                  />
                ) : (
                  <MenuSelection
                    tableNumber={selectedTableNumber}
                    onBack={handleBackToTables}
                    selectedItems={selectedItems}
                    setSelectedItems={setSelectedItems}
                    onOpenReview={() => setIsReviewModalOpen(true)}
                    existingOrders={existingOrdersForSelectedTable}
                  />
                )}
              </div>
            </div>

            {/* Right: Kitchen Display Screen */}
            <div className="overflow-y-auto bg-[#0c0c0c] p-2 sm:p-4">
              <KitchenDisplayView orders={orders} onResetData={handleResetData} />
            </div>
          </div>
        </div>
      ) : (
        /* Standard Single Screen Views */
        <div className="min-h-screen flex flex-col bg-[#0c0c0c]">
          <Navbar
            activeView={activeView}
            setActiveView={setActiveView}
            currentWaiter={currentWaiter}
            setCurrentWaiter={setCurrentWaiter}
            onResetData={handleResetData}
            selectedTableNumber={selectedTableNumber}
            onBackToTables={handleBackToTables}
          />

          <main className="flex-1 bg-[#0c0c0c]">
            {activeView === 'kitchen' ? (
              <KitchenDisplayView orders={orders} onResetData={handleResetData} />
            ) : (
              /* Waiter Mobile Application */
              <div className="bg-[#0c0c0c] min-h-[calc(100vh-80px)]">
                {/* Help tip banner on table selection */}
                {selectedTableNumber === null && (
                  <div className="p-3 max-w-lg mx-auto pb-0">
                    <DoubleWindowHelp />
                  </div>
                )}

                {selectedTableNumber === null ? (
                  <TableSelection
                    onSelectTable={handleSelectTable}
                    currentWaiter={currentWaiter}
                    orders={orders}
                  />
                ) : tableHasExistingOrders && !isAddingFollowUp ? (
                  <ExistingTableOrderView
                    tableNumber={selectedTableNumber}
                    orders={orders}
                    onStartFollowUpOrder={() => setIsAddingFollowUp(true)}
                    onCloseTable={() => handleCloseTable(selectedTableNumber)}
                    onBack={handleBackToTables}
                  />
                ) : (
                  <MenuSelection
                    tableNumber={selectedTableNumber}
                    onBack={handleBackToTables}
                    selectedItems={selectedItems}
                    setSelectedItems={setSelectedItems}
                    onOpenReview={() => setIsReviewModalOpen(true)}
                    existingOrders={existingOrdersForSelectedTable}
                  />
                )}
              </div>
            )}
          </main>
        </div>
      )}

      {/* Review Modal */}
      {isReviewModalOpen && selectedTableNumber !== null && (
        <OrderReviewModal
          tableNumber={selectedTableNumber}
          serverName={currentWaiter.name}
          selectedItems={selectedItems}
          setSelectedItems={setSelectedItems}
          onClose={() => setIsReviewModalOpen(false)}
          onSendOrder={handleSendOrder}
          existingOrders={existingOrdersForSelectedTable}
        />
      )}
    </div>
  );
}
