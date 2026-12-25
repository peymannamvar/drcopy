import { useState } from 'react';
import { Menu, Moon, ShoppingBag, Sun, X } from 'lucide-react';
import type { AppView, ThemeMode } from '../types';
import { toPersianDigits } from '../utils/format';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  cartCount: number;
  onOpenCart: () => void;
  activeView: AppView;
  onNavigateView: (view: AppView) => void;
  onJumpToSection: (sectionId: string) => void;
}

export function Navbar({
  theme,
  onToggleTheme,
  cartCount,
  onOpenCart,
  activeView,
  onNavigateView,
  onJumpToSection,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: 'فروشگاه', action: () => onJumpToSection('catalog') },
    { label: 'مقالات', action: () => onJumpToSection('blog') },
    { label: 'نظرات مشتریان', action: () => onJumpToSection('testimonials') },
    { label: 'سوالات متداول', action: () => onJumpToSection('faq') },
    {
      label: 'پنل مدیریت',
      action: () => onNavigateView(activeView === 'admin' ? 'storefront' : 'admin'),
    },
  ];

  const handleLinkClick = (action: () => void) => {
    setMobileMenuOpen(false);
    action();
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onNavigateView('storefront');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
        >
          دکتر کپی
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="منوی اصلی"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className="relative py-1 whitespace-nowrap shrink-0 hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer after:content-[''] after:absolute after:bottom-0 after:right-0 after:h-[1.5px] after:w-0 after:bg-blue-600 dark:after:bg-blue-400 after:transition-all after:duration-200 hover:after:w-full"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Primary action area */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'فعال‌سازی حالت روشن' : 'فعال‌سازی حالت تاریک'}
            title={theme === 'dark' ? 'حالت روشن' : 'حالت تاریک'}
            className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-300 dark:hover:border-blue-700 hover:text-blue-700 dark:hover:text-blue-400 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-[18px] h-[18px]" strokeWidth={1.75} />
            ) : (
              <Moon className="w-[18px] h-[18px]" strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label="سبد خرید"
            className="relative h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-300 dark:hover:border-blue-700 hover:text-blue-700 dark:hover:text-blue-400 flex items-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.75} />
            <span className="text-xs font-semibold tabular-nums whitespace-nowrap">
              {toPersianDigits(cartCount)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onJumpToSection('repair')}
            className="hidden sm:inline-flex items-center justify-center h-10 px-5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            ثبت تعمیر
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-4 py-4 shadow-lg">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLinkClick(item.action)}
                className="w-full text-right px-3 py-3 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleLinkClick(() => onJumpToSection('repair'))}
              className="mt-2 w-full h-11 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              ثبت درخواست تعمیر
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
