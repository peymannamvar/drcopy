export type ProductCategory = 'color-copier' | 'bw-copier' | 'spare-part' | 'toner';

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'completed' | 'cancelled';

export type RepairStatus = 'new' | 'dispatched' | 'in-progress' | 'completed' | 'cancelled';

export type RepairUrgency = 'normal' | 'urgent';

export type ThemeMode = 'light' | 'dark';

export type AppView = 'storefront' | 'admin';

export interface GeoLocation {
  lat: number;
  lng: number;
  city?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  stock: number;
  image: string;
  summary: string;
  description: string;
  specs: Array<{ label: string; value: string }>;
  warranty: string;
  featured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  code: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface RepairRequest {
  id: string;
  code: string;
  customerName: string;
  phone: string;
  deviceType: 'color' | 'bw' | 'multifunction';
  brand: string;
  model: string;
  issues: string[];
  description: string;
  urgency: RepairUrgency;
  preferredSlot: string;
  address: string;
  location: GeoLocation;
  status: RepairStatus;
  technicianNote?: string;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  city: string;
  quote: string;
  outcome: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

export interface BlogPost {
  id: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  author: string;
  excerpt: string;
  image: string;
  content: string[];
  tips: string[];
}
