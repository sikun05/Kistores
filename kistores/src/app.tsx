// src/App.tsx

import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { CartDrawer } from '@/components/layout/CartDrawer';
import { Spinner } from '@/components/ui/Spinner';

const Home          = lazy(() => import('@/pages/Home'));
const ProductDetail = lazy(() => import('@/pages/ProductDetail'));
const Checkout      = lazy(() => import('@/pages/Checkout'));
const OtpVerify     = lazy(() => import('@/pages/OtpVerify'));
const OrderTracking = lazy(() => import('@/pages/OrderTracking'));

function PageLoader() {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '80dvh',
    }}>
      <Spinner size={36} />
    </div>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <CartDrawer />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/"                    element={<Home />} />
          <Route path="/product/:id"         element={<ProductDetail />} />
          <Route path="/checkout"            element={<Checkout />} />
          <Route path="/verify/:orderRef"    element={<OtpVerify />} />
          <Route path="/track"               element={<OrderTracking />} />
          <Route path="/track/:orderRef"     element={<OrderTracking />} />
          {/* Catch-all */}
          <Route path="*" element={<Home />} />
        </Routes>
      </Suspense>
    </>
  );
}
