'use client';

import Link from 'next/link';

export default function PaymentCancelPage() {
  return (
    <div className="auth-page">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '4rem', marginBottom: '16px' }}>❌</div>
        <h1 className="auth-title" style={{ color: 'var(--color-error)' }}>Paiement annulé</h1>
        <p className="auth-subtitle">
          Votre paiement a été annulé. Aucun montant n&apos;a été débité.
          Votre panier a été conservé.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '24px' }}>
          <Link href="/cart" className="btn btn-primary">
            🛒 Retour au panier
          </Link>
          <Link href="/menu" className="btn btn-outline">
            🍽️ Voir le menu
          </Link>
        </div>
      </div>
    </div>
  );
}
