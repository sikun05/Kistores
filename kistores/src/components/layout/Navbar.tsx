// src/components/layout/Navbar.tsx

import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '@/store/cartStore';
import { useUIStore } from '@/store/uiStore';
import { useT } from '@/hooks/useT';
import styles from './Navbar.module.css';

export function Navbar() {
  const t = useT();
  const totalItems = useCartStore((s) => s.totalItems());
  const { toggleLanguage, setCartOpen } = useUIStore();
  const navigate = useNavigate();

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        {/* Logo */}
        <Link to="/" className={styles.logo}>
          <span className={styles.logoIcon}>🛒</span>
          <div>
            <span className={styles.logoName}>{t('storeName')}</span>
            <span className={styles.logoTag}>{t('tagline')}</span>
          </div>
        </Link>

        {/* Actions */}
        <div className={styles.actions}>
          {/* Track order */}
          <button
            className={`btn btn-ghost btn-sm ${styles.trackBtn}`}
            onClick={() => navigate('/track')}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span className={styles.trackLabel}>Track</span>
          </button>

          {/* Language */}
          <button
            className={`btn btn-ghost btn-sm ${styles.langBtn}`}
            onClick={toggleLanguage}
            title="Toggle language"
          >
            {t('language')}
          </button>

          {/* Cart */}
          <button
            className={styles.cartBtn}
            onClick={() => setCartOpen(true)}
            aria-label={`${t('cart')}, ${totalItems} items`}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {totalItems > 0 && (
              <span className="badge">{totalItems}</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
