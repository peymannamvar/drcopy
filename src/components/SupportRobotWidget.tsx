import { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  RotateCcw,
  Send,
  ShoppingBag,
  Wrench,
  X,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  time: string;
}

interface SupportRobotWidgetProps {
  onJumpToSection: (sectionId: string) => void;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'سلام! من والی هستم، ربات پشتیبان دکتر کپی. درباره انتخاب دستگاه کپی رنگی یا سیاه‌وسفید، تونر، قطعات یا ثبت تعمیر در محل هر سوالی داری از من بپرس!',
  time: 'همین الان',
};

const QUICK_PROMPTS = [
  'تفاوت کپی رنگی و سیاه‌وسفید چیه؟',
  'خطای SC542 ریکو یعنی چی؟',
  'چطور درخواست تعمیر در محل ثبت کنم؟',
  'شرایط ارسال و گارانتی چطوره؟',
];

function getPersianTime(): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());
  } catch {
    return 'الآن';
  }
}

interface WallERobotAvatarProps {
  size?: 'lg' | 'sm';
  eyeOffset?: { x: number; y: number };
  blinking?: boolean;
  happy?: boolean;
  thinking?: boolean;
  waving?: boolean;
  treadOffset?: number;
  gearAngle?: number;
}

function WallERobotAvatar({
  size = 'lg',
  eyeOffset = { x: 0, y: 0 },
  blinking = false,
  happy = false,
  thinking = false,
  waving = false,
  treadOffset = 0,
  gearAngle = 0,
}: WallERobotAvatarProps) {
  const uid = useId().replace(/:/g, '');
  const isSmall = size === 'sm';
  const headTilt = thinking ? -6 : happy ? 3 : 0;
  const waveAngle = waving ? -34 : thinking ? -14 : 0;
  const eyeScaleY = blinking ? 0.08 : happy ? 0.86 : 1;

  return (
    <svg
      viewBox="0 0 120 120"
      className={isSmall ? 'w-9 h-9 shrink-0' : 'w-full h-full overflow-visible'}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-body`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="48%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`${uid}-body-shade`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id={`${uid}-metal`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="45%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id={`${uid}-metal-dark`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id={`${uid}-cobalt`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <radialGradient id={`${uid}-lens`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="55%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#020617" />
        </radialGradient>
        <linearGradient id={`${uid}-track`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="50%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      {!isSmall && (
        <ellipse cx="60" cy="111" rx="38" ry="6" fill="#0F172A" opacity="0.24" />
      )}

      {/* Left Tank Tread (triangular WALL-E caterpillar silhouette) */}
      <g>
        <path
          d="M 15 99 L 28 73 C 30 69 35 69 37 74 L 40 99 C 40 105 36 108 30 108 L 21 108 C 14 108 12 104 15 99 Z"
          fill={`url(#${uid}-track)`}
          stroke="#0F172A"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M 16.5 99 L 28.5 74.5 C 30 71.5 34 71.5 35.5 75 L 38 99 C 38 103.5 35 106 30 106 L 21.5 106 C 16.5 106 14.5 103 16.5 99 Z"
          fill="none"
          stroke="#64748B"
          strokeWidth="2.2"
          strokeDasharray="4 4"
          strokeDashoffset={treadOffset}
          strokeLinecap="round"
        />
        {/* Drive gears inside left tread */}
        <g transform={`translate(24 100) rotate(${gearAngle})`}>
          <circle r="4.8" fill="#64748B" stroke="#0F172A" strokeWidth="1.2" />
          <line x1="-3.5" y1="0" x2="3.5" y2="0" stroke="#0F172A" strokeWidth="1.2" />
          <line x1="0" y1="-3.5" x2="0" y2="3.5" stroke="#0F172A" strokeWidth="1.2" />
        </g>
        <g transform={`translate(33 100) rotate(${gearAngle})`}>
          <circle r="4.2" fill="#475569" stroke="#0F172A" strokeWidth="1.1" />
          <line x1="-3" y1="0" x2="3" y2="0" stroke="#0F172A" strokeWidth="1.1" />
        </g>
        <g transform={`translate(31 80) rotate(${gearAngle * 1.25})`}>
          <circle r="3.4" fill="#94A3B8" stroke="#0F172A" strokeWidth="1" />
        </g>
      </g>

      {/* Right Tank Tread */}
      <g>
        <path
          d="M 105 99 L 92 73 C 90 69 85 69 83 74 L 80 99 C 80 105 84 108 90 108 L 99 108 C 106 108 108 104 105 99 Z"
          fill={`url(#${uid}-track)`}
          stroke="#0F172A"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M 103.5 99 L 91.5 74.5 C 90 71.5 86 71.5 84.5 75 L 82 99 C 82 103.5 85 106 90 106 L 98.5 106 C 103.5 106 105.5 103 103.5 99 Z"
          fill="none"
          stroke="#64748B"
          strokeWidth="2.2"
          strokeDasharray="4 4"
          strokeDashoffset={-treadOffset}
          strokeLinecap="round"
        />
        <g transform={`translate(96 100) rotate(${gearAngle})`}>
          <circle r="4.8" fill="#64748B" stroke="#0F172A" strokeWidth="1.2" />
          <line x1="-3.5" y1="0" x2="3.5" y2="0" stroke="#0F172A" strokeWidth="1.2" />
          <line x1="0" y1="-3.5" x2="0" y2="3.5" stroke="#0F172A" strokeWidth="1.2" />
        </g>
        <g transform={`translate(87 100) rotate(${gearAngle})`}>
          <circle r="4.2" fill="#475569" stroke="#0F172A" strokeWidth="1.1" />
          <line x1="-3" y1="0" x2="3" y2="0" stroke="#0F172A" strokeWidth="1.1" />
        </g>
        <g transform={`translate(89 80) rotate(${gearAngle * 1.25})`}>
          <circle r="3.4" fill="#94A3B8" stroke="#0F172A" strokeWidth="1" />
        </g>
      </g>

      {/* Left Arm (static/subtle resting gripper) */}
      <g
        style={{
          transformOrigin: '33px 68px',
          transform: `rotate(${happy ? 12 : 4}deg)`,
          transition: 'transform 280ms cubic-bezier(0.22,1,0.36,1)',
        }}
      >
        <rect x="19" y="65" width="15" height="6" rx="3" fill={`url(#${uid}-metal)`} stroke="#334155" strokeWidth="1.2" />
        <rect x="14" y="63" width="7" height="10" rx="2.5" fill={`url(#${uid}-metal-dark)`} />
        <path d="M 14 65 L 9 62 M 14 71 L 9 74" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" />
      </g>

      {/* Right Arm (friendly waving gripper) */}
      <g
        style={{
          transformOrigin: '87px 68px',
          transform: `rotate(${waveAngle}deg)`,
          transition: 'transform 320ms cubic-bezier(0.34,1.56,0.64,1)',
        }}
      >
        <rect x="86" y="65" width="15" height="6" rx="3" fill={`url(#${uid}-metal)`} stroke="#334155" strokeWidth="1.2" />
        <rect x="99" y="63" width="7" height="10" rx="2.5" fill={`url(#${uid}-metal-dark)`} />
        <path d="M 106 65 L 112 61 M 106 71 L 112 75" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" />
      </g>

      {/* Main Compact Cube Chassis */}
      <g>
        <rect
          x="33"
          y="53"
          width="54"
          height="46"
          rx="8"
          fill={`url(#${uid}-body)`}
          stroke="#78350F"
          strokeWidth="2"
        />
        {/* Top metallic plate */}
        <rect
          x="35"
          y="53"
          width="50"
          height="9"
          rx="4"
          fill={`url(#${uid}-metal)`}
          opacity="0.92"
        />
        {/* Doctor Copy cobalt branding chest band */}
        <rect x="35" y="62" width="50" height="11" fill={`url(#${uid}-cobalt)`} />
        {/* Tiny solar charge indicator bars (static, clean) */}
        <rect x="42" y="65.5" width="4" height="4" rx="1" fill="#38BDF8" />
        <rect x="48" y="65.5" width="4" height="4" rx="1" fill="#38BDF8" />
        <rect x="54" y="65.5" width="4" height="4" rx="1" fill="#93C5FD" />
        {/* Right chest label stripe */}
        <rect x="64" y="65.5" width="14" height="4" rx="1.5" fill="#EFF6FF" opacity="0.92" />

        {/* Front compactor door panel & subtle bevel */}
        <rect
          x="39"
          y="77"
          width="42"
          height="18"
          rx="3.5"
          fill={`url(#${uid}-body-shade)`}
          opacity="0.35"
        />
        <line x1="39" y1="81" x2="81" y2="81" stroke="#92400E" strokeWidth="1.2" opacity="0.5" />
        <rect x="55" y="74.5" width="10" height="3.2" rx="1.5" fill="#CBD5E1" stroke="#475569" strokeWidth="0.9" />
        {/* Bottom metallic rivets */}
        <circle cx="43" cy="92" r="1.4" fill="#78350F" opacity="0.7" />
        <circle cx="77" cy="92" r="1.4" fill="#78350F" opacity="0.7" />
        {/* Side shadow strips for volume */}
        <rect x="34" y="73" width="4" height="23" rx="2" fill="#92400E" opacity="0.24" />
        <rect x="82" y="73" width="4" height="23" rx="2" fill="#78350F" opacity="0.24" />
      </g>

      {/* Articulated Neck Stalk */}
      <g>
        <rect x="54" y="42" width="12" height="14" rx="3" fill={`url(#${uid}-metal-dark)`} stroke="#0F172A" strokeWidth="1.2" />
        <line x1="56" y1="47" x2="64" y2="47" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="56" y1="51" x2="64" y2="51" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
        {/* Tiny cute side antenna */}
        <line x1="65" y1="45" x2="72" y2="33" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="72" cy="32" r="2.2" fill="#38BDF8" stroke="#0F172A" strokeWidth="0.9" />
      </g>

      {/* Signature WALL-E Tilted Binocular Head */}
      <g
        style={{
          transformOrigin: '60px 42px',
          transform: `rotate(${headTilt}deg)`,
          transition: 'transform 260ms cubic-bezier(0.22,1,0.36,1)',
        }}
      >
        {/* Center bridge joining both eyes */}
        <rect x="53" y="25" width="14" height="8" rx="3" fill={`url(#${uid}-metal-dark)`} />
        <circle cx="60" cy="29" r="2.4" fill="#94A3B8" stroke="#1E293B" strokeWidth="1" />

        {/* Left Binocular Eye Housing (slightly drooped outer corner for cute WALL-E look) */}
        <g transform="translate(41 28) rotate(-10)">
          <rect
            x="-17"
            y="-14"
            width="32"
            height="26"
            rx="12"
            fill={`url(#${uid}-metal)`}
            stroke="#334155"
            strokeWidth="2"
          />
          <rect
            x="-13"
            y="-10.5"
            width="24"
            height="19"
            rx="9"
            fill={`url(#${uid}-lens)`}
          />
          <g
            style={{
              transformOrigin: '-1px -1px',
              transform: `scaleY(${eyeScaleY})`,
              transition: 'transform 110ms ease-out',
            }}
          >
            {/* Inner metallic lens iris */}
            <circle
              cx={-1 + eyeOffset.x}
              cy={-1 + eyeOffset.y}
              r="6.8"
              fill="#0C4A6E"
              stroke="#38BDF8"
              strokeWidth="1.2"
              opacity="0.95"
            />
            <circle cx={-1 + eyeOffset.x} cy={-1 + eyeOffset.y} r="3.8" fill="#020617" />
            {/* Glossy catchlights */}
            <circle cx={-3.4 + eyeOffset.x * 0.7} cy={-3.6 + eyeOffset.y * 0.7} r="2.2" fill="#FFFFFF" opacity="0.92" />
            <circle cx={1.8 + eyeOffset.x * 0.6} cy={1.8 + eyeOffset.y * 0.6} r="1.1" fill="#BAE6FD" opacity="0.85" />
          </g>
          {/* Happy eyelid cheek arc when smiling */}
          {happy && !blinking && (
            <path d="M -11 6 Q -1 1 9 6" stroke="#94A3B8" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          )}
        </g>

        {/* Right Binocular Eye Housing */}
        <g transform="translate(79 28) rotate(10)">
          <rect
            x="-15"
            y="-14"
            width="32"
            height="26"
            rx="12"
            fill={`url(#${uid}-metal)`}
            stroke="#334155"
            strokeWidth="2"
          />
          <rect
            x="-11"
            y="-10.5"
            width="24"
            height="19"
            rx="9"
            fill={`url(#${uid}-lens)`}
          />
          <g
            style={{
              transformOrigin: '1px -1px',
              transform: `scaleY(${eyeScaleY})`,
              transition: 'transform 110ms ease-out',
            }}
          >
            <circle
              cx={1 + eyeOffset.x}
              cy={-1 + eyeOffset.y}
              r="6.8"
              fill="#0C4A6E"
              stroke="#38BDF8"
              strokeWidth="1.2"
              opacity="0.95"
            />
            <circle cx={1 + eyeOffset.x} cy={-1 + eyeOffset.y} r="3.8" fill="#020617" />
            <circle cx={-1.4 + eyeOffset.x * 0.7} cy={-3.6 + eyeOffset.y * 0.7} r="2.2" fill="#FFFFFF" opacity="0.92" />
            <circle cx={3.8 + eyeOffset.x * 0.6} cy={1.8 + eyeOffset.y * 0.6} r="1.1" fill="#BAE6FD" opacity="0.85" />
          </g>
          {happy && !blinking && (
            <path d="M -9 6 Q 1 1 11 6" stroke="#94A3B8" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          )}
        </g>
      </g>
    </svg>
  );
}

export function SupportRobotWidget({ onJumpToSection }: SupportRobotWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [blinking, setBlinking] = useState(false);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [motionState, setMotionState] = useState({
    bobY: 0,
    tiltDeg: 0,
    treadOffset: 0,
    gearAngle: 0,
  });

  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const robotButtonRef = useRef<HTMLButtonElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Smooth scroll-following motion + spinning caterpillar treads
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let targetScroll = window.scrollY;
    let smoothScroll = window.scrollY;
    let velocity = 0;
    let startTime = performance.now();
    let active = true;

    const onScroll = () => {
      targetScroll = window.scrollY;
    };

    const tick = (now: number) => {
      if (!active) return;
      const diff = targetScroll - smoothScroll;
      smoothScroll += diff * 0.12;
      velocity = diff * 0.35;

      const clampedBob = Math.max(-22, Math.min(22, -velocity * 0.45));
      const idleFloat = Math.sin((now - startTime) * 0.0028) * 3.5;
      const tiltDeg = Math.max(-8, Math.min(8, velocity * 0.28));

      setMotionState({
        bobY: clampedBob + idleFloat,
        tiltDeg,
        treadOffset: (smoothScroll * 0.18) % 8,
        gearAngle: (smoothScroll * 0.85) % 360,
      });

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      active = false;
      window.removeEventListener('scroll', onScroll);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Natural blinking timer
  useEffect(() => {
    let timeoutId = 0;
    const scheduleBlink = () => {
      const nextDelay = 2800 + Math.random() * 3400;
      timeoutId = window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => {
          setBlinking(false);
          scheduleBlink();
        }, 145);
      }, nextDelay);
    };
    scheduleBlink();
    return () => window.clearTimeout(timeoutId);
  }, []);

  // Pointer gaze tracking for WALL-E binocular eyes
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handlePointerMove = (e: PointerEvent) => {
      const btn = robotButtonRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.32;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const maxOffset = 2.6;
      const dist = Math.hypot(dx, dy) || 1;
      const factor = Math.min(1, dist / 260);
      setEyeOffset({
        x: (dx / dist) * maxOffset * factor,
        y: (dy / dist) * (maxOffset * 0.8) * factor,
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  // Scroll chat to newest message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isSending, isOpen]);

  // Focus input & close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 140);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const sendMessage = useCallback(
    async (rawText: string, appendUserMessage = true) => {
      const trimmed = rawText.trim();
      if (!trimmed || isSending) return;

      setErrorMsg(null);
      setLastFailedPrompt(null);

      const historyPayload = messages
        .filter((m) => m.id !== 'welcome')
        .slice(-10)
        .map((m) => ({ role: m.role, text: m.text }));

      if (appendUserMessage) {
        const userMsg: ChatMessage = {
          id: `usr-${Date.now()}`,
          role: 'user',
          text: trimmed,
          time: getPersianTime(),
        };
        setMessages((prev) => [...prev, userMsg]);
        setInputValue('');
      }

      setIsSending(true);
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            history: historyPayload,
          }),
        });

        let data: { reply?: string; error?: string } = {};
        try {
          data = await res.json();
        } catch {
          data = {};
        }

        if (!res.ok || !data.reply) {
          throw new Error(
            data.error || 'پاسخی از سرویس هوشمند دریافت نشد. لطفاً دوباره تلاش کنید.'
          );
        }

        const botMsg: ChatMessage = {
          id: `bot-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          time: getPersianTime(),
        };
        setMessages((prev) => [...prev, botMsg]);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'ارتباط با پشتیبان هوشمند برقرار نشد. لطفاً دوباره تلاش کنید.';
        setErrorMsg(message);
        setLastFailedPrompt(trimmed);
      } finally {
        setIsSending(false);
      }
    },
    [isSending, messages]
  );

  const handleResetChat = () => {
    setMessages([WELCOME_MESSAGE]);
    setErrorMsg(null);
    setLastFailedPrompt(null);
    setInputValue('');
  };

  const handleQuickAction = (sectionId: string) => {
    onJumpToSection(sectionId);
    if (window.innerWidth < 640) {
      setIsOpen(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="fixed left-4 sm:left-6 bottom-4 sm:bottom-6 z-40 flex flex-col items-start gap-3 pointer-events-none"
    >
      {/* Connected AI Chat Panel */}
      {isOpen && (
        <section
          aria-label="چت‌بات پشتیبان دکتر کپی"
          className="pointer-events-auto w-[min(368px,calc(100vw-2rem))] h-[min(520px,calc(100vh-8.5rem))] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl shadow-slate-900/20 dark:shadow-black/50 overflow-hidden transition-all"
        >
          {/* Header */}
          <header className="flex items-center justify-between gap-3 px-4 py-3 bg-blue-700 dark:bg-slate-800 text-white border-b border-blue-600/40 dark:border-slate-700">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/15 dark:bg-slate-900/60 flex items-center justify-center p-0.5 shrink-0">
                <WallERobotAvatar size="sm" blinking={blinking} happy />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold leading-snug truncate">
                  والی · پشتیبان دکتر کپی
                </h2>
                <p className="text-[11px] text-blue-100 dark:text-slate-300 truncate">
                  پاسخ‌گوی هوشمند فروش و تعمیر
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleResetChat}
                title="شروع گفتگوی جدید"
                aria-label="شروع گفتگوی جدید"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-blue-100 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="بستن گفتگو"
                aria-label="بستن گفتگو"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-blue-100 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Messages List */}
          <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-3 bg-slate-50/70 dark:bg-slate-950/60">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-start' : 'items-end'}`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-[1.8] whitespace-pre-line break-words ${
                      isUser
                        ? 'bg-blue-700 text-white rounded-br-md shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700 rounded-bl-md shadow-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="mt-1 px-1 text-[10px] text-slate-400 dark:text-slate-500 tabular-nums">
                    {msg.time}
                  </span>
                </div>
              );
            })}

            {/* Starter quick prompts shown on fresh chat */}
            {messages.length === 1 && !isSending && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="text-right text-xs px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800/90 border border-blue-200/80 dark:border-slate-700 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-700/80 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {/* Loading state */}
            {isSending && (
              <div className="flex items-end flex-col">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300 shadow-xs">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600 dark:text-blue-400" />
                  <span>والی در حال نوشتن...</span>
                </div>
              </div>
            )}

            {/* Honest API Error with retry */}
            {errorMsg && (
              <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3 py-2.5 text-xs text-red-700 dark:text-red-300 space-y-2">
                <div className="flex items-start gap-2 leading-relaxed">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
                {lastFailedPrompt && (
                  <button
                    type="button"
                    onClick={() => sendMessage(lastFailedPrompt, false)}
                    className="text-xs font-semibold underline underline-offset-4 hover:text-red-800 dark:hover:text-red-200 cursor-pointer"
                  >
                    تلاش مجدد
                  </button>
                )}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick section shortcuts */}
          <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800">
            <button
              type="button"
              onClick={() => handleQuickAction('repair')}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors cursor-pointer"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>ثبت تعمیر در محل</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickAction('catalog')}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>فروشگاه و قطعات</span>
            </button>
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(inputValue);
            }}
            className="flex items-center gap-2 px-3 py-2.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="سوال خود را درباره دستگاه کپی بنویسید..."
              disabled={isSending}
              maxLength={1200}
              className="flex-1 min-w-0 rounded-xl bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 px-3.5 py-2 text-[13px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none transition-colors disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isSending}
              aria-label="ارسال پیام"
              className="w-10 h-10 shrink-0 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4 -scale-x-100" />
            </button>
          </form>
        </section>
      )}

      {/* Floating WALL-E Scroll-Following Launcher */}
      <div
        className="flex items-center gap-2.5 pointer-events-auto"
        style={{
          transform: isOpen
            ? 'translate3d(0, 0, 0)'
            : `translate3d(0, ${motionState.bobY.toFixed(2)}px, 0) rotate(${motionState.tiltDeg.toFixed(2)}deg)`,
          willChange: 'transform',
        }}
      >
        <button
          ref={robotButtonRef}
          type="button"
          onClick={() => {
            setIsOpen((prev) => !prev);
            setHintDismissed(true);
          }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'بستن چت پشتیبان والی' : 'باز کردن چت پشتیبان والی'}
          className="relative w-16 h-16 sm:w-20 sm:h-20 p-1 rounded-2xl bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer drop-shadow-[0_10px_18px_rgba(15,23,42,0.28)] dark:drop-shadow-[0_10px_22px_rgba(0,0,0,0.6)]"
        >
          <WallERobotAvatar
            eyeOffset={eyeOffset}
            blinking={blinking}
            happy={hovered || isOpen}
            thinking={isSending}
            waving={hovered || isOpen}
            treadOffset={motionState.treadOffset}
            gearAngle={motionState.gearAngle}
          />
        </button>

        {/* Compact friendly greeting bubble */}
        {!isOpen && !hintDismissed && (
          <div className="hidden sm:flex items-center gap-2 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-2xl rounded-br-sm px-3.5 py-2 shadow-lg shadow-slate-900/10 dark:shadow-black/40 text-xs font-medium max-w-[210px]">
            <button
              type="button"
              onClick={() => {
                setIsOpen(true);
                setHintDismissed(true);
              }}
              className="text-right leading-relaxed cursor-pointer"
            >
              سوالی داری؟ روی <span className="font-bold text-blue-700 dark:text-blue-400">والی</span> کلیک کن!
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setHintDismissed(true);
              }}
              aria-label="بستن پیام راهنما"
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
