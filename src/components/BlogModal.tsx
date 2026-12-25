import { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import type { BlogPost } from '../types';
import { ResilientImage } from './ResilientImage';

interface BlogModalProps {
  post: BlogPost | null;
  onClose: () => void;
  onGoToRepair: () => void;
}

export function BlogModal({ post, onClose, onGoToRepair }: BlogModalProps) {
  useEffect(() => {
    if (!post) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [post, onClose]);

  if (!post) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="blog-modal-title"
      onClick={onClose}
    >
      <article
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن مقاله"
          className="absolute left-4 top-4 z-10 w-10 h-10 rounded-lg bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="aspect-[16/8] w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <ResilientImage
            src={post.image}
            alt={post.title}
            fallbackTitle={post.category}
            className="w-full h-full object-cover"
            containerClassName="w-full h-full"
          />
        </div>

        <div className="p-6 sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-blue-700 dark:text-blue-400">
              {post.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{post.date}</span>
            <span aria-hidden="true">·</span>
            <span>{post.readTime}</span>
            <span aria-hidden="true">·</span>
            <span>{post.author}</span>
          </div>

          <h2
            id="blog-modal-title"
            className="mt-3 font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug"
          >
            {post.title}
          </h2>

          <div className="mt-6 space-y-4 text-sm sm:text-[15px] leading-[1.95] text-slate-700 dark:text-slate-300">
            {post.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {post.tips.length > 0 && (
            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white mb-3">
                توصیه‌های کلیدی تیم فنی دکتر کپی
              </h3>
              <ul className="space-y-2.5">
                {post.tips.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                  >
                    <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-1 shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              دستگاه شما نیاز به بررسی تخصصی دارد؟
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToRepair();
              }}
              className="h-10 px-5 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              ثبت درخواست تعمیر
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
