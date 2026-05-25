/**
 * Types and Interfaces for Clothing Store E-Commerce with AI Stylist
 */

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string; // 'Kaos', 'Kemeja', 'Celana', 'Jaket', 'Aksesoris'
  description: string;
  image: string;
  sizes: string[];
  colors: string[];
  rating: number;
  reviewsCount: number;
  stock: number;
  isBestSeller?: boolean;
  isNew?: boolean;
}

export interface CartItem {
  id: string; // Composite of product.id + selectedSize + selectedColor to differentiate cart items
  product: Product;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
}

export interface ShippingMethod {
  provider: string; // 'JNE', 'J&T', 'Sicepat', 'GoSend'
  cost: number;
  duration: string;
}

export interface ShippingAddress {
  name: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  shippingAddress: ShippingAddress;
  shippingMethod: ShippingMethod;
  paymentMethod: string; // 'Transfer Bank', 'GoPay', 'OVO/Dana', 'Kartu Kredit'
  paymentDetails?: string; // Virtual account description etc.
  promoCode?: string;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  status: 'Menunggu Pembayaran' | 'Diproses' | 'Dikirim' | 'Selesai' | 'Dibatalkan';
  resi?: string;
  notes?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface StylistMessage {
  id: string;
  sender: 'user' | 'stylist';
  text: string;
  timestamp: string;
  recommendedProducts?: string[];
}
