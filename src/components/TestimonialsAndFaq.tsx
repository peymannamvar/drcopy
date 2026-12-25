import { useState } from 'react';
import { ChevronDown, Quote } from 'lucide-react';
import { FAQ_ITEMS, TESTIMONIALS } from '../data/seed';

export function TestimonialsAndFaq() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <>
      {/* Testimonials Section */}
      <section
        id="testimonials"
        className="py-20 lg:py-24 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200/80 dark:border-slate-800/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div data-aos="fade-up" className="max-w-2xl mb-12">
            <p className="text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-400 mb-3">
              تجربه واقعی مشتریان سازمانی
            </p>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.1rem] font-bold text-slate-900 dark:text-white tracking-tight">
              چرا مجموعه‌ها دکتر کپی را انتخاب می‌کنند
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            {TESTIMONIALS.map((item, index) => (
              <figure
                key={item.id}
                data-aos="fade-up"
                data-aos-delay={index * 70}
                className="flex flex-col p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                <Quote
                  className="w-6 h-6 text-blue-600/70 dark:text-blue-400/70 mb-4"
                  strokeWidth={1.6}
                />
                <blockquote className="text-sm sm:text-[15px] leading-[1.9] text-slate-700 dark:text-slate-200 flex-1">
                  «{item.quote}»
                </blockquote>

                <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-3">
                    {item.outcome}
                  </p>
                  <figcaption>
                    <div className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      {item.name}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                      <span>{item.role}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.company}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.city}</span>
                    </div>
                  </figcaption>
                </div>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section
        id="faq"
        className="py-20 lg:py-24 bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div data-aos="fade-up" className="lg:col-span-4 lg:sticky lg:top-24">
              <p className="text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-400 mb-3">
                پاسخ به پرسش‌های پرتکرار
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                سوالات متداول
              </h2>
              <p className="mt-3 text-sm leading-[1.85] text-slate-600 dark:text-slate-400">
                اگر پاسخ پرسش خود را در این فهرست نیافتید، می‌توانید در بخش ثبت تعمیر توضیح دهید یا با کارشناسان فنی ما تماس بگیرید.
              </p>
            </div>

            <div
              data-aos="fade-up"
              data-aos-delay="70"
              className="lg:col-span-8 divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800"
            >
              {FAQ_ITEMS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      className="w-full py-5 flex items-center justify-between gap-4 text-right cursor-pointer group"
                    >
                      <span className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors leading-relaxed">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                        }`}
                        strokeWidth={1.8}
                      />
                    </button>

                    <div className="accordion-content" data-open={isOpen}>
                      <div className="accordion-inner">
                        <p className="pb-5 text-sm leading-[1.9] text-slate-600 dark:text-slate-400 max-w-2xl">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
