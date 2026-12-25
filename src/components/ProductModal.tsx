import { useEffect, useState } from 'react';
import { Check, Minus, Plus, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import type { Product } from '../types';
import { CATEGORY_LABELS, formatPriceToman, toPersianDigits } from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const outOfStock = product.stock <= 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پنجره محصول"
          className="absolute left-4 top-4 z-10 w-10 h-10 rounded-lg bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Media column */}
          <div className="md:col-span-6 bg-slate-100 dark:bg-slate-800/60 aspect-[4/3] md:aspect-auto md:min-h-[420px]">
            <ResilientImage
              src={product.image}
              alt={product.name}
              fallbackTitle={product.name}
              className="w-full h-full object-cover"
              containerClassName="w-full h-full min-h-[260px]"
            />
          </div>

          {/* Contiguous purchase module */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-blue-700 dark:text-blue-400">
                {product.brand}
              </span>
              <span aria-hidden="true">·</span>
              <span>{CATEGORY_LABELS[product.category]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
            </div>

            <h2
              id="product-modal-title"
              className="mt-3 font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug"
            >
              {product.name}
            </h2>

            <p className="mt-3 text-sm leading-[1.85] text-slate-600 dark:text-slate-300">
              {product.description}
            </p>

            {/* Technical specs table */}
            {product.specs.length > 0 && (
              <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                  مشخصات فنی
                </h3>
                <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                  {product.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="py-2 flex items-center justify-between gap-4"
                    >
                      <dt className="text-slate-500 dark:text-slate-400">{spec.label}</dt>
                      <dd className="font-medium text-slate-900 dark:text-slate-100 text-left tabular-nums">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <div className="mt-5 flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>{product.warranty}</span>
            </div>

            <div className="mt-auto pt-6 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    قیمت واحد
                  </span>
                  <span className="font-display text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {formatPriceToman(product.price)}
                  </span>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {!outOfStock && <Check className="w-3.5 h-3.5" />}
                  <span>
                    {outOfStock
                      ? 'اتمام موجودی'
                      : `${toPersianDigits(product.stock)} عدد در انبار`}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 h-11">
                  <button
                    type="button"
                    disabled={quantity <= 1 || outOfStock}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="کاهش تعداد"
                    className="w-10 h-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-blue-700 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                    {toPersianDigits(quantity)}
                  </span>
                  <button
                    type="button"
                    disabled={quantity >= product.stock || outOfStock}
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    aria-label="افزایش تعداد"
                    className="w-10 h-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-blue-700 disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => {
                    onAddToCart(product, quantity);
                    onClose();
                  }}
                  className="flex-1 h-11 px-5 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{outOfStock ? 'ناموجود' : 'افزودن به سبد خرید'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
