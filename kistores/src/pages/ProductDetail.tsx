// src/pages/ProductDetail.tsx

import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useProduct } from '@/hooks/useProduct';
import { useCartStore } from '@/store/cartStore';
import { useUIStore } from '@/store/uiStore';
import { useT } from '@/hooks/useT';
import { formatPrice } from '@/utils/format';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { ProductCard } from '@/components/ui/ProductCard';
import { Spinner } from '@/components/ui/Spinner';
import { FloatingCartButton } from '@/components/ui/FloatingCartButton';
import styles from './ProductDetail.module.css';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const t = useT();
  const language = useUIStore((s) => s.language);
  const { data, loading, error } = useProduct(id!);
  const { items, addItem, updateQuantity } = useCartStore();
  const [added, setAdded] = useState(false);

  if (loading) {
    return (
      <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spinner size={40} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state">
            <div className="empty-state-emoji">😕</div>
            <p className="empty-state-title">{t('productNotFound')}</p>
            <button className="btn btn-primary" onClick={() => navigate('/')}>{t('backToHome')}</button>
          </div>
        </div>
      </div>
    );
  }

  const { product, related } = data;
  const cartItem = items.find((i) => i.product.id === product.id);
  const qty = cartItem?.quantity ?? 0;

  const displayName = language === 'hi' ? product.nameHi : product.name;
  const displayDesc = language === 'hi' ? product.descriptionHi : product.description;

  const handleAdd = () => {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="page">
      <div className="bg-mesh" />
      <div className="container">
        {/* Back */}
        <button className={styles.back} onClick={() => navigate(-1)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          {t('backToHome')}
        </button>

        {/* Product hero */}
        <div className={`glass ${styles.hero}`}>
          <div className={styles.emojiSection}>
            <div className={styles.emojiWrap}>
              <span className={styles.emoji}>{product.emoji}</span>
            </div>
          </div>

          <div className={styles.details}>
            <div className={styles.categoryBadge}>{product.category}</div>
            <h1 className={styles.name}>{displayName}</h1>
            <p className={styles.desc}>{displayDesc}</p>

            <div className={styles.meta}>
              <span className={styles.unit}>{product.unit}</span>
              <span className={product.inStock ? styles.inStock : styles.outOfStock}>
                {product.inStock ? `✓ ${t('inStock')}` : t('outOfStock')}
              </span>
            </div>

            <div className={styles.priceRow}>
              <span className={styles.price}>{formatPrice(product.price)}</span>
              {product.inStock && (
                <div className={styles.cartControls}>
                  {qty === 0 ? (
                    <button
                      className="btn btn-primary"
                      onClick={handleAdd}
                      style={{ minWidth: 140 }}
                    >
                      {added ? `✓ ${t('addedToCart')}` : `+ ${t('addToCart')}`}
                    </button>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <QuantityStepper
                        value={qty}
                        onChange={(q) => updateQuantity(product.id, q)}
                        min={0}
                      />
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                        {formatPrice(product.price * qty)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className={styles.related}>
            <h2 className={styles.relatedTitle}>{t('relatedProducts')}</h2>
            <div className="product-grid">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      <FloatingCartButton />
    </div>
  );
}
