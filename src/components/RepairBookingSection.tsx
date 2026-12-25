import { type FormEvent, useState } from 'react';
import { Check, CheckCircle2, Copy, Send } from 'lucide-react';
import { COMMON_REPAIR_ISSUES, COPIER_BRANDS, PRESET_CITIES } from '../data/seed';
import type { GeoLocation, RepairRequest, RepairUrgency } from '../types';
import { isValidIranPhone, normalizePhoneDigits } from '../utils/format';
import { LocationPickerMap } from './LocationPickerMap';

interface RepairBookingSectionProps {
  onSubmitRepair: (
    payload: Omit<RepairRequest, 'id' | 'code' | 'status' | 'createdAt'>
  ) => RepairRequest;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

const TIME_SLOTS = [
  'امروز · ساعت ۹ تا ۱۳',
  'امروز · ساعت ۱۴ تا ۱۸',
  'فردا · ساعت ۹ تا ۱۳',
  'فردا · ساعت ۱۴ تا ۱۸',
];

const DEFAULT_LOCATION: GeoLocation = {
  lat: PRESET_CITIES[0].lat,
  lng: PRESET_CITIES[0].lng,
  city: PRESET_CITIES[0].name,
};

export function RepairBookingSection({
  onSubmitRepair,
  onNotify,
}: RepairBookingSectionProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [deviceType, setDeviceType] = useState<'color' | 'bw' | 'multifunction'>('color');
  const [brand, setBrand] = useState<string>(COPIER_BRANDS[0]);
  const [model, setModel] = useState('');
  const [selectedIssues, setSelectedIssues] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState<RepairUrgency>('normal');
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[2]);
  const [address, setAddress] = useState('');
  const [location, setLocation] = useState<GeoLocation>(DEFAULT_LOCATION);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<RepairRequest | null>(null);
  const [copied, setCopied] = useState(false);

  const toggleIssue = (issue: string) => {
    setSelectedIssues((prev) =>
      prev.includes(issue) ? prev.filter((item) => item !== issue) : [...prev, issue]
    );
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);

    if (customerName.trim().length < 2) {
      setErrorMsg('لطفاً نام و نام خانوادگی خود را وارد کنید.');
      return;
    }
    if (!isValidIranPhone(phone)) {
      setErrorMsg('شماره تماس معتبر نیست (مثال: 09123456789 یا شماره ثابت با کد شهر).');
      return;
    }
    if (model.trim().length < 2) {
      setErrorMsg('لطفاً مدل دستگاه کپی را وارد کنید.');
      return;
    }
    if (selectedIssues.length === 0 && description.trim().length < 6) {
      setErrorMsg('حداقل یکی از ایرادات رایج را انتخاب کنید یا شرح مشکل را بنویسید.');
      return;
    }
    if (address.trim().length < 8) {
      setErrorMsg('لطفاً آدرس کامل محل استقرار دستگاه را وارد نمایید.');
      return;
    }

    const created = onSubmitRepair({
      customerName: customerName.trim(),
      phone: normalizePhoneDigits(phone),
      deviceType,
      brand,
      model: model.trim(),
      issues: selectedIssues.length > 0 ? selectedIssues : ['نیاز به بررسی و عیب‌یابی'],
      description: description.trim() || 'درخواست بررسی و رفع عیب در محل.',
      urgency,
      preferredSlot,
      address: address.trim(),
      location,
    });

