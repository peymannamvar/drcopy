import { ArrowLeft } from 'lucide-react';
import type { BlogPost } from '../types';
import { ResilientImage } from './ResilientImage';

interface BlogSectionProps {
  posts: BlogPost[];
  onSelectPost: (post: BlogPost) => void;
}

export function BlogSection({ posts, onSelectPost }: BlogSectionProps) {
  return (
    <section
      id="blog"
      className="py-20 lg:py-24 bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-aos="fade-up" className="max-w-2xl mb-12">
          <p className="text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-400 mb-3">
            مجله تخصصی دکتر کپی
          </p>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.1rem] font-bold text-slate-900 dark:text-white tracking-tight">
            مقالات و راهنمای نگهداری دستگاه کپی
          </h2>
          <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
            نکات کاربردی از مهندسان فنی ما برای کاهش هزینه چاپ، افزایش عمر قطعات و انتخاب هوشمندانه تجهیزات اداری.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {posts.map((post, index) => (
            <article
              key={post.id}
              data-aos="fade-up"
              data-aos-delay={index * 70}
              className="group flex flex-col rounded-2xl bg-slate-50/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 dark:hover:border-blue-700"
            >
              <button
                type="button"
                onClick={() => onSelectPost(post)}
                className="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer text-right"
              >
                <ResilientImage
                  src={post.image}
                  alt={post.title}
                  fallbackTitle={post.category}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  containerClassName="w-full h-full"
                />
              </button>

              <div className="flex flex-col flex-1 p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-blue-700 dark:text-blue-400">
                    {post.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{post.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.readTime}</span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPost(post)}
                  className="mt-3 text-right cursor-pointer"
                >
                  <h3 className="font-display text-base sm:text-[17px] font-bold text-slate-900 dark:text-white leading-snug group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                    {post.title}
                  </h3>
                </button>

                <p className="mt-2.5 text-sm leading-[1.8] text-slate-600 dark:text-slate-400 flex-1">
                  {post.excerpt}
                </p>

                <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {post.author}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectPost(post)}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>مطالعه مقاله</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
