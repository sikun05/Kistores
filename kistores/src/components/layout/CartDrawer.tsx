// src/components/layout/CartDrawer.tsx

import { useCartStore } from '@/store/cartStore';
import { useUIStore } from '@/store/uiStore';
import { useUIStore as useUI } from '@/store/uiStore';
import { useT } from '@/hooks/useT';
import { formatPrice } from '@/utils/format';
import { useNavigate } from 'react-router-dom';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import styles from './CartDrawer.module.css';

export function CartDrawer() {
  const t = useT();
  const { isCartOpen, setCartOpen } = useUIStore();
  const { items, removeItem, updateQuantity, subtotal } = useCartStore();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    setCartOpen(false);
    navigate('/checkout');
  };

  return (
    <>
      <div className="backdrop" onClick={() => setCartOpen(false)} />
      <aside className="drawer">
        {/* Header */}
        <div className={styles.header}>
          <h2 className={styles.title}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {t('cart')}
            {items.length > 0 && <span className="badge">{items.length}</span>}
          </h2>
          <button className={styles.close} onClick={() => setCartOpen(false)} aria-label="Close cart">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Items */}
        <div className={styles.body}>
          {items.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-emoji">🛒</div>
              <p className="empty-state-title">{t('cartEmpty')}</p>
              <p className="empty-state-desc">{t('cartEmptyDesc')}</p>
              <button className="btn btn-ghost" onClick={() => setCartOpen(false)}>
                {t('continueShopping')}
              </button>
            </div>
          ) : (
            <ul className={styles.list}>
              {items.map((item) => (
                <li key={item.product.id} className={styles.item}>
                  <div className={styles.itemEmoji}>{item.product.emoji}</div>
                  <div className={styles.itemInfo}>
                    <span className={styles.itemName}>{item.product.name}</span>
                    <span className={styles.itemUnit}>{item.product.unit}</span>
                  </div>
                  <div className={styles.itemControls}>
                    <QuantityStepper
                      value={item.quantity}
                      onChange={(q) => updateQuantity(item.product.id, q)}
                      min={0}
                    />
                    <span className={styles.itemPrice}>
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className={styles.footer}>
            <div className={styles.subtotalRow}>
              <span>{t('subtotal')}</span>
              <strong>{formatPrice(subtotal())}</strong>
            </div>
            <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={handleCheckout}>
              {t('checkout')} →
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