    setSubmittedTicket(created);
    onNotify('success', `درخواست تعمیر با کد ${created.code} ثبت شد.`);
  };

  const handleReset = () => {
    setSubmittedTicket(null);
    setCustomerName('');
    setPhone('');
    setModel('');
    setSelectedIssues([]);
    setDescription('');
    setAddress('');
    setErrorMsg(null);
  };

  const handleCopyCode = () => {
    if (!submittedTicket) return;
    navigator.clipboard?.writeText(submittedTicket.code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      id="repair"
      className="py-20 lg:py-24 bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-aos="fade-up" className="max-w-2xl mb-12">
          <p className="text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-400 mb-3">
            اعزام تکنسین مجرب به محل
          </p>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.1rem] font-bold text-slate-900 dark:text-white tracking-tight">
            ثبت آنلاین درخواست تعمیر همراه با نقشه
          </h2>
          <p className="mt-3 text-sm sm:text-[15px] leading-[1.85] text-slate-600 dark:text-slate-400">
            مشخصات دستگاه و موقعیت دقیق خود روی نقشه را ثبت کنید تا درخواست مستقیماً در پنل پشتیبانی دکتر کپی قرار گیرد و تکنسین مربوطه اعزام شود.
          </p>
        </div>

        {submittedTicket ? (
          <div className="max-w-2xl mx-auto p-8 sm:p-10 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="mt-5 font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              درخواست تعمیر شما با موفقیت ثبت شد
            </h3>
            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              تیم فنی دکتر کپی با شماره{' '}
              <span className="font-mono text-slate-900 dark:text-white" dir="ltr">
                {submittedTicket.phone}
              </span>{' '}
              برای هماهنگی اعزام تکنسین تماس خواهد گرفت.
            </p>

            <div className="mt-6 p-4 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 inline-flex items-center gap-4">
              <div className="text-right">
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  کد پیگیری درخواست
                </span>
                <span
                  className="font-mono text-lg font-bold text-blue-700 dark:text-blue-400 tabular-nums"
                  dir="ltr"
                >
                  {submittedTicket.code}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-400 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'کپی شد' : 'کپی کد'}</span>
              </button>
            </div>

            <div className="mt-6 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              <span>{submittedTicket.brand} {submittedTicket.model}</span>
              <span aria-hidden="true">·</span>
              <span>{submittedTicket.preferredSlot}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono" dir="ltr">
                {submittedTicket.location.lat.toFixed(4)}, {submittedTicket.location.lng.toFixed(4)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="mt-8 h-11 px-6 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              ثبت درخواست تعمیر جدید
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            data-aos="fade-up"
            data-aos-delay="80"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
          >
            {/* Device & contact form fields */}
            <div className="lg:col-span-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    نام و نام خانوادگی *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="مثلاً علیرضا احمدی"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    شماره تماس *
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09123456789"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-right font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    نوع دستگاه
                  </label>
                  <select
                    value={deviceType}
                    onChange={(e) =>
                      setDeviceType(e.target.value as 'color' | 'bw' | 'multifunction')
                    }
                    className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-500 cursor-pointer"
                  >
                    <option value="color">کپی رنگی</option>
                    <option value="bw">کپی سیاه‌وسفید</option>
                    <option value="multifunction">چندکاره اداری</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    برند دستگاه
                  </label>
                  <select
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-500 cursor-pointer"
                  >
                    {COPIER_BRANDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                    <option value="سایر برندها">سایر برندها</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    مدل دستگاه *
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="MP C3504"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-right font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">
                  ایرادات مشاهده‌شده (می‌توانید چند مورد انتخاب کنید)
                </span>
                <div className="flex flex-wrap gap-2">
                  {COMMON_REPAIR_ISSUES.map((issue) => {
                    const active = selectedIssues.includes(issue);
                    return (
                      <button
                        key={issue}
                        type="button"
                        onClick={() => toggleIssue(issue)}
                        className={`h-9 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-700 border-blue-700 text-white dark:bg-blue-600 dark:border-blue-600'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                        }`}
                      >
                        {issue}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  شرح دقیق مشکل یا کد خطای نمایشگر
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="اگر کد خطای خاصی (مثلاً SC542 یا E000) روی صفحه نمایش داده می‌شود، این‌جا بنویسید..."
                  className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-500 transition-colors resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    اولویت مراجعه
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setUrgency('normal')}
                      className={`h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        urgency === 'normal'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      عادی
                    </button>
                    <button
                      type="button"
                      onClick={() => setUrgency('urgent')}
                      className={`h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        urgency === 'urgent'
                          ? 'bg-blue-700 dark:bg-blue-600 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      فوری (همان‌روز)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    بازه زمانی پیشنهادی
                  </label>
                  <select
                    value={preferredSlot}
                    onChange={(e) => setPreferredSlot(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-500 cursor-pointer"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Interactive location column */}
            <div className="lg:col-span-5 space-y-5 lg:pt-0 pt-4 lg:border-t-0 border-t border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1">
                  موقعیت مکانی روی نقشه
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  نقطه دقیق را روی نقشه مشخص کنید یا از دکمه مکان فعلی استفاده نمایید.
                </p>
              </div>

              <LocationPickerMap value={location} onChange={setLocation} heightClassName="h-[290px]" />

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  آدرس کامل پستی (خیابان، پلاک، طبقه و واحد) *
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۲۴، واحد ۵"
                  className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-500 transition-colors resize-none"
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs sm:text-sm text-rose-700 dark:text-rose-300"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>ثبت نهایی درخواست تعمیر و ارسال لوکیشن</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
