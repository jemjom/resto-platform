'use client';

import Link from 'next/link';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';

export default function AboutPage() {
  const itemCount = useCartStore((s) => s.getItemCount());
  const { isAuthenticated, logout } = useAuthStore();

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <Link href="/" className="navbar-logo">🍽️ <span>Le Bistro Gourmand</span></Link>
          <ul className="navbar-links">
            <li><Link href="/">Accueil</Link></li>
            <li><Link href="/menu">Menu</Link></li>
            <li><Link href="/about" className="active">À propos</Link></li>
          </ul>
          <div className="navbar-actions">
            <Link href="/cart" className="navbar-cart">
              🛒 {itemCount > 0 && <span className="navbar-cart-badge">{itemCount}</span>}
            </Link>
            {isAuthenticated ? (
              <button onClick={logout} className="btn btn-ghost btn-sm">Déconnexion</button>
            ) : (
              <Link href="/login" className="btn btn-primary btn-sm">Connexion</Link>
            )}
          </div>
        </div>
      </nav>

      <main className="page">
        {/* Hero */}
        <section className="section" style={{ paddingTop: '48px', paddingBottom: '32px' }}>
          <div className="container">
            <div className="section-header">
              <div className="section-tag">Notre histoire</div>
              <h1 className="section-title">À propos du Bistro Gourmand</h1>
              <p className="section-subtitle">
                Une passion pour la cuisine française authentique depuis 2018
              </p>
            </div>
          </div>
        </section>

        {/* Story */}
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container" style={{ maxWidth: '800px' }}>
            <div className="card" style={{ border: 'none', background: 'transparent' }}>
              <div className="card-body" style={{ padding: 0 }}>
                <div style={{
                  width: '100%', height: '350px', borderRadius: 'var(--radius-xl)',
                  background: 'linear-gradient(135deg, rgba(232, 93, 38, 0.2), rgba(245, 166, 35, 0.1))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '6rem', marginBottom: '48px',
                }}>🍽️</div>

                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', fontWeight: '700', marginBottom: '16px' }}>
                  Une cuisine de <span style={{ color: 'var(--color-primary)' }}>passion</span>
                </h2>
                <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.8', marginBottom: '24px', fontSize: '1.05rem' }}>
                  Fondé en 2018, Le Bistro Gourmand est né de l&apos;ambition de créer un lieu où la tradition culinaire française
                  rencontre l&apos;innovation gastronomique. Notre chef, formé dans les plus grandes maisons parisiennes,
                  sélectionne chaque jour les meilleurs produits frais et de saison pour vous offrir une expérience
                  culinaire unique.
                </p>
                <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.8', marginBottom: '24px', fontSize: '1.05rem' }}>
                  Nous croyons que chaque repas est un moment de partage et de découverte. C&apos;est pourquoi nous mettons
                  tout notre savoir-faire au service de votre plaisir gustatif, que ce soit en salle, en terrasse
                  ou livré directement chez vous.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="section" style={{ background: 'var(--color-bg-secondary)' }}>
          <div className="container">
            <div className="section-header">
              <div className="section-tag">Nos valeurs</div>
              <h2 className="section-title">Ce qui nous définit</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
              {[
                { emoji: '🥬', title: 'Produits frais', desc: 'Nous sélectionnons uniquement des produits frais et de saison, auprès de producteurs locaux.' },
                { emoji: '👨‍🍳', title: 'Savoir-faire', desc: 'Notre équipe de cuisiniers passionnés perpétue la tradition française avec créativité.' },
                { emoji: '🌱', title: 'Éco-responsable', desc: 'Emballages biodégradables, circuits courts et réduction du gaspillage alimentaire.' },
                { emoji: '💝', title: 'Service client', desc: 'Votre satisfaction est notre priorité. Nous vous offrons un service attentionné et réactif.' },
                { emoji: '🚚', title: 'Livraison rapide', desc: 'Livraison en 30 minutes en moyenne dans un rayon de 10 km autour du restaurant.' },
                { emoji: '🔒', title: 'Paiement sécurisé', desc: 'Transactions sécurisées par Stripe, leader mondial du paiement en ligne.' },
              ].map((value) => (
                <div key={value.title} className="stat-card" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>{value.emoji}</div>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: '600', marginBottom: '8px' }}>{value.title}</h3>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: '1.6' }}>{value.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="section">
          <div className="container" style={{ maxWidth: '600px', textAlign: 'center' }}>
            <h2 className="section-title">Contactez-nous</h2>
            <p className="section-subtitle" style={{ marginBottom: '32px' }}>
              Une question ? Un commentaire ? Nous sommes à votre écoute.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span style={{ fontSize: '1.5rem' }}>📍</span>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: '600' }}>Adresse</div>
                  <div style={{ color: 'var(--color-text-muted)' }}>123 Rue de la Gastronomie, 75001 Paris</div>
                </div>
              </div>
              <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span style={{ fontSize: '1.5rem' }}>📞</span>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: '600' }}>Téléphone</div>
                  <div style={{ color: 'var(--color-text-muted)' }}>01 23 45 67 89</div>
                </div>
              </div>
              <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span style={{ fontSize: '1.5rem' }}>🕐</span>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: '600' }}>Horaires</div>
                  <div style={{ color: 'var(--color-text-muted)' }}>Lundi - Dimanche : 11h00 - 23h00</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} Le Bistro Gourmand. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
