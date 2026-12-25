import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REPAIRS,
} from '../data/seed';
import type {
  CartItem,
  Order,
  OrderStatus,
  Product,
  RepairRequest,
  RepairStatus,
  ThemeMode,
} from '../types';
import { generateTrackingCode } from '../utils/format';

const STORAGE_KEYS = {
  products: 'doctor_copy_products_v2',
  orders: 'doctor_copy_orders_v1',
  repairs: 'doctor_copy_repairs_v1',
  cart: 'doctor_copy_cart_v1',
  theme: 'doctor_copy_theme_v1',
  adminAuth: 'doctor_copy_admin_auth_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function useAppStore() {
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage<Product[]>(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [repairs, setRepairs] = useState<RepairRequest[]>(() =>
    readStorage<RepairRequest[]>(STORAGE_KEYS.repairs, INITIAL_REPAIRS)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const stored = readStorage<ThemeMode | null>(STORAGE_KEYS.theme, null);
    if (stored === 'light' || stored === 'dark') return stored;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.adminAuth, false)
  );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.orders, orders);
  }, [orders]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.repairs, repairs);
  }, [repairs]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.cart, cart);
  }, [cart]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.theme, theme);
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.adminAuth, isAdminAuthenticated);
  }, [isAdminAuthenticated]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // Cart actions
  const addToCart = useCallback((productId: string, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { productId, quantity }];
    });
  }, []);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) {
        return prev.filter((item) => item.productId !== productId);
      }
      return prev.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Order actions
  const createOrder = useCallback(
    (payload: {
      customerName: string;
      phone: string;
      city: string;
      address: string;
      notes?: string;
    }): Order | null => {
      const resolvedItems = cart
        .map((ci) => {
          const product = products.find((p) => p.id === ci.productId);
          if (!product) return null;
          return {
            productId: product.id,
            name: product.name,
            sku: product.sku,
            price: product.price,
            quantity: ci.quantity,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      if (resolvedItems.length === 0) return null;

      const subtotal = resolvedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : DEFAULT_SHIPPING_FEE;
      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        code: generateTrackingCode('DK'),
        customerName: payload.customerName.trim(),
        phone: payload.phone.trim(),
        city: payload.city.trim(),
        address: payload.address.trim(),
        notes: payload.notes?.trim() || undefined,
        items: resolvedItems,
        subtotal,
        shippingFee,
        total: subtotal + shippingFee,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      setOrders((prev) => [newOrder, ...prev]);

      // Decrease stock counts safely
      setProducts((prev) =>
        prev.map((p) => {
          const ordered = resolvedItems.find((item) => item.productId === p.id);
          if (!ordered) return p;
          return {
            ...p,
            stock: Math.max(0, p.stock - ordered.quantity),
            updatedAt: new Date().toISOString(),
          };
        })
      );

      setCart([]);
      return newOrder;
    },
    [cart, products]
  );

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, status } : order)));
  }, []);

  const deleteOrder = useCallback((orderId: string) => {
    setOrders((prev) => prev.filter((order) => order.id !== orderId));
  }, []);

  // Repair request actions
  const createRepairRequest = useCallback(
    (payload: Omit<RepairRequest, 'id' | 'code' | 'status' | 'createdAt'>): RepairRequest => {
      const newTicket: RepairRequest = {
        ...payload,
        id: `rep-${Date.now()}`,
        code: generateTrackingCode('REP'),
        status: 'new',
        createdAt: new Date().toISOString(),
      };
      setRepairs((prev) => [newTicket, ...prev]);
      return newTicket;
    },
    []
  );

  const updateRepairStatus = useCallback((repairId: string, status: RepairStatus) => {
    setRepairs((prev) =>
      prev.map((ticket) => (ticket.id === repairId ? { ...ticket, status } : ticket))
    );
  }, []);

  const updateRepairNote = useCallback((repairId: string, technicianNote: string) => {
    setRepairs((prev) =>
      prev.map((ticket) =>
        ticket.id === repairId ? { ...ticket, technicianNote } : ticket
      )
    );
  }, []);

  const deleteRepair = useCallback((repairId: string) => {
    setRepairs((prev) => prev.filter((ticket) => ticket.id !== repairId));
  }, []);

  // Product CRUD actions
  const addProduct = useCallback(
    (payload: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product => {
      const now = new Date().toISOString();
      const newProduct: Product = {
        ...payload,
        id: `prd-${Date.now()}`,
        createdAt: now,
        updatedAt: now,
      };
      setProducts((prev) => [newProduct, ...prev]);
      return newProduct;
    },
    []
  );

  const updateProduct = useCallback(
    (productId: string, updates: Partial<Omit<Product, 'id' | 'createdAt'>>) => {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, ...updates, updatedAt: new Date().toISOString() }
            : p
        )
      );
    },
    []
  );

  const deleteProduct = useCallback((productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return {
    products,
    orders,
    repairs,
    cart,
    cartCount,
    theme,
    isAdminAuthenticated,
    setIsAdminAuthenticated,
    toggleTheme,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    createOrder,
    updateOrderStatus,
    deleteOrder,
    createRepairRequest,
    updateRepairStatus,
    updateRepairNote,
    deleteRepair,
    addProduct,
    updateProduct,
    deleteProduct,
  };
}
