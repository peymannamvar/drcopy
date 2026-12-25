import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IMAGE_ASSETS } from '../data/seed';
import type { ThemeMode } from '../types';
import { ResilientImage } from './ResilientImage';

interface HeroCopier3DProps {
  theme: ThemeMode;
}

const SLIDES = [
  {
    id: 'flagship',
    src: IMAGE_ASSETS.heroFlagship,
    alt: 'دستگاه کپی چندکاره سازمانی در دفتر مدرن با نور طبیعی',
    label: 'فروش سازمانی',
    title: 'دستگاه‌های کپی A3 رنگی و سیاه‌وسفید',
    spec: 'Ricoh · Canon · Konica Minolta',
  },
  {
    id: 'color',
    src: IMAGE_ASSETS.colorClose,
    alt: 'چاپ رنگی با وضوح بالا روی کاغذ گلاسه از خروجی دستگاه کپی رنگی',
    label: 'دقت رنگ واقعی',
    title: 'کالیبراسیون تخصصی رنگ و چاپ معماری',
    spec: '۱۲۰۰×۱۲۰۰ DPI · خروجی استاندارد',
  },
  {
    id: 'service',
    src: IMAGE_ASSETS.technicianRepair,
    alt: 'تکنسین متخصص دکتر کپی در حال سرویس و تعمیر دستگاه کپی در محل مشتری',
    label: 'تعمیرات در محل',
    title: 'اعزام سریع تکنسین با قطعات اورجینال',
    spec: 'ضمانت کتبی · تهران و کرج',
  },
];

export function HeroCopier3D({ theme: _theme }: HeroCopier3DProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const badgeTopRef = useRef<HTMLDivElement>(null);
  const badgeBottomRef = useRef<HTMLDivElement>(null);
  const imageLayerRef = useRef<HTMLDivElement>(null);

  const targetTilt = useRef({ rx: 0, ry: 0, px: 50, py: 50 });
  const currentTilt = useRef({ rx: 0, ry: 0, px: 50, py: 50 });

  // Auto-advance showcase gently when user is not hovering
  useEffect(() => {
    if (isHovering) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isHovering]);

  // Smooth 60fps damped 3D spatial tilt driven directly on DOM refs (zero re-renders)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;

    const animate = () => {
      const t = targetTilt.current;
      const c = currentTilt.current;

      c.rx += (t.rx - c.rx) * 0.085;
      c.ry += (t.ry - c.ry) * 0.085;
      c.px += (t.px - c.px) * 0.09;
      c.py += (t.py - c.py) * 0.09;

      if (tiltRef.current) {
        tiltRef.current.style.transform = `perspective(1350px) rotateX(${c.rx.toFixed(2)}deg) rotateY(${c.ry.toFixed(2)}deg)`;
      }

      if (imageLayerRef.current) {
        const shiftX = (c.ry * -1.4).toFixed(2);
        const shiftY = (c.rx * 1.4).toFixed(2);
        imageLayerRef.current.style.transform = `scale(1.06) translate3d(${shiftX}px, ${shiftY}px, 0)`;
      }

      if (sheenRef.current) {
        sheenRef.current.style.background = `radial-gradient(circle at ${c.px.toFixed(1)}% ${c.py.toFixed(1)}%, rgba(255,255,255,0.24) 0%, rgba(59,130,246,0.08) 28%, transparent 62%)`;
      }

      if (badgeTopRef.current) {
        const bx = (c.ry * 1.3).toFixed(2);
        const by = (c.rx * -1.3).toFixed(2);
        badgeTopRef.current.style.transform = `translate3d(${bx}px, ${by}px, 42px)`;
      }

      if (badgeBottomRef.current) {
        const bx = (c.ry * 1.8).toFixed(2);
        const by = (c.rx * -1.8).toFixed(2);
        badgeBottomRef.current.style.transform = `translate3d(${bx}px, ${by}px, 56px)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    targetTilt.current = {
      rx: (0.5 - y) * 10,
      ry: (x - 0.5) * 12,
      px: x * 100,
      py: y * 100,
    };
  };

  const handlePointerLeave = () => {
    setIsHovering(false);
    targetTilt.current = { rx: 0, ry: 0, px: 50, py: 50 };
  };

  const currentSlide = SLIDES[activeIndex];

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % SLIDES.length);

  return (
    <div
      ref={stageRef}
      onPointerEnter={() => setIsHovering(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full min-h-[340px] sm:min-h-[420px] lg:min-h-[490px] flex flex-col justify-center select-none"
    >
      {/* Subtle 3D architectural backdrop plate behind the frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute -inset-2 rounded-[26px] bg-gradient-to-br from-blue-600/12 via-sky-400/5 to-slate-300/20 dark:from-blue-500/18 dark:via-blue-900/10 dark:to-slate-900/30 border border-blue-200/50 dark:border-blue-800/40"
      />

      {/* Main 3D tilted photorealistic showcase stage */}
      <div
        ref={tiltRef}
        style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
        className="relative w-full h-full min-h-[340px] sm:min-h-[420px] lg:min-h-[490px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.28)] dark:shadow-[0_24px_60px_-20px_rgba(2,6,23,0.75)]"
      >
        {/* Crossfading high-resolution real photographs with parallax shift */}
        <div
          ref={imageLayerRef}
          style={{ willChange: 'transform' }}
          className="absolute inset-0 scale-[1.06]"
        >
          {SLIDES.map((slide, idx) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                idx === activeIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <ResilientImage
                src={slide.src}
                alt={slide.alt}
                fallbackTitle={slide.title}
                className="w-full h-full object-cover object-center"
                containerClassName="w-full h-full"
              />
            </div>
          ))}
        </div>

        {/* Dynamic specular light sheen tracking mouse angle */}
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        />

        {/* Measured readability scrim at bottom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-slate-950/88 via-slate-950/45 to-transparent"
        />

        {/* Subtle elevated 3D depth callout (top left) */}
        <div
          ref={badgeTopRef}
          style={{ willChange: 'transform' }}
          className="hidden sm:block absolute top-5 left-5 px-3.5 py-2 rounded-xl bg-slate-950/65 backdrop-blur-md border border-white/15 text-white text-right"
        >
          <p className="text-[11px] text-blue-200 font-medium">{currentSlide.label}</p>
          <p className="text-xs font-semibold tabular-nums mt-0.5">{currentSlide.spec}</p>
        </div>

        {/* Elevated 3D caption & slide navigation (bottom) */}
        <div
          ref={badgeBottomRef}
          style={{ willChange: 'transform' }}
          className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white"
        >
          <div>
            <p className="text-xs font-medium text-blue-200 mb-1 sm:hidden">
              {currentSlide.label}
            </p>
            <h2 className="font-display text-lg sm:text-xl font-bold leading-snug tracking-tight">
              {currentSlide.title}
            </h2>
            <div className="mt-2.5 flex items-center gap-1.5">
              {SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`نمایش ${slide.title}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeIndex
                      ? 'w-7 bg-blue-400'
                      : 'w-2 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={goPrev}
              aria-label="تصویر قبلی"
              className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="تصویر بعدی"
              className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
