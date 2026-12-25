import { type FormEvent, useMemo, useState } from 'react';
import {
  ArrowRight,
  Edit3,
  ExternalLink,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  Minus,
  Moon,
  Package,
  Plus,
  Search,
  ShoppingBag,
  Sun,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { COPIER_BRANDS, IMAGE_ASSETS } from '../data/seed';
import type {
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  RepairRequest,
  RepairStatus,
  ThemeMode,
} from '../types';
import {
  CATEGORY_LABELS,
  DEVICE_TYPE_LABELS,
  ORDER_STATUS_LABELS,
  REPAIR_STATUS_LABELS,
  formatCompactNumber,
  formatDateTimeFa,
  formatPriceToman,
  getExternalMapLinks,
  toPersianDigits,
} from '../utils/format';
import { LocationPickerMap } from './LocationPickerMap';
import { ResilientImage } from './ResilientImage';

interface AdminPanelProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBackToStore: () => void;
  isAuthenticated: boolean;
  onAuthenticate: (value: boolean) => void;
  products: Product[];
  orders: Order[];
  repairs: RepairRequest[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  onUpdateRepairStatus: (repairId: string, status: RepairStatus) => void;
  onUpdateRepairNote: (repairId: string, note: string) => void;
  onDeleteRepair: (repairId: string) => void;
  onAddProduct: (payload: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Product;
  onUpdateProduct: (productId: string, updates: Partial<Omit<Product, 'id' | 'createdAt'>>) => void;
  onDeleteProduct: (productId: string) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

type AdminTab = 'overview' | 'orders' | 'repairs' | 'inventory';

const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'text-amber-700 dark:text-amber-400',
  processing: 'text-blue-700 dark:text-blue-400',
  shipped: 'text-indigo-700 dark:text-indigo-400',
  completed: 'text-emerald-700 dark:text-emerald-400',
  cancelled: 'text-rose-700 dark:text-rose-400',
};

const REPAIR_STATUS_COLORS: Record<RepairStatus, string> = {
  new: 'text-amber-700 dark:text-amber-400',
  dispatched: 'text-blue-700 dark:text-blue-400',
  'in-progress': 'text-indigo-700 dark:text-indigo-400',
  completed: 'text-emerald-700 dark:text-emerald-400',
  cancelled: 'text-rose-700 dark:text-rose-400',
};

const IMAGE_PRESETS = [
  { label: 'کپی رنگی', src: IMAGE_ASSETS.colorCopier },
  { label: 'چاپ رنگی', src: IMAGE_ASSETS.colorClose },
  { label: 'کپی کانن', src: IMAGE_ASSETS.bwOffice },
  { label: 'سیاه‌وسفید', src: IMAGE_ASSETS.bwCopier },
  { label: 'تونر CMYK', src: IMAGE_ASSETS.tonerSet },
  { label: 'انبار تونر', src: IMAGE_ASSETS.tonerWarehouse },
  { label: 'فیوزر اصلی', src: IMAGE_ASSETS.fuserPart },
  { label: 'تعمیر فنی', src: IMAGE_ASSETS.technicianRepair },
];

export function AdminPanel({
  theme,
  onToggleTheme,
  onBackToStore,
  isAuthenticated,
  onAuthenticate,
  products,
  orders,
  repairs,
  onUpdateOrderStatus,
  onDeleteOrder,
  onUpdateRepairStatus,
  onUpdateRepairNote,
  onDeleteRepair,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onNotify,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Local demo admin login form state
  const [loginEmail, setLoginEmail] = useState('admin@doctorcopy.ir');
  const [loginPassword, setLoginPassword] = useState('admin123');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [repairSearch, setRepairSearch] = useState('');
  const [repairStatusFilter, setRepairStatusFilter] = useState<RepairStatus | 'all'>('all');
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategory, setInventoryCategory] = useState<ProductCategory | 'all'>('all');

  // Detail modals
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedRepair, setSelectedRepair] = useState<RepairRequest | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  // Product editor modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formBrand, setFormBrand] = useState<string>(COPIER_BRANDS[0]);
  const [formCategory, setFormCategory] = useState<ProductCategory>('color-copier');
  const [formPrice, setFormPrice] = useState('');
  const [formStock, setFormStock] = useState('1');
  const [formWarranty, setFormWarranty] = useState('۱۲ ماه گارانتی فنی دکتر کپی');
  const [formSummary, setFormSummary] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImage, setFormImage] = useState<string>(IMAGE_ASSETS.colorCopier);
  const [productError, setProductError] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const openOrders = orders.filter(
      (o) => o.status === 'pending' || o.status === 'processing'
    ).length;
    const activeRepairs = repairs.filter(
      (r) => r.status === 'new' || r.status === 'dispatched' || r.status === 'in-progress'
    ).length;
    const lowStock = products.filter((p) => p.stock <= 2).length;
    return { revenue, openOrders, activeRepairs, lowStock };
  }, [orders, repairs, products]);

  const categoryDistribution = useMemo(() => {
    const cats: ProductCategory[] = ['color-copier', 'bw-copier', 'toner', 'spare-part'];
    const total = Math.max(1, products.length);
    return cats.map((cat) => {
      const count = products.filter((p) => p.category === cat).length;
      return {
        category: cat,
        label: CATEGORY_LABELS[cat],
        count,
        percent: Math.round((count / total) * 100),
      };
    });
  }, [products]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (q) {
        return `${o.code} ${o.customerName} ${o.phone} ${o.city}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredRepairs = useMemo(() => {
    const q = repairSearch.trim().toLowerCase();
    return repairs.filter((r) => {
      if (repairStatusFilter !== 'all' && r.status !== repairStatusFilter) return false;
      if (q) {
        return `${r.code} ${r.customerName} ${r.phone} ${r.brand} ${r.model}`
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
  }, [repairs, repairSearch, repairStatusFilter]);

  const filteredProducts = useMemo(() => {
    const q = inventorySearch.trim().toLowerCase();
    return products.filter((p) => {
      if (inventoryCategory !== 'all' && p.category !== inventoryCategory) return false;
      if (q) {
        return `${p.name} ${p.sku} ${p.brand}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [products, inventorySearch, inventoryCategory]);

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (
      loginEmail.trim().toLowerCase() === 'admin@doctorcopy.ir' &&
      loginPassword === 'admin123'
    ) {
      onAuthenticate(true);
      onNotify('success', 'به پنل مدیریت دکتر کپی خوش آمدید.');
    } else {
      setLoginError('ایمیل یا رمز عبور مدیر صحیح نیست.');
    }
  };

  const openCreateProduct = () => {
    setEditingProduct(null);
    setFormName('');
    setFormSku(`DC-${Math.floor(100 + Math.random() * 899)}`);
    setFormBrand(COPIER_BRANDS[0]);
    setFormCategory('color-copier');
    setFormPrice('');
    setFormStock('3');
    setFormWarranty('۱۲ ماه گارانتی فنی دکتر کپی');
    setFormSummary('');
    setFormDescription('');
    setFormImage(IMAGE_ASSETS.colorCopier);
    setProductError(null);
    setProductModalOpen(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormSku(product.sku);
    setFormBrand(product.brand);
    setFormCategory(product.category);
    setFormPrice(String(product.price));
    setFormStock(String(product.stock));
    setFormWarranty(product.warranty);
    setFormSummary(product.summary);
    setFormDescription(product.description);
    setFormImage(product.image);
    setProductError(null);
    setProductModalOpen(true);
  };

  const handleSaveProduct = (e: FormEvent) => {
    e.preventDefault();
    setProductError(null);

    const parsedPrice = Number(formPrice.replace(/[^0-9]/g, ''));
    const parsedStock = Math.max(0, Number(formStock));

    if (formName.trim().length < 3) {
      setProductError('عنوان محصول باید حداقل ۳ کاراکتر باشد.');
      return;
    }
    if (!parsedPrice || parsedPrice <= 0) {
      setProductError('لطفاً قیمت معتبر (به تومان) وارد کنید.');
      return;
    }

    if (editingProduct) {
      onUpdateProduct(editingProduct.id, {
        name: formName.trim(),
        sku: formSku.trim() || editingProduct.sku,
        brand: formBrand,
        category: formCategory,
        price: parsedPrice,
        stock: Number.isNaN(parsedStock) ? 0 : parsedStock,
        warranty: formWarranty.trim(),
        summary: formSummary.trim() || editingProduct.summary,
        description: formDescription.trim() || editingProduct.description,
        image: formImage,
      });
      onNotify('success', 'اطلاعات محصول با موفقیت به‌روزرسانی شد.');
    } else {
      onAddProduct({
        name: formName.trim(),
        sku: formSku.trim() || `DC-${Date.now().toString().slice(-4)}`,
        brand: formBrand,
        category: formCategory,
        price: parsedPrice,
        stock: Number.isNaN(parsedStock) ? 0 : parsedStock,
        warranty: formWarranty.trim() || '۱۲ ماه گارانتی فنی دکتر کپی',
        summary: formSummary.trim() || `${formBrand} · ${CATEGORY_LABELS[formCategory]}`,
        description:
          formDescription.trim() ||
          'عرضه‌شده توسط فروشگاه تخصصی دکتر کپی با تضمین اصالت و پشتیبانی فنی کامل.',
        image: formImage,
        specs: [{ label: 'برند', value: formBrand }],
      });
      onNotify('success', 'محصول جدید به فروشگاه اضافه شد.');
    }

    setProductModalOpen(false);
  };

  const openRepairDetail = (ticket: RepairRequest) => {
    setSelectedRepair(ticket);
    setNoteDraft(ticket.technicianNote ?? '');
  };

  // Login Gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <div className="h-16 px-4 sm:px-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت به فروشگاه</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="تغییر تم"
            className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center p-4">
          <form
            onSubmit={handleLoginSubmit}
            className="w-full max-w-md p-7 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="mt-5 font-display text-xl font-bold text-slate-900 dark:text-white">
              ورود به پنل مدیریت دکتر کپی
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              برای مدیریت سفارش‌ها، درخواست‌های تعمیر و موجودی قطعات وارد شوید. داده‌ها به‌صورت محلی در مرورگر ذخیره می‌شوند.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  ایمیل مدیر
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-right font-mono text-slate-900 dark:text-white focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  رمز عبور
                </label>
                <input
                  type="password"
                  dir="ltr"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-right font-mono text-slate-900 dark:text-white focus:border-blue-500"
                />
              </div>
            </div>

            {loginError && (
              <p className="mt-3 text-xs text-rose-600 dark:text-rose-400">{loginError}</p>
            )}

            <button
              type="submit"
              className="mt-6 w-full h-11 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              ورود به داشبورد
            </button>

            <p className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 text-center font-mono" dir="ltr">
              admin@doctorcopy.ir · admin123
            </p>
          </form>
        </div>
      </div>
    );
  }

  const sidebarItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }> = [
    { id: 'overview', label: 'نمای کلی', icon: LayoutDashboard },
    { id: 'orders', label: 'سفارش‌ها', icon: ShoppingBag, count: metrics.openOrders },
    { id: 'repairs', label: 'درخواست‌های تعمیر', icon: Wrench, count: metrics.activeRepairs },
    { id: 'inventory', label: 'محصولات و قطعات', icon: Package, count: products.length },
  ];

  const activeTabLabel = sidebarItems.find((i) => i.id === activeTab)?.label ?? '';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 shrink-0 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800">
        <div className="h-16 px-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
            دکتر کپی
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">مدیریت</span>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full h-11 px-3.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4" strokeWidth={1.85} />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {toPersianDigits(item.count)}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1">
          <button
            type="button"
            onClick={onBackToStore}
            className="w-full h-10 px-3.5 rounded-xl flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت به فروشگاه</span>
          </button>
          <button
            type="button"
            onClick={() => onAuthenticate(false)}
            className="w-full h-10 px-3.5 rounded-xl flex items-center gap-3 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>خروج از پنل</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-950/50 backdrop-blur-[2px] flex justify-start"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            className="w-64 max-w-[80%] h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
                پنل دکتر کپی
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="بستن منو"
                className="p-1.5 rounded-lg text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full h-11 px-3.5 rounded-xl flex items-center justify-between text-sm font-medium cursor-pointer ${
                      active
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && (
                      <span className="text-xs tabular-nums">{toPersianDigits(item.count)}</span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1">
              <button
                type="button"
                onClick={onBackToStore}
                className="w-full h-10 px-3.5 rounded-xl flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300"
              >
                <ArrowRight className="w-4 h-4" />
                <span>بازگشت به فروشگاه</span>
              </button>
              <button
                type="button"
                onClick={() => onAuthenticate(false)}
                className="w-full h-10 px-3.5 rounded-xl flex items-center gap-3 text-sm text-rose-600 dark:text-rose-400"
              >
                <LogOut className="w-4 h-4" />
                <span>خروج از پنل</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="باز کردن منوی مدیریت"
              className="lg:hidden w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">پنل مدیریت</span>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">/</span>
              <h1 className="font-display font-bold text-slate-900 dark:text-white truncate">
                {activeTabLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activeTab === 'inventory' && (
              <button
                type="button"
                onClick={openCreateProduct}
                className="h-9 px-3.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن محصول</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="تغییر تم"
              className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:border-blue-400 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* 4 KPI Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    جمع سفارش‌های فعال و تکمیل‌شده
                  </p>
                  <p className="mt-2 font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {formatPriceToman(metrics.revenue)}
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    سفارش‌های در انتظار پیگیری
                  </p>
                  <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                    {formatCompactNumber(metrics.openOrders)}
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    درخواست‌های تعمیر باز
                  </p>
                  <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {formatCompactNumber(metrics.activeRepairs)}
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    اقلام نیازمند شارژ موجودی (≤ ۲)
                  </p>
                  <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                    {formatCompactNumber(metrics.lowStock)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Recent orders */}
                <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      آخرین سفارش‌ها
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      مشاهده همه
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {orders.slice(0, 4).map((order) => (
                      <div
                        key={order.id}
                        className="py-3.5 flex items-center justify-between gap-4 text-sm"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-slate-500" dir="ltr">
                              {order.code}
                            </span>
                            <span className="font-semibold text-slate-900 dark:text-white truncate">
                              {order.customerName}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {order.city} · {formatDateTimeFa(order.createdAt)}
                          </p>
                        </div>
                        <div className="text-left shrink-0">
                          <div className="font-semibold tabular-nums text-slate-900 dark:text-white">
                            {formatPriceToman(order.total)}
                          </div>
                          <div className={`text-xs font-medium ${ORDER_STATUS_COLORS[order.status]}`}>
                            {ORDER_STATUS_LABELS[order.status]}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Inventory category distribution */}
                <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      ترکیب موجودی فروشگاه
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('inventory')}
                      className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      مدیریت انبار
                    </button>
                  </div>
                  <div className="space-y-4">
                    {categoryDistribution.map((item) => (
                      <div key={item.category}>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {item.label}
                          </span>
                          <span className="tabular-nums text-slate-500 dark:text-slate-400">
                            {toPersianDigits(item.count)} قلم ({toPersianDigits(item.percent)}٪)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-all duration-300"
                            style={{ width: `${item.percent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent repairs */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    تازه‌ترین درخواست‌های تعمیر
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('repairs')}
                    className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    مشاهده همه
                  </button>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {repairs.slice(0, 4).map((ticket) => (
                    <div
                      key={ticket.id}
                      className="py-3.5 flex flex-wrap items-center justify-between gap-4 text-sm"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-slate-500" dir="ltr">
                            {ticket.code}
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {ticket.customerName}
                          </span>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-xs text-slate-600 dark:text-slate-300">
                            {ticket.brand} {ticket.model}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-xl">
                          {ticket.address}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openRepairDetail(ticket)}
                        className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-blue-700 dark:text-blue-400 hover:border-blue-400 cursor-pointer whitespace-nowrap"
                      >
                        بررسی و نقشه
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative md:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="جست‌وجو با کد، نام یا شهر..."
                    className="w-full h-10 pr-10 pl-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
                  {(['all', 'pending', 'processing', 'shipped', 'completed', 'cancelled'] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setOrderStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                          orderStatusFilter === st
                            ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 shadow-sm'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {st === 'all' ? 'همه' : ORDER_STATUS_LABELS[st]}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
                <table className="w-full text-sm text-right min-w-[720px]">
                  <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">کد سفارش</th>
                      <th className="py-3.5 px-4 font-semibold">مشتری</th>
                      <th className="py-3.5 px-4 font-semibold">شهر</th>
                      <th className="py-3.5 px-4 font-semibold">تاریخ</th>
                      <th className="py-3.5 px-4 font-semibold">مبلغ کل</th>
                      <th className="py-3.5 px-4 font-semibold">وضعیت</th>
                      <th className="py-3.5 px-4 font-semibold text-left">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-500">
                          سفارشی مطابق فیلتر انتخابی یافت نشد.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((order) => (
                        <tr
                          key={order.id}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300" dir="ltr">
                            {order.code}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-slate-900 dark:text-white">
                              {order.customerName}
                            </div>
                            <div className="text-xs font-mono text-slate-500" dir="ltr">
                              {order.phone}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                            {order.city}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {formatDateTimeFa(order.createdAt)}
                          </td>
                          <td className="py-3.5 px-4 font-semibold tabular-nums text-slate-900 dark:text-white">
                            {formatPriceToman(order.total)}
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={order.status}
                              onChange={(e) => {
                                onUpdateOrderStatus(order.id, e.target.value as OrderStatus);
                                onNotify('info', `وضعیت سفارش ${order.code} به‌روزرسانی شد.`);
                              }}
                              className={`h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold cursor-pointer ${ORDER_STATUS_COLORS[order.status]}`}
                            >
                              {Object.entries(ORDER_STATUS_LABELS).map(([key, label]) => (
                                <option key={key} value={key} className="text-slate-900 dark:text-white">
                                  {label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-left whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(order)}
                                className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-400 cursor-pointer"
                              >
                                جزئیات
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteOrder(order.id);
                                  onNotify('info', `سفارش ${order.code} حذف شد.`);
                                }}
                                aria-label="حذف سفارش"
                                className="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REPAIRS TAB */}
          {activeTab === 'repairs' && (
            <div className="space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative md:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={repairSearch}
                    onChange={(e) => setRepairSearch(e.target.value)}
                    placeholder="جست‌وجوی کد، برند یا مشتری..."
                    className="w-full h-10 pr-10 pl-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
                  {(['all', 'new', 'dispatched', 'in-progress', 'completed', 'cancelled'] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setRepairStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                          repairStatusFilter === st
                            ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 shadow-sm'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {st === 'all' ? 'همه' : REPAIR_STATUS_LABELS[st]}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
                <table className="w-full text-sm text-right min-w-[780px]">
                  <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">کد تیکت</th>
                      <th className="py-3.5 px-4 font-semibold">مشتری</th>
                      <th className="py-3.5 px-4 font-semibold">دستگاه</th>
                      <th className="py-3.5 px-4 font-semibold">اولویت و زمان</th>
                      <th className="py-3.5 px-4 font-semibold">وضعیت</th>
                      <th className="py-3.5 px-4 font-semibold text-left">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredRepairs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-500">
                          درخواست تعمیری مطابق فیلتر یافت نشد.
                        </td>
                      </tr>
                    ) : (
                      filteredRepairs.map((ticket) => (
                        <tr
                          key={ticket.id}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300" dir="ltr">
                            {ticket.code}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-slate-900 dark:text-white">
                              {ticket.customerName}
                            </div>
                            <div className="text-xs font-mono text-slate-500" dir="ltr">
                              {ticket.phone}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-slate-900 dark:text-white">
                              {ticket.brand} {ticket.model}
                            </div>
                            <div className="text-xs text-slate-500">
                              {DEVICE_TYPE_LABELS[ticket.deviceType]}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs">
                            <div
                              className={`font-semibold ${
                                ticket.urgency === 'urgent'
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {ticket.urgency === 'urgent' ? 'فوری' : 'عادی'}
                            </div>
                            <div className="text-slate-500 mt-0.5">{ticket.preferredSlot}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={ticket.status}
                              onChange={(e) => {
                                onUpdateRepairStatus(ticket.id, e.target.value as RepairStatus);
                                onNotify('info', `وضعیت تیکت ${ticket.code} تغییر کرد.`);
                              }}
                              className={`h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold cursor-pointer ${REPAIR_STATUS_COLORS[ticket.status]}`}
                            >
                              {Object.entries(REPAIR_STATUS_LABELS).map(([key, label]) => (
                                <option key={key} value={key} className="text-slate-900 dark:text-white">
                                  {label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-left whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openRepairDetail(ticket)}
                                className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-blue-700 dark:text-blue-400 hover:border-blue-400 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <MapPin className="w-3.5 h-3.5" />
                                <span>نقشه و جزئیات</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteRepair(ticket.id);
                                  onNotify('info', `تیکت ${ticket.code} حذف شد.`);
                                }}
                                aria-label="حذف درخواست"
                                className="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* INVENTORY TAB */}
          {activeTab === 'inventory' && (
            <div className="space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative md:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={inventorySearch}
                    onChange={(e) => setInventorySearch(e.target.value)}
                    placeholder="جست‌وجوی نام، کد یا برند..."
                    className="w-full h-10 pr-10 pl-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
                  {(['all', 'color-copier', 'bw-copier', 'toner', 'spare-part'] as const).map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setInventoryCategory(cat)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                          inventoryCategory === cat
                            ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 shadow-sm'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {CATEGORY_LABELS[cat]}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
                <table className="w-full text-sm text-right min-w-[780px]">
                  <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">محصول / قطعه</th>
                      <th className="py-3.5 px-4 font-semibold">دسته‌بندی</th>
                      <th className="py-3.5 px-4 font-semibold">قیمت</th>
                      <th className="py-3.5 px-4 font-semibold">موجودی انبار</th>
                      <th className="py-3.5 px-4 font-semibold text-left">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-500">
                          محصولی مطابق فیلتر یافت نشد.
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((product) => (
                        <tr
                          key={product.id}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-9 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200/70 dark:border-slate-700/70">
                                <ResilientImage
                                  src={product.image}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                  containerClassName="w-full h-full p-1"
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="font-semibold text-slate-900 dark:text-white truncate max-w-xs">
                                  {product.name}
                                </div>
                                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                                  <span>{product.brand}</span>
                                  <span>·</span>
                                  <span className="font-mono">{product.sku}</span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">
                            {CATEGORY_LABELS[product.category]}
                          </td>
                          <td className="py-3 px-4 font-semibold tabular-nums text-slate-900 dark:text-white">
                            {formatPriceToman(product.price)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 h-8">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateProduct(product.id, {
                                    stock: Math.max(0, product.stock - 1),
                                  })
                                }
                                aria-label="کاهش موجودی"
                                className="w-7 h-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-blue-700 cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span
                                className={`w-8 text-center text-xs font-bold tabular-nums ${
                                  product.stock <= 2
                                    ? 'text-amber-600 dark:text-amber-400'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                {toPersianDigits(product.stock)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateProduct(product.id, { stock: product.stock + 1 })
                                }
                                aria-label="افزایش موجودی"
                                className="w-7 h-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-blue-700 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-left whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditProduct(product)}
                                aria-label="ویرایش محصول"
                                className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400 hover:text-blue-700 flex items-center justify-center cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteProduct(product.id);
                                  onNotify('info', `محصول «${product.name}» حذف شد.`);
                                }}
                                aria-label="حذف محصول"
                                className="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  جزئیات سفارش <span className="font-mono">{selectedOrder.code}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {formatDateTimeFa(selectedOrder.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">تحویل‌گیرنده</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {selectedOrder.customerName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">تلفن تماس</span>
                <span className="font-mono text-slate-900 dark:text-white" dir="ltr">
                  {selectedOrder.phone}
                </span>
              </div>
              <div>
                <span className="block text-slate-500 mb-1">نشانی تحویل</span>
                <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                  {selectedOrder.city}، {selectedOrder.address}
                </p>
              </div>
              {selectedOrder.notes && (
                <div>
                  <span className="block text-slate-500 mb-1">توضیحات مشتری</span>
                  <p className="text-slate-700 dark:text-slate-300">{selectedOrder.notes}</p>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <span className="block text-xs font-semibold text-slate-500">اقلام سفارش</span>
                {selectedOrder.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.sku}`}
                    className="flex justify-between gap-4 text-xs sm:text-sm"
                  >
                    <span className="text-slate-700 dark:text-slate-200">
                      {item.name} × {toPersianDigits(item.quantity)}
                    </span>
                    <span className="font-semibold tabular-nums whitespace-nowrap text-slate-900 dark:text-white">
                      {formatPriceToman(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between font-bold text-slate-900 dark:text-white">
              <span>مبلغ نهایی</span>
              <span className="tabular-nums">{formatPriceToman(selectedOrder.total)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Repair Detail & Map Modal */}
      {selectedRepair && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={() => setSelectedRepair(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  تیکت تعمیر <span className="font-mono">{selectedRepair.code}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedRepair.brand} {selectedRepair.model} · {formatDateTimeFa(selectedRepair.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRepair(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-xs text-slate-500 block">مشتری</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {selectedRepair.customerName}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">تماس</span>
                <span className="font-mono text-slate-900 dark:text-white" dir="ltr">
                  {selectedRepair.phone}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-xs text-slate-500 block mb-1">ایرادات گزارش‌شده</span>
                <p className="text-slate-800 dark:text-slate-200">
                  {selectedRepair.issues.join(' · ')}
                </p>
              </div>
              <div className="sm:col-span-2">
                <span className="text-xs text-slate-500 block mb-1">شرح مشتری</span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {selectedRepair.description}
                </p>
              </div>
              <div className="sm:col-span-2">
                <span className="text-xs text-slate-500 block mb-1">آدرس دقیق</span>
                <p className="text-slate-800 dark:text-slate-200">{selectedRepair.address}</p>
              </div>
            </div>

            <LocationPickerMap
              value={selectedRepair.location}
              readOnly
              heightClassName="h-[230px]"
            />

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {(() => {
                const links = getExternalMapLinks(
                  selectedRepair.location.lat,
                  selectedRepair.location.lng
                );
                return (
                  <>
                    <a
                      href={links.google}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400 inline-flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>مسیریابی در Google Maps</span>
                    </a>
                    <a
                      href={links.neshan}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400 inline-flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>نشان</span>
                    </a>
                    <a
                      href={links.balad}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400 inline-flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>بلد</span>
                    </a>
                  </>
                );
              })()}
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                یادداشت فنی و پیگیری مدیر / تکنسین
              </label>
              <textarea
                rows={2}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="مثلاً تکنسین آقای کریمی همراه با کیت فیوزر اعزام شد..."
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateRepairNote(selectedRepair.id, noteDraft.trim());
                    setSelectedRepair({ ...selectedRepair, technicianNote: noteDraft.trim() });
                    onNotify('success', 'یادداشت فنی ذخیره شد.');
                  }}
                  className="h-9 px-4 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
                >
                  ذخیره یادداشت
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={() => setProductModalOpen(false)}
        >
          <form
            onSubmit={handleSaveProduct}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {editingProduct ? 'ویرایش محصول / قطعه' : 'افزودن محصول یا قطعه جدید'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                عنوان محصول *
              </label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="مثلاً دستگاه کپی رنگی Ricoh MP C4504"
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  دسته‌بندی
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as ProductCategory)}
                  className="w-full h-10 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                >
                  <option value="color-copier">کپی رنگی</option>
                  <option value="bw-copier">سیاه‌وسفید</option>
                  <option value="toner">تونر و کارتریج</option>
                  <option value="spare-part">قطعات یدکی</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  برند
                </label>
                <select
                  value={formBrand}
                  onChange={(e) => setFormBrand(e.target.value)}
                  className="w-full h-10 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                >
                  {COPIER_BRANDS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  کد کالا (SKU)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={formSku}
                  onChange={(e) => setFormSku(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-right font-mono text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  قیمت (تومان) *
                </label>
                <input
                  type="number"
                  dir="ltr"
                  min={1}
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  placeholder="45000000"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-right font-mono text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  موجودی انبار
                </label>
                <input
                  type="number"
                  dir="ltr"
                  min={0}
                  value={formStock}
                  onChange={(e) => setFormStock(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-right font-mono text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                انتخاب تصویر استودیویی
              </span>
              <div className="grid grid-cols-4 gap-2">
                {IMAGE_PRESETS.map((preset) => {
                  const selected = formImage === preset.src;
                  return (
                    <button
                      key={preset.src}
                      type="button"
                      onClick={() => setFormImage(preset.src)}
                      className={`p-1 rounded-xl border text-center transition-colors cursor-pointer ${
                        selected
                          ? 'border-blue-600 ring-1 ring-blue-600'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <img
                        src={preset.src}
                        alt={preset.label}
                        className="w-full aspect-[4/3] object-cover rounded-lg"
                      />
                      <span className="block mt-1 text-[10px] text-slate-600 dark:text-slate-300 truncate">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                گارانتی
              </label>
              <input
                type="text"
                value={formWarranty}
                onChange={(e) => setFormWarranty(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                خلاصه معرفی (یک خطی)
              </label>
              <input
                type="text"
                value={formSummary}
                onChange={(e) => setFormSummary(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                توضیحات فنی کامل
              </label>
              <textarea
                rows={2}
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white resize-none"
              />
            </div>

            {productError && (
              <p className="text-xs text-rose-600 dark:text-rose-400">{productError}</p>
            )}

            <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold cursor-pointer"
              >
                {editingProduct ? 'ذخیره تغییرات' : 'افزودن به فروشگاه'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
