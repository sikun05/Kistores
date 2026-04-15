// src/utils/format.ts

export function formatPrice(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatOrderRef(ref: string): string {
  return ref.toUpperCase();
}

export function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  return 'Evening';
}

export function getGreetingHi(): string {
  const h = new Date().getHours();
  if (h < 12) return 'सुबह';
  if (h < 17) return 'दोपहर';
  return 'शाम';
}

export const DELIVERY_CHARGE = 40;
