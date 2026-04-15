// src/types/index.ts

export type Category = 'Grocery' | 'Dairy' | 'Snacks' | 'Beverages' | 'Household';

export interface Product {
  id: string;
  name: string;
  nameHi: string;
  price: number;
  category: Category;
  emoji: string;
  description: string;
  descriptionHi: string;
  inStock: boolean;
  unit: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type DeliveryMode = 'delivery' | 'pickup';

export interface CustomerForm {
  name: string;
  email: string;
  phone: string;
  notes: string;
  address: string;
}

export interface OrderPayload {
  items: { productId: string; quantity: number }[];
  deliveryMode: DeliveryMode;
  customer: CustomerForm;
}

export interface OrderResponse {
  orderId: string;
  orderRef: string;
  message: string;
}

export type OrderStatus = 'verified' | 'accepted' | 'paid' | 'shipped' | 'delivered';

export interface OrderStatusResponse {
  orderRef: string;
  status: OrderStatus;
  customerName: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
  deliveryMode: DeliveryMode;
  shippingInfo?: {
    partnerName: string;
    trackingId: string;
    estimatedTime: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface OtpVerifyPayload {
  orderRef: string;
  otp: string;
}

export interface ApiError {
  message: string;
  code?: string;
}

export type Language = 'en' | 'hi';
