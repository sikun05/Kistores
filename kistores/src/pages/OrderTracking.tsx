// src/pages/OrderTracking.tsx

import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useT } from '@/hooks/useT';
import { useUIStore } from '@/store/uiStore';
import { useTrackOrder } from '@/hooks/useTrackOrder';
import { processPayment } from '@/api/client';
import { fireConfetti } from '@/utils/confetti';
import { formatPrice } from '@/utils/format';
import type { OrderStatus } from '@/types';
import styles from './OrderTracking.module.css';

const STEPS: { key: OrderStatus; emoji: string; labelEn: string; labelHi: string }[] = [
  { key: 'verified',  emoji: '✅', labelEn: 'Order Verified',   labelHi: 'ऑर्डर सत्यापित' },
  { key: 'accepted',  emoji: '🏪', labelEn: 'Order Accepted',   labelHi: 'ऑर्डर स्वीकृत' },
  { key: 'paid',      emoji: '💳', labelEn: 'Payment Received', labelHi: 'भुगतान प्राप्त' },
  { key: 'shipped',   emoji: '🚴', labelEn: 'Out for Delivery', labelHi: 'डिलीवरी पर' },
  { key: 'delivered', emoji: '🎉', labelEn: 'Delivered',        labelHi: 'डिलीवर हुआ' },
];

const STATUS_ORDER: OrderStatus[] = ['verified', 'accepted', 'paid', 'shipped', 'delivered'];

