import { ArrowLeft } from 'lucide-react';
import { IMAGE_ASSETS } from '../data/seed';
import { ResilientImage } from './ResilientImage';

interface ServiceProcessProps {
  onGoToRepair: () => void;
}

const STEPS = [
  {
    number: '۰۱',
    title: 'ثبت مشخصات و موقعیت مکانی',
    description:
      'نوع دستگاه، برند، شرح ایراد و نقطه دقیق آدرس خود را روی نقشه تعاملی انتخاب کنید تا درخواست شما بلافاصله ثبت شود.',
  },
  {
    number: '۰۲',
    title: 'تماس و عیب‌یابی اولیه مهندس فنی',
    description:
      'متخصص مربوط به همان برند با توجه به کد خطا یا علائم گزارش‌شده، ابزار و قطعات محتمل را پیش از اعزام آماده می‌کند.',
  },
  {
    number: '۰۳',
    title: 'اعزام سریع و تعمیر در محل',
    description:
      'تکنسین دکتر کپی در بازه زمانی مورد نظر شما به محل مراجعه کرده و با قطعات اصلی، دستگاه را کالیبره و آزمایش می‌کند.',
  },
  {
    number: '۰۴',
    title: 'تحویل همراه با ضمانت کتبی',
    description:
      'پس از گرفتن نمونه چاپ نهایی و تایید شما، فاکتور رسمی و ضمانت عملکرد قطعات تعویض‌شده ارائه می‌گردد.',
  },
];

export function ServiceProcess({ onGoToRepair }: ServiceProcessProps) {
  return (
    <section
      id="process"
      className="py-20 lg:py-24 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200/80 dark:border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          data-aos="fade-up"
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14"
        >
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-400 mb-3">
              روند ارائه خدمات فنی
            </p>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.1rem] font-bold text-slate-900 dark:text-white tracking-tight">
              چهار مرحله ساده تا بازگشت دستگاه به خط کار
            </h2>
          </div>
          <button
            type="button"
            onClick={onGoToRepair}
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors cursor-pointer whitespace-nowrap self-start md:self-auto"
          >
            <span>شروع ثبت درخواست تعمیر</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
          {STEPS.map((step, index) => (
            <div
              key={step.number}
              data-aos="fade-up"
              data-aos-delay={index * 70}
              className="pt-6 border-t border-slate-300/80 dark:border-slate-700/80 flex flex-col"
            >
              <span className="font-mono text-sm font-semibold text-blue-700 dark:text-blue-400 tabular-nums mb-4">
                {step.number}.
              </span>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white leading-snug">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-[1.8] text-slate-600 dark:text-slate-400">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* Real-world service highlight split */}
        <div
          data-aos="fade-up"
          className="mt-14 grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[300px] bg-slate-100 dark:bg-slate-800">
            <ResilientImage
              src={IMAGE_ASSETS.technicianRepair}
              alt="سرویس و کالیبراسیون تخصصی دستگاه کپی توسط تکنسین دکتر کپی در محل مشتری"
              fallbackTitle="تیم فنی دکتر کپی"
              className="w-full h-full object-cover"
              containerClassName="w-full h-full"
            />
          </div>
          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-2">
              پشتیبانی مهندسی در محل
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
              تعمیر تخصصی بدون نیاز به جابه‌جایی دستگاه
            </h3>
            <p className="mt-3 text-sm leading-[1.85] text-slate-600 dark:text-slate-400">
              بیش از ۹۰ درصد خرابی‌های مکانیکی، فیوزر، درام و تغذیه کاغذ در همان مراجعه اول و در محل کار شما با ابزار کالیبراسیون دقیق و قطعات اورجینال رفع می‌شوند.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={onGoToRepair}
                className="h-10 px-5 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>اعزام تکنسین به محل</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
