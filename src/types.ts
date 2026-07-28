export type CategoryId = 'entrees' | 'pates_risottos' | 'plats' | 'desserts' | 'boissons';

export interface Category {
  id: CategoryId;
  name: string; // French name e.g., "Entrées"
  icon: string;
}

export interface MenuItem {
  id: string;
  name: string; // Italian name e.g. "Bruschetta al Pomodoro"
  frenchCategory: string; // "Entrées"
  categoryId: CategoryId;
  price: number; // in Euros
  description: string;
  popular?: boolean;
  allergens?: string[];
  image?: string;
}

export interface SelectedOrderItem {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
  presetNotes?: string[];
  categoryId: CategoryId;
}

export type OrderStatus = 'NEW' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED';

export interface Order {
  id: string; // e.g. "ART-1042"
  tableNumber: number; // 1 - 20
  serverName: string; // "Marco", "Julie", etc.
  type: 'Sur Place'; // Always "Sur Place" for table staff ordering
  items: SelectedOrderItem[];
  status: OrderStatus;
  createdAt: string; // ISO date string
  updatedAt: string;
  totalAmount: number;
  isFollowUp: boolean; // true if this is a follow-up/addition for a table
  followUpIndex?: number; // 1, 2, 3...
  notes?: string; // General table note
}

export interface TableStatusInfo {
  tableNumber: number;
  hasActiveOrder: boolean;
  activeOrderCount: number;
  totalPendingAmount: number;
  lastOrderStatus?: OrderStatus;
  lastOrderTime?: string;
  activeOrders: Order[];
}

export interface Waiter {
  id: string;
  name: string;
  avatar: string;
  badge: string;
}
