'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import { categoriesApi, productsApi } from '@/lib/api';
import toast from 'react-hot-toast';

// ==================== NAVBAR COMPONENT ====================
function Navbar() {
  const itemCount = useCartStore((s) => s.getItemCount());
  const { isAuthenticated, user, logout } = useAuthStore();

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link href="/" className="navbar-logo">
          🍽️ <span>Le Bistro Gourmand</span>
        </Link>

        <ul className="navbar-links">
          <li><Link href="/">Accueil</Link></li>
          <li><Link href="/menu">Menu</Link></li>
          <li><Link href="/about">À propos</Link></li>
          {isAuthenticated && user?.role === 'ADMIN' && (
            <li><Link href="/admin">Admin</Link></li>
          )}
        </ul>

        <div className="navbar-actions">
          <Link href="/cart" className="navbar-cart">
            🛒
            {itemCount > 0 && <span className="navbar-cart-badge">{itemCount}</span>}
          </Link>

          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Link href="/orders" className="btn btn-ghost btn-sm">
                Mes commandes
              </Link>
              <button onClick={logout} className="btn btn-ghost btn-sm">
                Déconnexion
              </button>
            </div>
          ) : (
            <Link href="/login" className="btn btn-primary btn-sm">
              Connexion
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

// ==================== PRODUCT CARD ====================
function ProductCard({ product }: { product: any }) {
  const addItem = useCartStore((s) => s.addItem);

  const handleAdd = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.image,
    });
    toast.success(`${product.name} ajouté au panier !`);
  };

  return (
    <div className="card">
      <div className="card-image">
        <div style={{
          width: '100%',
          height: '100%',
          background: `linear-gradient(135deg, hsl(${Math.random() * 360}, 60%, 20%), hsl(${Math.random() * 360}, 60%, 15%))`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '3rem',
        }}>
          {product.category?.name === 'Boissons' ? '🥤' :
           product.category?.name === 'Desserts' ? '🍰' :
           product.category?.name === 'Burgers' ? '🍔' :
           product.category?.name === 'Pizzas' ? '🍕' :
           product.category?.name === 'Entrées' ? '🥗' : '🍽️'}
        </div>
        {product.popular && (
          <span style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            background: 'var(--gradient-primary)',
            color: 'white',
            padding: '4px 12px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.75rem',
            fontWeight: '600',
          }}>
            ⭐ Populaire
          </span>
        )}
      </div>
      <div className="card-body">
        <h3 className="card-title">{product.name}</h3>
        <p className="card-description">{product.description}</p>
        <div className="card-footer">
          <span className="card-price">{Number(product.price).toFixed(2)} €</span>
          <button className="btn btn-primary btn-sm" onClick={handleAdd}>
            + Ajouter
          </button>
        </div>
        {product.preparationTime && (
          <div style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
            ⏱️ {product.preparationTime} min
          </div>
        )}
      </div>
    </div>
  );
}

// ==================== FOOTER COMPONENT ====================
function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">🍽️ Le Bistro Gourmand</div>
            <p className="footer-description">
              Cuisine française authentique, préparée avec passion et livrée chez vous.
              Des produits frais et de saison pour une expérience culinaire inoubliable.
            </p>
          </div>
          <div>
            <h4 className="footer-title">Navigation</h4>
            <ul className="footer-links">
              <li><Link href="/">Accueil</Link></li>
              <li><Link href="/menu">Menu</Link></li>
              <li><Link href="/about">À propos</Link></li>
              <li><Link href="/cart">Panier</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="footer-title">Légal</h4>
            <ul className="footer-links">
              <li><a href="#">Conditions d&apos;utilisation</a></li>
              <li><a href="#">Politique de confidentialité</a></li>
              <li><a href="#">Mentions légales</a></li>
            </ul>
          </div>
          <div>
            <h4 className="footer-title">Contact</h4>
            <ul className="footer-links">
              <li>📍 123 Rue de la Gastronomie, Paris</li>
              <li>📞 01 23 45 67 89</li>
              <li>✉️ contact@bistro-gourmand.fr</li>
              <li>🕐 Lun-Dim: 11h00 - 23h00</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Le Bistro Gourmand. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}

