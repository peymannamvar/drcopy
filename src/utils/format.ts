import type { OrderStatus, ProductCategory, RepairStatus } from '../types';

export const CATEGORY_LABELS: Record<ProductCategory | 'all', string> = {
  all: 'همه محصولات',
  'color-copier': 'کپی رنگی',
  'bw-copier': 'سیاه‌وسفید',
  'spare-part': 'قطعات یدکی',
  toner: 'تونر و کارتریج',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'در انتظار تایید',
  processing: 'در حال آماده‌سازی',
  shipped: 'ارسال شده',
  completed: 'تکمیل شده',
  cancelled: 'لغو شده',
};

export const REPAIR_STATUS_LABELS: Record<RepairStatus, string> = {
  new: 'ثبت شده',
  dispatched: 'اعزام تکنسین',
  'in-progress': 'در حال تعمیر',
  completed: 'تکمیل شده',
  cancelled: 'لغو شده',
};

export const DEVICE_TYPE_LABELS: Record<'color' | 'bw' | 'multifunction', string> = {
  color: 'دستگاه کپی رنگی',
  bw: 'دستگاه کپی سیاه‌وسفید',
  multifunction: 'چندکاره اداری',
};

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function formatPriceToman(amount: number): string {
  const formatted = new Intl.NumberFormat('fa-IR').format(Math.round(amount));
  return `${formatted} تومان`;
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat('fa-IR').format(value);
}

export function formatDateFa(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat('fa-IR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatDateTimeFa(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat('fa-IR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function generateTrackingCode(prefix: 'DK' | 'REP'): string {
  const num = Math.floor(10000 + Math.random() * 89999);
  return `${prefix}-${num}`;
}

export function normalizePhoneDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/\s|-/g, '');
}

export function isValidIranPhone(value: string): boolean {
  const cleaned = normalizePhoneDigits(value);
  return /^(09\d{9}|0\d{2}\d{8})$/.test(cleaned);
}

export function getExternalMapLinks(lat: number, lng: number) {
  const latStr = lat.toFixed(6);
  const lngStr = lng.toFixed(6);
  return {
    google: `https://www.google.com/maps?q=${latStr},${lngStr}`,
    neshan: `https://neshan.org/maps/@${latStr},${lngStr},15z`,
    balad: `https://balad.ir/location?latitude=${latStr}&longitude=${lngStr}&zoom=15`,
  };
}
