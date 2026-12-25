import { type FormEvent, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { DEFAULT_SHIPPING_FEE, FREE_SHIPPING_THRESHOLD } from '../data/seed';
import type { CartItem, Order, Product } from '../types';
import { formatPriceToman, isValidIranPhone, normalizePhoneDigits } from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCreateOrder: (payload: {
    customerName: string;
    phone: string;
    city: string;
    address: string;
    notes?: string;
  }) => Order | null;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

export function CartDrawer({
  open,
  onClose,
  cart,
  products,
  onUpdateQuantity,
  onRemoveItem,
  onCreateOrder,
  onNotify,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('تهران');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open && step === 'success') {
      setStep('cart');
      setConfirmedOrder(null);
    }
  }, [open, step]);

  if (!open) return null;

  const items = cart
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId);
      if (!product) return null;
      return { ...ci, product };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const shippingFee =
    subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : DEFAULT_SHIPPING_FEE;
  const total = subtotal + shippingFee;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleCheckoutSubmit = (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);

    if (customerName.trim().length < 2) {
      setErrorMsg('لطفاً نام و نام خانوادگی گیرنده را وارد کنید.');
      return;
    }
    if (!isValidIranPhone(phone)) {
      setErrorMsg('شماره تماس معتبر نیست (مثال: 09123456789).');
      return;
    }
    if (city.trim().length < 2 || address.trim().length < 8) {
      setErrorMsg('لطفاً شهر و آدرس کامل تحویل را وارد نمایید.');
      return;
    }

    const order = onCreateOrder({
      customerName,
      phone: normalizePhoneDigits(phone),
      city,
      address,
      notes,
    });

    if (!order) {
      setErrorMsg('سبد خرید خالی است.');
      return;
    }

    setConfirmedOrder(order);
    setStep('success');
    setCustomerName('');
    setPhone('');
    setAddress('');
    setNotes('');
    onNotify('success', `سفارش شما با کد ${order.code} ثبت شد.`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="سبد خرید"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="بازگشت به سبد خرید"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {step === 'cart'
                ? 'سبد خرید'
                : step === 'checkout'
                  ? 'تکمیل اطلاعات ارسال'
                  : 'سفارش ثبت شد'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن سبد خرید"
            className="w-9 h-9 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        {step === 'success' && confirmedOrder ? (
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="mt-5 font-display text-lg font-bold text-slate-900 dark:text-white">
              از خرید شما سپاسگزاریم
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              سفارش شما ثبت شده و در پنل مدیریت برای آماده‌سازی و ارسال قرار گرفت.
            </p>
            <div className="mt-5 w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">کد سفارش</span>
                <span className="font-mono font-bold text-blue-700 dark:text-blue-400" dir="ltr">
                  {confirmedOrder.code}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">مبلغ کل</span>
                <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                  {formatPriceToman(confirmedOrder.total)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">مقصد</span>
                <span className="text-slate-800 dark:text-slate-200">{confirmedOrder.city}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-7 w-full h-11 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              ادامه بازدید از فروشگاه
            </button>
          </div>
        ) : step === 'checkout' ? (
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  نام و نام خانوادگی *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="نام تحویل‌گیرنده"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  شماره تماس *
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09123456789"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-right font-mono text-slate-900 dark:text-white focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  شهر *
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="تهران"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  آدرس کامل تحویل *
                </label>
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="خیابان، کوچه، پلاک، طبقه و واحد..."
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-blue-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  توضیحات تکمیلی (اختیاری)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثلاً نیاز به صدور فاکتور رسمی"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-blue-500"
                />
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                  {errorMsg}
                </div>
              )}
            </div>

            <div className="p-5 border-t border-slate-200 dark:border-slate-800 space-y-3 shrink-0 bg-slate-50/70 dark:bg-slate-900/50">
              <div className="flex justify-between text-sm font-bold text-slate-900 dark:text-white">
                <span>مبلغ قابل پرداخت</span>
                <span className="tabular-nums">{formatPriceToman(total)}</span>
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                ثبت نهایی سفارش
              </button>
            </div>
          </form>
        ) : items.length === 0 ? (
          <div className="flex-1 p-8 flex flex-col items-center justify-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400">
              <ShoppingBag className="w-6 h-6" strokeWidth={1.6} />
            </div>
            <p className="mt-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
              سبد خرید شما خالی است
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
              دستگاه‌های کپی، قطعات یدکی یا تونر مورد نیاز خود را از فروشگاه به سبد اضافه کنید.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 h-10 px-5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-blue-400 transition-colors cursor-pointer"
            >
              بازگشت به فروشگاه
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-5 divide-y divide-slate-100 dark:divide-slate-800">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="py-4 first:pt-0 flex gap-3.5">
                  <div className="w-20 h-16 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200/70 dark:border-slate-700/70">
                    <ResilientImage
                      src={product.image}
                      alt={product.name}
                      fallbackTitle={product.brand}
                      className="w-full h-full object-cover"
                      containerClassName="w-full h-full p-1"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                      {formatPriceToman(product.price * quantity)}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 h-8 bg-slate-50 dark:bg-slate-900">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                          aria-label="کاهش تعداد"
                          className="w-8 h-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-blue-700 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                          {quantity.toLocaleString('fa-IR')}
                        </span>
                        <button
                          type="button"
                          disabled={quantity >= product.stock}
                          onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                          aria-label="افزایش تعداد"
                          className="w-8 h-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-blue-700 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`حذف ${product.name}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-5 border-t border-slate-200 dark:border-slate-800 space-y-3 shrink-0 bg-slate-50/70 dark:bg-slate-900/50">
              {remainingForFree > 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  تا ارسال رایگان:{' '}
                  <span className="font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                    {formatPriceToman(remainingForFree)}
                  </span>
                </p>
              ) : (
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  ارسال این سفارش به‌صورت رایگان انجام می‌شود.
                </p>
              )}

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>جمع اقلام</span>
                  <span className="tabular-nums">{formatPriceToman(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>هزینه ارسال</span>
                  <span className="tabular-nums">
                    {shippingFee === 0 ? 'رایگان' : formatPriceToman(shippingFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between font-bold text-slate-900 dark:text-white">
                  <span>مبلغ نهایی</span>
                  <span className="tabular-nums">{formatPriceToman(total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full h-11 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                ادامه و ثبت سفارش
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