// ==================== HOMEPAGE ====================
export default function HomePage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [popularProducts, setPopularProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          categoriesApi.getAll(true).catch(() => ({ data: [] })),
          productsApi.getPopular(8).catch(() => ({ data: [] })),
        ]);
        setCategories(catRes.data);
        setPopularProducts(prodRes.data);
      } catch {
        // API might not be running
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <>
      <Navbar />
      <main className="page">
        {/* Hero Section */}
        <section className="hero">
          <div className="container">
            <div className="hero-content">
              <div className="hero-badge">🔥 Nouveau — Commandez en ligne</div>
              <h1>
                Savourez la <span className="highlight">cuisine française</span> authentique
              </h1>
              <p>
                Découvrez notre carte raffinée, composée de produits frais et de saison.
                Commandez en ligne et faites-vous livrer ou venez déguster sur place.
              </p>
              <div className="hero-actions">
                <Link href="/menu" className="btn btn-primary btn-lg">
                  🍽️ Voir le menu
                </Link>
                <Link href="/about" className="btn btn-outline btn-lg">
                  En savoir plus
                </Link>
              </div>
              <div className="hero-stats">
                <div>
                  <div className="hero-stat-value">200+</div>
                  <div className="hero-stat-label">Clients satisfaits</div>
                </div>
                <div>
                  <div className="hero-stat-value">50+</div>
                  <div className="hero-stat-label">Plats au menu</div>
                </div>
                <div>
                  <div className="hero-stat-value">4.8</div>
                  <div className="hero-stat-label">Note moyenne</div>
                </div>
              </div>
            </div>
          </div>
          <div className="hero-decor" />
        </section>

        {/* Categories Section */}
        <section className="section">
          <div className="container">
            <div className="section-header">
              <div className="section-tag">Notre carte</div>
              <h2 className="section-title">Explorez nos catégories</h2>
              <p className="section-subtitle">
                Des entrées aux desserts, découvrez une cuisine soigneusement préparée
              </p>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '16px',
            }}>
              {(categories.length > 0 ? categories : [
                { name: 'Entrées', slug: 'entrees', _count: { products: 3 } },
                { name: 'Plats principaux', slug: 'plats', _count: { products: 4 } },
                { name: 'Burgers', slug: 'burgers', _count: { products: 3 } },
                { name: 'Pizzas', slug: 'pizzas', _count: { products: 3 } },
                { name: 'Desserts', slug: 'desserts', _count: { products: 4 } },
                { name: 'Boissons', slug: 'boissons', _count: { products: 5 } },
              ]).map((cat: any) => (
                <Link
                  key={cat.slug}
                  href={`/menu?category=${cat.slug}`}
                  className="card"
                  style={{ textAlign: 'center', cursor: 'pointer' }}
                >
                  <div style={{
                    padding: '32px 16px',
                    fontSize: '2.5rem',
                  }}>
                    {cat.name === 'Entrées' ? '🥗' :
                     cat.name === 'Plats principaux' ? '🍽️' :
                     cat.name === 'Burgers' ? '🍔' :
                     cat.name === 'Pizzas' ? '🍕' :
                     cat.name === 'Desserts' ? '🍰' :
                     cat.name === 'Boissons' ? '🥤' : '🍴'}
                  </div>
                  <div className="card-body" style={{ paddingTop: 0 }}>
                    <h3 className="card-title">{cat.name}</h3>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                      {cat._count?.products || 0} produits
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Popular Products */}
        <section className="section" style={{ background: 'var(--color-bg-secondary)' }}>
          <div className="container">
            <div className="section-header">
              <div className="section-tag">Les plus demandés</div>
              <h2 className="section-title">Nos plats populaires</h2>
              <p className="section-subtitle">
                Découvrez les favoris de nos clients
              </p>
            </div>
            {loading ? (
              <div className="loading-page"><div className="spinner" /></div>
            ) : (
              <div className="product-grid">
                {(popularProducts.length > 0 ? popularProducts : [
                  { id: '1', name: 'Classic Burger', description: 'Steak haché 180g, cheddar, salade, tomate', price: 14.90, popular: true, preparationTime: 15, category: { name: 'Burgers' } },
                  { id: '2', name: 'Pizza Margherita', description: 'Sauce tomate, mozzarella, basilic frais', price: 12.90, popular: true, preparationTime: 12, category: { name: 'Pizzas' } },
                  { id: '3', name: 'Salade Caesar', description: 'Laitue romaine, croûtons, parmesan, sauce Caesar', price: 9.90, popular: true, preparationTime: 10, category: { name: 'Entrées' } },
                  { id: '4', name: 'Tiramisu', description: 'Le classique italien au café et mascarpone', price: 8.90, popular: true, preparationTime: 5, category: { name: 'Desserts' } },
                ]).map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
            <div style={{ textAlign: 'center', marginTop: '48px' }}>
              <Link href="/menu" className="btn btn-outline btn-lg">
                Voir tout le menu →
              </Link>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="section">
          <div className="container" style={{ textAlign: 'center' }}>
            <h2 className="section-title">Prêt à commander ?</h2>
            <p className="section-subtitle" style={{ marginBottom: '32px' }}>
              Livraison rapide ou retrait sur place. Paiement sécurisé par Stripe.
            </p>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <div className="stat-card" style={{ padding: '24px 32px', textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🚚</div>
                <div style={{ fontWeight: '600' }}>Livraison rapide</div>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>30 min en moyenne</div>
              </div>
              <div className="stat-card" style={{ padding: '24px 32px', textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🔒</div>
                <div style={{ fontWeight: '600' }}>Paiement sécurisé</div>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Powered by Stripe</div>
              </div>
              <div className="stat-card" style={{ padding: '24px 32px', textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>⭐</div>
                <div style={{ fontWeight: '600' }}>Qualité garantie</div>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Produits frais et locaux</div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
