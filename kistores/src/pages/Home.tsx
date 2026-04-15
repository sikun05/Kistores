// src/pages/Home.tsx

import { useState, useMemo } from 'react';
import { useCatalog } from '@/hooks/useCatalog';
import { useUIStore } from '@/store/uiStore';
import { useT } from '@/hooks/useT';
import { ProductCard } from '@/components/ui/ProductCard';
import { SkeletonCard } from '@/components/ui/SkeletonCard';
import { FloatingCartButton } from '@/components/ui/FloatingCartButton';
import { getGreeting, getGreetingHi } from '@/utils/format';
import type { Category } from '@/types';
import styles from './Home.module.css';

const CATEGORIES: { key: string; label: string; labelHi: string; emoji: string }[] = [
  { key: 'all', label: 'All', labelHi: 'सभी', emoji: '🏪' },
  { key: 'Grocery', label: 'Grocery', labelHi: 'किराना', emoji: '🌾' },
  { key: 'Dairy', label: 'Dairy', labelHi: 'डेयरी', emoji: '🥛' },
  { key: 'Snacks', label: 'Snacks', labelHi: 'स्नैक्स', emoji: '🍿' },
  { key: 'Beverages', label: 'Beverages', labelHi: 'पेय', emoji: '🥤' },
  { key: 'Household', label: 'Household', labelHi: 'घरेलू', emoji: '🏠' },
];

export default function Home() {
  const t = useT();
  const language = useUIStore((s) => s.language);
  const { products, loading, error, refetch } = useCatalog();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let list = products;
    if (activeCategory !== 'all') {
      list = list.filter((p) => p.category === activeCategory);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.nameHi.includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    return list;
  }, [products, activeCategory, search]);

  const greeting = language === 'hi' ? `${t('greeting')} ${getGreetingHi()}` : `Good ${getGreeting()}`;

  return (
    <div className="page">
      <div className="bg-mesh" />

      {/* Hero */}
      <section className={styles.hero}>
        <div className="container">
          <p className={styles.greeting}>{greeting} 👋</p>
          <h1 className={styles.headline}>
            {language === 'hi' ? 'आपकी किराना दुकान,' : 'Your kiryana store,'}
            <br />
            <span className={styles.headlineAccent}>
              {language === 'hi' ? 'दरवाज़े पर डिलीवर' : 'delivered to your door'}
            </span>
          </h1>

          {/* Search */}
          <div className={`search-bar ${styles.search}`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              placeholder={t('searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoComplete="off"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                style={{ background: 'none', color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1, padding: 0 }}
              >
                ×
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className={styles.catSection}>
        <div className="container">
          <div className={styles.catScroll}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                className={`chip ${activeCategory === cat.key ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.key)}
              >
                <span>{cat.emoji}</span>
                {language === 'hi' ? cat.labelHi : cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Products */}
      <section className={styles.productsSection}>
        <div className="container">
          {/* Section header */}
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              {activeCategory === 'all'
                ? language === 'hi' ? 'सभी उत्पाद' : 'All Products'
                : CATEGORIES.find((c) => c.key === activeCategory)?.[language === 'hi' ? 'labelHi' : 'label']}
            </h2>
            {!loading && (
              <span className={styles.count}>
                {filtered.length} {language === 'hi' ? 'उत्पाद' : 'items'}
              </span>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className={styles.errorBox}>
              <p>{t('error')}</p>
              <button className="btn btn-ghost btn-sm" onClick={refetch}>{t('retry')}</button>
            </div>
          )}

          {/* Grid */}
          <div className="product-grid">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
              : filtered.map((p, i) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    style={{ animationDelay: `${i * 40}ms` }}
                  />
                ))}
          </div>

          {!loading && filtered.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-emoji">🔍</div>
              <p className="empty-state-title">
                {language === 'hi' ? 'कोई उत्पाद नहीं मिला' : 'No products found'}
              </p>
              <p className="empty-state-desc">
                {language === 'hi' ? 'कोई अन्य खोज शब्द आज़माएं' : 'Try a different search or category'}
              </p>
            </div>
          )}
        </div>
      </section>

      <FloatingCartButton />
    </div>
  );
}
