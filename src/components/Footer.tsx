import { Clock, MapPin, Phone } from 'lucide-react';
import type { AppView } from '../types';

interface FooterProps {
  onNavigateView: (view: AppView) => void;
  onJumpToSection: (sectionId: string) => void;
}

export function Footer({ onNavigateView, onJumpToSection }: FooterProps) {
  return (
    <footer className="bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand column */}
          <div className="md:col-span-5">
            <span className="font-display text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              دکتر کپی
            </span>
            <p className="mt-3 text-sm leading-[1.85] max-w-sm">
              مرکز تخصصی فروش دستگاه‌های کپی رنگی و سیاه‌وسفید، تامین قطعات یدکی و تونر اورجینال و اعزام تکنسین برای تعمیر در محل با ضمانت کتبی.
            </p>
          </div>

          {/* Quick links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white mb-4">
              دسترسی سریع
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToSection('catalog')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  فروشگاه و قطعات
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToSection('repair')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  ثبت درخواست تعمیر
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToSection('blog')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  مقالات و راهنما
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToSection('testimonials')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  نظرات مشتریان
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToSection('faq')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  سوالات متداول
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateView('admin')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  پنل مدیریت
                </button>
              </li>
            </ul>
          </div>

          {/* Contact info */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white mb-4">
              اطلاعات تماس و پشتیبانی
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                <span className="font-mono tabular-nums" dir="ltr">
                  021-88542190 · 0912-3456700
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                <span>تهران، خیابان سهروردی شمالی، نبش خیابان خرمشهر، پلاک ۱۲۸</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                <span>شنبه تا چهارشنبه ۸:۳۰ تا ۱۸:۰۰ · پنج‌شنبه تا ۱۴:۰۰</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-500">
          <p>© ۱۴۰۵ دکتر کپی. تمامی حقوق محفوظ است.</p>
          <p>تخصص در فروش، تامین قطعه و تعمیر ماشین‌های اداری</p>
        </div>
      </div>
    </footer>
  );
}
