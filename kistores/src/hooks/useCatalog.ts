// src/hooks/useCatalog.ts

import { useState, useEffect } from 'react';
import { fetchCatalog } from '@/api/client';
import { MOCK_PRODUCTS } from '@/api/mockData';
import type { Product } from '@/types';

interface UseCatalogResult {
  products: Product[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useCatalog(): UseCatalogResult {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchCatalog()
      .then((data) => {
        if (!cancelled) setProducts(data);
      })
      .catch(() => {
        if (!cancelled) {
          // Fall back to mock data in dev
          setProducts(MOCK_PRODUCTS);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [tick]);

  return { products, loading, error, refetch: () => setTick((t) => t + 1) };
}
