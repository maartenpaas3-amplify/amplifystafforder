import { Order, OrderStatus, SelectedOrderItem } from '../types';
import { audioService } from './audioService';

const STORAGE_KEY = 'artigiano_orders_v2';
const CHANNEL_NAME = 'artigiano_orders_channel';

// Initial sample orders for realistic demo out-of-the-box
const INITIAL_ORDERS: Order[] = [
  {
    id: 'ART-101',
    tableNumber: 3,
    serverName: 'Marco',
    type: 'Sur Place',
    status: 'PREPARING',
    createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(), // 12 mins ago
    updatedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    totalAmount: 39.5,
    isFollowUp: false,
    items: [
      {
        itemId: 'entree-1',
        name: 'Bruschetta al Pomodoro',
        price: 8.5,
        quantity: 2,
        categoryId: 'entrees',
        presetNotes: ['En entrée d\'abord'],
      },
      {
        itemId: 'plat-1',
        name: 'Ossobuco à la Milanaise',
        price: 24.0,
        quantity: 1,
        categoryId: 'plats',
        notes: 'Bien chaud',
      },
      {
        itemId: 'boisson-1',
        name: 'Vin de la Maison',
        price: 5.5,
        quantity: 1,
        categoryId: 'boissons',
      },
    ],
  },
  {
    id: 'ART-102',
    tableNumber: 8,
    serverName: 'Julie',
    type: 'Sur Place',
    status: 'NEW',
    createdAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(), // 3 mins ago
    updatedAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
    totalAmount: 43.5,
    isFollowUp: false,
    items: [
      {
        itemId: 'pate-1',
        name: 'Spaghetti alla Carbonara',
        price: 15.0,
        quantity: 1,
        categoryId: 'pates_risottos',
        presetNotes: ['Extra Parmesan'],
      },
      {
        itemId: 'pate-3',
        name: 'Tagliatelles à la Truffe',
        price: 21.0,
        quantity: 1,
        categoryId: 'pates_risottos',
      },
      {
        itemId: 'boisson-4',
        name: 'Eau Gazeuse',
        price: 3.5,
        quantity: 2,
        categoryId: 'boissons',
        presetNotes: ['Tranche de citron'],
      },
    ],
  },
  {
    id: 'ART-103',
    tableNumber: 3,
    serverName: 'Marco',
    type: 'Sur Place',
    status: 'NEW',
    createdAt: new Date(Date.now() - 1 * 60 * 1000).toISOString(), // 1 min ago
    updatedAt: new Date(Date.now() - 1 * 60 * 1000).toISOString(),
    totalAmount: 14.5,
    isFollowUp: true,
    followUpIndex: 2,
    items: [
      {
        itemId: 'dessert-1',
        name: 'Tiramisù',
        price: 7.5,
        quantity: 1,
        categoryId: 'desserts',
        presetNotes: ['Cuillères en plus'],
      },
      {
        itemId: 'dessert-3',
        name: 'Cannoli Siciliens',
        price: 7.0,
        quantity: 1,
        categoryId: 'desserts',
      },
    ],
  },
];

type Listener = (orders: Order[]) => void;

class OrderService {
  private orders: Order[] = [];
  private listeners: Set<Listener> = new Set();
  private broadcastChannel: BroadcastChannel | null = null;
  private syncTimer: NodeJS.Timeout | null = null;

  constructor() {
    this.init();
  }

