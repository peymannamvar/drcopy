import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, MapPin, ShieldCheck, Wrench } from 'lucide-react';
import type { ThemeMode } from '../types';
import { HeroCopier3D } from './HeroCopier3D';

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  theme: ThemeMode;
  onGoToRepair: () => void;
  onGoToCatalog: () => void;
}

const TRUST_METRICS = [
  { value: '۴ ساعت', label: 'میانگین زمان اعزام تکنسین در تهران و کرج' },
  { value: '+۱٬۸۵۰', label: 'دستگاه کپی تحت پشتیبانی و سرویس فعال' },
  { value: '۱۸ ماه', label: 'ضمانت کتبی دستگاه‌ها و قطعات اورجینال' },
  { value: '۹۸٪', label: 'رضایت مشتریان از تعمیر در اولین مراجعه' },
];

export function Hero({ theme, onGoToRepair, onGoToCatalog }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const visualCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        '.hero-stagger',
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, clearProps: 'transform,opacity' }
      )
        .fromTo(
          visualCardRef.current,
          { y: 22, scale: 0.98, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.85, clearProps: 'transform,opacity' },
          '-=0.5'
        )
        .fromTo(
          '.hero-kpi',
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, stagger: 0.07, clearProps: 'transform,opacity' },
          '-=0.45'
        );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80"
    >
      {/* Subtle architectural blueprint grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.38] dark:opacity-[0.18]"
        style={{
          backgroundImage:
            'linear-gradient(to left, rgba(37, 99, 235, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(37, 99, 235, 0.08) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 80% 70% at 30% 40%, #000 30%, transparent 100%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 lg:pt-16 pb-12 lg:pb-16">
        {/* Balanced 2-column split with items-stretch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Editorial copy column */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="hero-stagger text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-400 tracking-tight mb-4 flex items-center gap-2">
              <span>تخصص در ماشین‌های اداری</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <span>تهران، کرج و ارسال سراسری</span>
            </p>

            <h1 className="hero-stagger font-display text-[clamp(2.05rem,3.4vw,3.2rem)] font-bold leading-[1.25] tracking-tight text-slate-900 dark:text-white max-w-xl">
              فروش و تعمیر دقیق دستگاه‌های کپی رنگی و سیاه‌وسفید
            </h1>

            <p className="hero-stagger mt-5 text-[15px] sm:text-base leading-[1.85] text-slate-600 dark:text-slate-300 max-w-lg">
              در دکتر کپی، تجهیزات اداری معتبر را با ضمانت کتبی تهیه کنید، قطعات و تونر اورجینال سفارش دهید یا با ارسال موقعیت مکانی روی نقشه، درخواست تعمیر در محل را ثبت نمایید.
            </p>

            <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onGoToRepair}
                className="inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                <Wrench className="w-4 h-4" strokeWidth={1.9} />
                <span>ثبت درخواست تعمیر</span>
              </button>

              <button
                type="button"
                onClick={onGoToCatalog}
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-slate-800 dark:text-slate-100 hover:border-blue-600 dark:hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-400 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>مشاهده فروشگاه</span>
                <ArrowLeft className="w-4 h-4" strokeWidth={1.9} />
              </button>
            </div>

            <div className="hero-stagger mt-9 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" strokeWidth={1.75} />
                <span>موقعیت‌یابی دقیق روی نقشه</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" strokeWidth={1.75} />
                <span>قطعات اصلی با گارانتی کتبی</span>
              </span>
            </div>
          </div>

          {/* Interactive 3D Enterprise Photocopier Viewport */}
          <div ref={visualCardRef} className="lg:col-span-7 flex">
            <HeroCopier3D theme={theme} />
          </div>
        </div>

        {/* Full-width 4-column trust strip placed below the hero split */}
        <div className="mt-12 lg:mt-16 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {TRUST_METRICS.map((metric) => (
            <div key={metric.value} className="hero-kpi">
              <div className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums tracking-tight">
                {metric.value}
              </div>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {metric.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
