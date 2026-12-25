import { useMemo, useState } from 'react';
import { Eye, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { COPIER_BRANDS } from '../data/seed';
import type { Product, ProductCategory } from '../types';
import { CATEGORY_LABELS, formatPriceToman, toPersianDigits } from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface ProductCatalogProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

const CATEGORY_TABS: Array<ProductCategory | 'all'> = [
  'all',
  'color-copier',
  'bw-copier',
  'toner',
  'spare-part',
];

export function ProductCatalog({
  products,
  onAddToCart,
  onSelectProduct,
}: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const availableBrands = useMemo(() => {
    const fromProducts = new Set(products.map((p) => p.brand));
    COPIER_BRANDS.forEach((b) => fromProducts.add(b));
    return Array.from(fromProducts);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (selectedCategory !== 'all' && product.category !== selectedCategory) return false;
      if (selectedBrand !== 'all' && product.brand !== selectedBrand) return false;
      if (query) {
        const haystack = `${product.name} ${product.brand} ${product.sku} ${product.summary}`.toLowerCase();
        return haystack.includes(query);
      }
      return true;
    });
  }, [products, selectedCategory, selectedBrand, searchQuery]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedBrand('all');
    setSearchQuery('');
  };

  return (
    <section
      id="catalog"
      className="py-20 lg:py-24 bg-slate-50 dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div
          data-aos="fade-up"
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10"
        >
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-400 mb-3">
              فروشگاه تجهیزات و قطعات اصلی
            </p>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.1rem] font-bold text-slate-900 dark:text-white tracking-tight">
              دستگاه‌های کپی، تونر و قطعات یدکی
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
              تمامی دستگاه‌ها با تست فنی پیش از تحویل، ضمانت کتبی و امکان سفارش آنلاین قطعات مصرفی عرضه می‌شوند.
            </p>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
            نمایش {toPersianDigits(filteredProducts.length)} از {toPersianDigits(products.length)} محصول
          </p>
        </div>

        {/* Interactive Filter Toolbar */}
        <div
          data-aos="fade-up"
          data-aos-delay="60"
          className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-8 mb-8 border-b border-slate-200 dark:border-slate-800"
        >
          {/* Segmented category tabs */}
          <div
            role="tablist"
            aria-label="فیلتر دسته‌بندی محصولات"
            className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto"
          >
            {CATEGORY_TABS.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {CATEGORY_LABELS[category]}
                </button>
              );
            })}
          </div>

          {/* Search + brand filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.8}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جست‌وجوی مدل، برند یا کد..."
                className="w-full h-10 pr-10 pl-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-500 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="پاک کردن جست‌وجو"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="relative sm:w-48">
              <SlidersHorizontal
                className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.8}
              />
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                aria-label="فیلتر برند"
                className="w-full h-10 pr-10 pl-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-100 focus:border-blue-500 transition-colors cursor-pointer"
              >
                <option value="all">همه برندها</option>
                {availableBrands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/50">
            <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
              محصولی مطابق با فیلتر انتخابی شما پیدا نشد
            </p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              عبارت جست‌وجو یا دسته‌بندی را تغییر دهید تا همه محصولات نمایش داده شوند.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 h-10 px-5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              پاک کردن فیلترها
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredProducts.map((product, index) => {
              const outOfStock = product.stock <= 0;
              return (
                <article
                  key={product.id}
                  data-aos="fade-up"
                  data-aos-delay={(index % 3) * 60}
                  className="group flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 dark:hover:border-blue-700"
                >
                  {/* Uniform 4:3 product image */}
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800/80 cursor-pointer text-right"
                  >
                    <ResilientImage
                      src={product.image}
                      alt={product.name}
                      fallbackTitle={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      containerClassName="w-full h-full"
                    />
                  </button>

                  {/* Card body with consistent field order */}
                  <div className="flex flex-col flex-1 p-5 sm:p-6">
                    {/* Clean unboxed metadata */}
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium">{product.brand}</span>
                      <span aria-hidden="true">·</span>
                      <span>{CATEGORY_LABELS[product.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          outOfStock
                            ? 'text-rose-600 dark:text-rose-400'
                            : product.stock <= 2
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                        }
                      >
                        {outOfStock
                          ? 'ناموجود'
                          : `موجود (${toPersianDigits(product.stock)})`}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="mt-2.5 text-right cursor-pointer"
                    >
                      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white leading-snug group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                        {product.name}
                      </h3>
                    </button>

                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                      {product.summary}
                    </p>

                    {/* Aligned bottom baseline */}
                    <div className="mt-auto pt-5 flex items-end justify-between gap-3 border-t border-slate-100 dark:border-slate-800/80">
                      <div>
                        <span className="block text-[11px] text-slate-400 dark:text-slate-500 mb-0.5">
                          قیمت مصرف‌کننده
                        </span>
                        <span className="text-[15px] font-bold text-slate-900 dark:text-white tabular-nums">
                          {formatPriceToman(product.price)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          aria-label={`مشاهده جزئیات ${product.name}`}
                          className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400 dark:hover:border-blue-600 hover:text-blue-700 dark:hover:text-blue-400 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" strokeWidth={1.8} />
                        </button>
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => onAddToCart(product)}
                          className="h-10 px-3.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          <Plus className="w-4 h-4" strokeWidth={2} />
                          <span>{outOfStock ? 'ناموجود' : 'افزودن'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