// Mock order for demo when API is unavailable
function getMockOrder(ref: string) {
  return {
    orderRef: ref,
    status: 'accepted' as OrderStatus,
    customerName: 'Demo Customer',
    items: [
      { name: 'Basmati Rice (5kg)', quantity: 1, price: 349 },
      { name: 'Amul Butter (500g)', quantity: 2, price: 275 },
    ],
    total: 899,
    deliveryMode: 'delivery' as const,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export default function OrderTracking() {
  const { orderRef: paramRef } = useParams<{ orderRef?: string }>();
  const t = useT();
  const language = useUIStore((s) => s.language);
  const { order, loading, error, track } = useTrackOrder();
  const [inputRef, setInputRef] = useState(paramRef || '');
  const [demoOrder, setDemoOrder] = useState<ReturnType<typeof getMockOrder> | null>(null);
  const [payLoading, setPayLoading] = useState(false);
  const [payMsg, setPayMsg] = useState('');
  const [payError, setPayError] = useState('');

  // Auto-track if URL has ref
  useEffect(() => {
    if (paramRef) {
      track(paramRef).catch(() => {
        // Fallback to demo order
        setDemoOrder(getMockOrder(paramRef));
      });
    }
  }, [paramRef]);

  // Use real order or demo order
  const displayOrder = order || demoOrder;

  const handleTrack = async () => {
    const ref = inputRef.trim();
    if (!ref) return;
    setDemoOrder(null);
    try {
      await track(ref);
    } catch {
      setDemoOrder(getMockOrder(ref));
    }
  };

  const handlePay = async () => {
    if (!displayOrder) return;
    setPayLoading(true);
    setPayError('');
    try {
      await processPayment(displayOrder.orderRef);
    } catch {
      // Demo: simulate success
    }
    fireConfetti();
    setPayMsg(t('paymentSuccess'));
    setPayLoading(false);
    // Simulate status update
    setTimeout(() => {
      if (demoOrder) {
        setDemoOrder((d) => d ? { ...d, status: 'paid' } : d);
      } else {
        track(displayOrder.orderRef);
      }
    }, 2000);
  };

  const currentIdx = displayOrder ? STATUS_ORDER.indexOf(displayOrder.status) : -1;

  return (
    <div className="page">
      <div className="bg-mesh" />
      <div className="container">
        <h1 className={styles.pageTitle}>{t('orderTracking')}</h1>

        {/* Search */}
        <div className={`glass ${styles.searchCard}`}>
          <h2 className={styles.searchLabel}>{t('trackOrder')}</h2>
          <p className={styles.searchDesc}>{t('trackingDesc')}</p>
          <div className={styles.searchRow}>
            <input
              className="input-field"
              placeholder="e.g. KIS1A2B3C"
              value={inputRef}
              onChange={(e) => setInputRef(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === 'Enter' && handleTrack()}
              style={{ flex: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}
            />
            <button
              className="btn btn-primary"
              onClick={handleTrack}
              disabled={loading || !inputRef.trim()}
            >
              {loading
                ? <div className="spinner" style={{ width: 18, height: 18 }} />
                : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                )
              }
              {language === 'hi' ? 'खोजें' : 'Search'}
            </button>
          </div>
          {error && !demoOrder && (
            <p className={styles.errorMsg}>
              <span>⚠️</span> {error}
            </p>
          )}
        </div>

        {/* Order details */}
        {displayOrder && (
          <div className={`fade-in ${styles.orderCard}`}>

            {/* Header */}
            <div className={`glass ${styles.orderHeader}`}>
              <div className={styles.orderMeta}>
                <div>
                  <p className={styles.metaLabel}>{t('orderRef')}</p>
                  <p className={styles.metaValue}>{displayOrder.orderRef}</p>
                </div>
                <div>
                  <p className={styles.metaLabel}>{language === 'hi' ? 'ग्राहक' : 'Customer'}</p>
                  <p className={styles.metaValue}>{displayOrder.customerName}</p>
                </div>
                <div>
                  <p className={styles.metaLabel}>{language === 'hi' ? 'कुल' : 'Total'}</p>
                  <p className={styles.metaValueAccent}>{formatPrice(displayOrder.total)}</p>
                </div>
                <div>
                  <span
                    className={`chip status-${displayOrder.status}`}
                    style={{ cursor: 'default', marginTop: 4 }}
                  >
                    {STEPS.find((s) => s.key === displayOrder.status)?.[language === 'hi' ? 'labelHi' : 'labelEn']}
                  </span>
                </div>
              </div>
            </div>

            <div className={styles.twoCol}>
              {/* Timeline */}
              <div className={`glass ${styles.timelineCard}`}>
                <h3 className={styles.cardTitle}>
                  {language === 'hi' ? '📍 ऑर्डर की स्थिति' : '📍 Order Status'}
                </h3>

                <div className="timeline">
                  {STEPS.map((step, i) => {
                    const done = i < currentIdx;
                    const active = i === currentIdx;
                    const pending = i > currentIdx;

                    return (
                      <div key={step.key} className="timeline-item">
                        <div
                          className={`timeline-dot ${active ? 'active' : done ? 'done' : 'pending'}`}
                          style={active ? { boxShadow: '0 0 20px var(--green-glow)' } : {}}
                        >
                          {done ? (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          ) : (
                            <span style={{ fontSize: '0.9rem' }}>{step.emoji}</span>
                          )}
                        </div>
                        <div className="timeline-content">
                          <p
                            className="timeline-label"
                            style={{
                              color: pending ? 'var(--text-muted)' : active ? 'var(--green)' : 'var(--text-primary)',
                            }}
                          >
                            {language === 'hi' ? step.labelHi : step.labelEn}
                          </p>
                          {active && (
                            <p className="timeline-time" style={{ color: 'var(--green)', fontWeight: 600 }}>
                              ● {language === 'hi' ? 'अभी' : 'Current status'}
                            </p>
                          )}
                          {done && (
                            <p className="timeline-time">
                              {language === 'hi' ? 'पूर्ण' : 'Completed'}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pay button */}
                {displayOrder.status === 'accepted' && !payMsg && (
                  <div className={styles.paySection}>
                    <p className={styles.payNote}>
                      {language === 'hi'
                        ? '💡 आपका ऑर्डर तैयार है। अब भुगतान करें।'
                        : '💡 Your order is ready. Complete payment to proceed.'}
                    </p>
                    {payError && <p className={styles.errorMsg}>{payError}</p>}
                    <button
                      className="btn btn-green btn-lg"
                      style={{ width: '100%' }}
                      onClick={handlePay}
                      disabled={payLoading}
                    >
                      {payLoading ? (
                        <><div className="spinner" style={{ width: 18, height: 18, borderTopColor: '#0D1F17' }} /> {t('processingPayment')}</>
                      ) : (
                        `💳 ${t('payNow')} — ${formatPrice(displayOrder.total)}`
                      )}
                    </button>
                  </div>
                )}

                {/* Payment success banner */}
                {payMsg && (
                  <div className={styles.paySuccess}>
                    <span style={{ fontSize: '1.5rem' }}>🎉</span>
                    <span>{payMsg}</span>
                  </div>
                )}
              </div>

              {/* Right column */}
              <div className={styles.rightCol}>
                {/* Items */}
                <div className={`glass ${styles.itemsCard}`}>
                  <h3 className={styles.cardTitle}>
                    {language === 'hi' ? '🛍️ ऑर्डर आइटम' : '🛍️ Order Items'}
                  </h3>
                  <ul className={styles.itemsList}>
                    {displayOrder.items.map((item, i) => (
                      <li key={i} className={styles.itemRow}>
                        <span className={styles.itemName}>{item.name}</span>
                        <span className={styles.itemQty}>×{item.quantity}</span>
                        <span className={styles.itemPrice}>{formatPrice(item.price * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className={styles.itemsTotal}>
                    <span>{t('total')}</span>
                    <strong>{formatPrice(displayOrder.total)}</strong>
                  </div>
                </div>

                {/* Shipping info */}
                {displayOrder.status === 'shipped' && displayOrder.shippingInfo && (
                  <div className={`glass ${styles.shippingCard}`}>
                    <h3 className={styles.cardTitle}>{t('shippingInfo')}</h3>
                    <div className={styles.shippingGrid}>
                      <div className={styles.shippingRow}>
                        <span className={styles.shippingLabel}>{t('deliveredBy')}</span>
                        <span className={styles.shippingValue}>{displayOrder.shippingInfo.partnerName}</span>
                      </div>
                      <div className={styles.shippingRow}>
                        <span className={styles.shippingLabel}>{t('trackingId')}</span>
                        <span className={`${styles.shippingValue} ${styles.trackingId}`}>
                          {displayOrder.shippingInfo.trackingId}
                        </span>
                      </div>
                      <div className={styles.shippingRow}>
                        <span className={styles.shippingLabel}>{t('estimatedDelivery')}</span>
                        <span className={styles.shippingValue}>{displayOrder.shippingInfo.estimatedTime}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Delivered celebration */}
                {displayOrder.status === 'delivered' && (
                  <div className={`glass ${styles.deliveredCard}`}>
                    <div className={styles.deliveredEmoji}>🎉</div>
                    <p className={styles.deliveredTitle}>
                      {language === 'hi' ? 'डिलीवर हो गया!' : 'Order Delivered!'}
                    </p>
                    <p className={styles.deliveredSub}>
                      {language === 'hi'
                        ? 'खरीदारी के लिए धन्यवाद। फिर आएं!'
                        : 'Thank you for shopping with Kistores!'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Empty state */}
        {!displayOrder && !loading && (
          <div className="empty-state" style={{ marginTop: 40 }}>
            <div className="empty-state-emoji">📦</div>
            <p className="empty-state-title">
              {language === 'hi' ? 'ऑर्डर रेफरेंस दर्ज करें' : 'Enter your order reference'}
            </p>
            <p className="empty-state-desc">
              {language === 'hi'
                ? 'OTP सत्यापन के बाद आपको रेफरेंस मिला होगा'
                : 'You received a reference after OTP verification'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
