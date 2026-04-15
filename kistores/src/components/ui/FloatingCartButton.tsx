// src/components/ui/FloatingCartButton.tsx

import { useCartStore } from '@/store/cartStore';
import { useUIStore } from '@/store/uiStore';
import { useT } from '@/hooks/useT';
import { formatPrice } from '@/utils/format';

export function FloatingCartButton() {
  const t = useT();
  const totalItems = useCartStore((s) => s.totalItems());
  const subtotal = useCartStore((s) => s.subtotal());
  const setCartOpen = useUIStore((s) => s.setCartOpen);

  if (totalItems === 0) return null;

  return (
    <button className="float-cart" onClick={() => setCartOpen(true)}>
      <span className="badge" style={{ background: 'rgba(255,255,255,0.25)', color: 'white', minWidth: 22, height: 22 }}>
        {totalItems}
      </span>
      <span>{t('viewCart')}</span>
      <span style={{ opacity: 0.85, fontWeight: 600 }}>{formatPrice(subtotal)}</span>
    </button>
  );
}