  private init() {
    if (typeof window === 'undefined') return;

    // Load from LocalStorage
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.orders = JSON.parse(stored);
      } else {
        this.orders = [...INITIAL_ORDERS];
        this.saveToStorage();
      }
    } catch {
      this.orders = [...INITIAL_ORDERS];
    }

    // Setup BroadcastChannel for instant cross-tab sync
    try {
      if ('BroadcastChannel' in window) {
        this.broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
        this.broadcastChannel.onmessage = (event) => {
          if (event.data && Array.isArray(event.data.orders)) {
            this.orders = event.data.orders;
            this.saveToStorage(false);
            this.notifyListeners();
            if (event.data.type === 'NEW_ORDER') {
              audioService.playKitchenBellSound();
            }
          }
        };
      }
    } catch {
      // Channel fallback
    }

    // Storage event fallback
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          this.orders = JSON.parse(e.newValue);
          this.notifyListeners();
        } catch {}
      }
    });

    // Sync with server REST API in background
    this.fetchServerOrders();
    this.syncTimer = setInterval(() => {
      this.fetchServerOrders();
    }, 3000);
  }

  private async fetchServerOrders() {
    try {
      const response = await fetch('/api/orders');
      if (response.ok) {
        const serverOrders: Order[] = await response.json();
        if (serverOrders && Array.isArray(serverOrders) && serverOrders.length > 0) {
          const hasChanged = JSON.stringify(this.orders) !== JSON.stringify(serverOrders);
          if (hasChanged) {
            this.orders = serverOrders;
            this.saveToStorage(false);
            this.notifyListeners();
          }
        }
      }
    } catch {
      // Silent server fetch fallback
    }
  }

  private saveToStorage(notifyChannel = true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.orders));
    } catch {}

    if (notifyChannel && this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage({ orders: this.orders });
      } catch {}
    }
  }

  public getOrders(): Order[] {
    return [...this.orders];
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener([...this.orders]);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => listener([...this.orders]));
  }

  public async addOrder(params: {
    tableNumber: number;
    serverName: string;
    items: SelectedOrderItem[];
    isFollowUp: boolean;
    notes?: string;
  }): Promise<Order> {
    const existingTableOrders = this.orders.filter(
      (o) => o.tableNumber === params.tableNumber && o.status !== 'SERVED' && o.status !== 'CANCELLED'
    );

    const followUpIndex = params.isFollowUp ? existingTableOrders.length + 1 : 1;
    const totalAmount = params.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const newOrder: Order = {
      id: `ART-${Math.floor(1000 + Math.random() * 9000)}`,
      tableNumber: params.tableNumber,
      serverName: params.serverName,
      type: 'Sur Place',
      status: 'NEW',
      items: params.items,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      totalAmount,
      isFollowUp: params.isFollowUp || existingTableOrders.length > 0,
      followUpIndex: existingTableOrders.length > 0 ? existingTableOrders.length + 1 : undefined,
      notes: params.notes,
    };

    this.orders.unshift(newOrder);
    this.saveToStorage(true);
    this.notifyListeners();

    // Broadcast audio
    audioService.playOrderSentSound();
    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage({ type: 'NEW_ORDER', orders: this.orders });
      } catch {}
    }

    // Post to Express backend
    try {
      await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder),
      });
    } catch {}

    return newOrder;
  }

  public async updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    const orderIndex = this.orders.findIndex((o) => o.id === orderId);
    if (orderIndex !== -1) {
      this.orders[orderIndex] = {
        ...this.orders[orderIndex],
        status,
        updatedAt: new Date().toISOString(),
      };
      this.saveToStorage(true);
      this.notifyListeners();

      try {
        await fetch(`/api/orders/${orderId}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        });
      } catch {}
    }
  }

  public async clearTableOrders(tableNumber: number): Promise<void> {
    this.orders = this.orders.map((o) => {
      if (o.tableNumber === tableNumber && o.status !== 'SERVED') {
        return { ...o, status: 'SERVED' as OrderStatus, updatedAt: new Date().toISOString() };
      }
      return o;
    });
    this.saveToStorage(true);
    this.notifyListeners();
  }

  public resetDemoData() {
    this.orders = [...INITIAL_ORDERS];
    this.saveToStorage(true);
    this.notifyListeners();

    try {
      fetch('/api/orders/reset', { method: 'POST' });
    } catch {}
  }

  public getTableInfo(tableNumber: number) {
    const activeOrders = this.orders.filter(
      (o) => o.tableNumber === tableNumber && o.status !== 'SERVED' && o.status !== 'CANCELLED'
    );

    const hasActiveOrder = activeOrders.length > 0;
    const activeOrderCount = activeOrders.reduce(
      (sum, o) => sum + o.items.reduce((iSum, i) => iSum + i.quantity, 0),
      0
    );
    const totalPendingAmount = activeOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    const latestOrder = activeOrders[0];

    return {
      tableNumber,
      hasActiveOrder,
      activeOrderCount,
      totalPendingAmount,
      lastOrderStatus: latestOrder?.status,
      lastOrderTime: latestOrder?.createdAt,
      activeOrders,
    };
  }
}

export const orderService = new OrderService();
