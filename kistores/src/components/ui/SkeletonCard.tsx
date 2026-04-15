// src/components/ui/SkeletonCard.tsx

export function SkeletonCard() {
  return (
    <div style={{
      background: 'var(--bg-glass)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
    }}>
      <div className="skeleton" style={{ height: 90 }} />
      <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div className="skeleton" style={{ height: 14, width: '80%', borderRadius: 4 }} />
        <div className="skeleton" style={{ height: 11, width: '60%', borderRadius: 4 }} />
        <div className="skeleton" style={{ height: 10, width: '40%', borderRadius: 4 }} />
      </div>
      <div style={{ padding: '8px 12px 10px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="skeleton" style={{ height: 18, width: 56, borderRadius: 4 }} />
        <div className="skeleton" style={{ height: 28, width: 52, borderRadius: 6 }} />
      </div>
    </div>
  );
}
