'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '4rem', marginBottom: '16px' }}>✅</div>
        <h1 className="auth-title" style={{ color: 'var(--color-success)' }}>Paiement réussi !</h1>
        <p className="auth-subtitle">
          Votre commande a bien été enregistrée et nous commençons la préparation.
        </p>
        {sessionId && (
          <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '24px' }}>
            Référence: {sessionId.slice(0, 20)}...
          </p>
        )}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/orders" className="btn btn-primary">
            📦 Voir mes commandes
          </Link>
          <Link href="/menu" className="btn btn-outline">
            🍽️ Commander à nouveau
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="loading-page"><div className="spinner" /></div>}>
      <SuccessContent />
    </Suspense>
  );
}
