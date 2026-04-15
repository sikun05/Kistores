// src/components/ui/ProductCard.tsx

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCartStore } from '@/store/cartStore';
import { useUIStore } from '@/store/uiStore';
import { useT } from '@/hooks/useT';
import { formatPrice } from '@/utils/format';
import { QuantityStepper } from './QuantityStepper';
import type { Product } from '@/types';
import styles from './ProductCard.module.css';

interface Props {
  product: Product;
  style?: React.CSSProperties;
}

export function ProductCard({ product, style }: Props) {
  const t = useT();
  const language = useUIStore((s) => s.language);
  const { items, addItem, updateQuantity } = useCartStore();
  const [flash, setFlash] = useState(false);

  const cartItem = items.find((i) => i.product.id === product.id);
  const qty = cartItem?.quantity ?? 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product);
    setFlash(true);
    setTimeout(() => setFlash(false), 600);
  };

  const handleQty = (e: React.MouseEvent | React.TouchEvent, newQty: number) => {
    e.preventDefault();
    e.stopPropagation();
    updateQuantity(product.id, newQty);
  };

  const displayName = language === 'hi' ? product.nameHi : product.name;
  const displayDesc = language === 'hi' ? product.descriptionHi : product.description;

  return (
    <Link to={`/product/${product.id}`} className={styles.card} style={style}>
      {/* Emoji */}
      <div className={`${styles.emojiWrap} ${flash ? 'pop' : ''}`}>
        <span className={styles.emoji}>{product.emoji}</span>
        {!product.inStock && (
          <div className={styles.outOfStock}>{t('outOfStock')}</div>
        )}
      </div>

      {/* Info */}
      <div className={styles.info}>
        <p className={styles.name}>{displayName}</p>
        <p className={styles.desc}>{displayDesc}</p>
        <span className={styles.unit}>{product.unit}</span>
      </div>

      {/* Footer */}
      <div className={styles.footer}>
        <span className={styles.price}>{formatPrice(product.price)}</span>

        {product.inStock ? (
          qty === 0 ? (
            <button
              className={`btn btn-primary btn-sm ${styles.addBtn}`}
              onClick={handleAdd}
            >
              {flash ? '✓' : t('addToCart')}
            </button>
          ) : (
            <div onClick={(e) => e.preventDefault()}>
              <QuantityStepper
                value={qty}
                onChange={(q) => updateQuantity(product.id, q)}
                min={0}
              />
            </div>
          )
        ) : (
          <span className={styles.unavailable}>—</span>
        )}
      </div>
    </Link>
  );
}
