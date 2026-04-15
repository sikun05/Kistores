// src/api/client.ts

import type {
  Product,
  OrderPayload,
  OrderResponse,
  OtpVerifyPayload,
  OrderStatusResponse,
} from '@/types';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || 'Request failed');
  }
  return res.json();
}

// --- Catalog ---

export async function fetchCatalog(): Promise<Product[]> {
  return request<Product[]>('/api/catalog');
}

export interface ProductDetailResponse {
  product: Product;
  related: Product[];
}

export async function fetchProduct(id: string): Promise<ProductDetailResponse> {
  return request<ProductDetailResponse>(`/api/catalog/${id}`);
}

// --- Orders ---

export async function placeOrder(payload: OrderPayload): Promise<OrderResponse> {
  return request<OrderResponse>('/api/order', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function verifyOtp(payload: OtpVerifyPayload): Promise<{ success: boolean; message: string }> {
  return request('/api/order/verify', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function resendOtp(orderRef: string): Promise<{ message: string }> {
  return request('/api/order/resend-otp', {
    method: 'POST',
    body: JSON.stringify({ orderRef }),
  });
}

export async function trackOrder(orderRef: string): Promise<OrderStatusResponse> {
  return request<OrderStatusResponse>(`/api/track/${orderRef}`);
}

// --- Payment (mock trigger) ---
export async function processPayment(orderRef: string): Promise<{ success: boolean; transactionId: string }> {
  return request('/api/order/pay', {
    method: 'POST',
    body: JSON.stringify({ orderRef }),
  });
}
