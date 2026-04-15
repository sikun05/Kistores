// src/hooks/useProduct.ts

import { useState, useEffect } from 'react';
import { fetchProduct, type ProductDetailResponse } from '@/api/client';
import { MOCK_PRODUCTS } from '@/api/mockData';

interface UseProductResult {
  data: ProductDetailResponse | null;
  loading: boolean;
  error: string | null;
}

export function useProduct(id: string): UseProductResult {
  const [data, setData] = useState<ProductDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchProduct(id)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch(() => {
        if (!cancelled) {
          // Fallback to mock
          const product = MOCK_PRODUCTS.find((p) => p.id === id);
          if (product) {
            const related = MOCK_PRODUCTS.filter(
              (p) => p.category === product.category && p.id !== id
            ).slice(0, 4);
            setData({ product, related });
          } else {
            setError('Product not found');
          }
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [id]);

  return { data, loading, error };
}
