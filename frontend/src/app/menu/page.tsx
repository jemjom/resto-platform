'use client';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { categoriesApi, productsApi } from '@/lib/api';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import toast from 'react-hot-toast';

function MenuContent() {
  const searchParams = useSearchParams();
  const categorySlug = searchParams.get('category');

  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<string>('name');
  const addItem = useCartStore((s) => s.addItem);
  const itemCount = useCartStore((s) => s.getItemCount());
  const { isAuthenticated, user, logout } = useAuthStore();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          categoriesApi.getAll(true).catch(() => ({ data: [] })),
          productsApi.getAll({ available: 'true', limit: 100 }).catch(() => ({
            data: { data: sampleProducts },
          })),
        ]);
        setCategories(catRes.data);
        const productData = prodRes.data.data || prodRes.data;
        setProducts(Array.isArray(productData) ? productData : sampleProducts);
      } catch {
        setProducts(sampleProducts);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (categorySlug) setActiveCategory(categorySlug);
  }, [categorySlug]);

  const filteredProducts = activeCategory === 'all'
    ? products
    : products.filter((p: any) => p.category?.slug === activeCategory || p.categoryId === activeCategory);

  const sortedProducts = [...filteredProducts].sort((a: any, b: any) => {
    if (sortBy === 'price-asc') return Number(a.price) - Number(b.price);
    if (sortBy === 'price-desc') return Number(b.price) - Number(a.price);
    if (sortBy === 'popular') return (b.popular ? 1 : 0) - (a.popular ? 1 : 0);
    return a.name.localeCompare(b.name);
  });

  const handleAdd = (product: any) => {
    addItem({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.image,
    });
    toast.success(`${product.name} ajouté au panier !`);
  };

  const displayCategories = categories.length > 0 ? categories : sampleCategories;

  return (
    <>
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-inner">
          <Link href="/" className="navbar-logo">🍽️ <span>Le Bistro Gourmand</span></Link>
          <ul className="navbar-links">
            <li><Link href="/">Accueil</Link></li>
            <li><Link href="/menu" className="active">Menu</Link></li>
            {isAuthenticated && user?.role === 'ADMIN' && <li><Link href="/admin">Admin</Link></li>}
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
        <section className="section" style={{ paddingTop: '48px' }}>
          <div className="container">
            <div className="section-header">
              <div className="section-tag">Notre carte</div>
              <h1 className="section-title">Le Menu</h1>
              <p className="section-subtitle">Explorez notre sélection de plats préparés avec amour</p>
            </div>

            {/* Filters Row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div className="category-tabs">
                <button
                  className={`category-tab ${activeCategory === 'all' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('all')}
                >
                  Tous
                </button>
                {displayCategories.map((cat: any) => (
                  <button
                    key={cat.slug}
                    className={`category-tab ${activeCategory === cat.slug ? 'active' : ''}`}
                    onClick={() => setActiveCategory(cat.slug)}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="form-input"
                style={{ width: 'auto', minWidth: '180px' }}
              >
                <option value="name">Trier par nom</option>
                <option value="price-asc">Prix croissant</option>
                <option value="price-desc">Prix décroissant</option>
                <option value="popular">Populaires</option>
              </select>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="loading-page"><div className="spinner" /></div>
            ) : sortedProducts.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🍽️</div>
                <h3 className="empty-state-title">Aucun produit trouvé</h3>
                <p className="empty-state-text">Essayez une autre catégorie</p>
              </div>
            ) : (
              <div className="product-grid">
                {sortedProducts.map((product: any) => (
                  <div key={product.id} className="card">
                    <div className="card-image">
                      <div style={{
                        width: '100%', height: '100%',
                        background: `linear-gradient(135deg, hsl(${product.name.length * 25}, 50%, 18%), hsl(${product.name.length * 40}, 50%, 12%))`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem',
                      }}>
                        {product.category?.name === 'Boissons' ? '🥤' :
                         product.category?.name === 'Desserts' ? '🍰' :
                         product.category?.name === 'Burgers' ? '🍔' :
                         product.category?.name === 'Pizzas' ? '🍕' :
                         product.category?.name === 'Entrées' ? '🥗' : '🍽️'}
                      </div>
                      {product.popular && (
                        <span style={{
                          position: 'absolute', top: '12px', right: '12px',
                          background: 'var(--gradient-primary)', color: 'white',
                          padding: '4px 12px', borderRadius: 'var(--radius-full)',
                          fontSize: '0.75rem', fontWeight: '600',
                        }}>⭐ Populaire</span>
                      )}
                    </div>
                    <div className="card-body">
                      <h3 className="card-title">{product.name}</h3>
                      <p className="card-description">{product.description}</p>
                      <div className="card-footer">
                        <span className="card-price">{Number(product.price).toFixed(2)} €</span>
                        <button className="btn btn-primary btn-sm" onClick={() => handleAdd(product)}>
                          + Ajouter
                        </button>
                      </div>
                      {product.preparationTime && (
                        <div style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                          ⏱️ {product.preparationTime} min
                          {product.allergens && product.allergens.length > 0 && (
                            <span> · ⚠️ {product.allergens.join(', ')}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="loading-page"><div className="spinner" /></div>}>
      <MenuContent />
    </Suspense>
  );
}

// Sample data for when API is not available
const sampleCategories = [
  { name: 'Entrées', slug: 'entrees' },
  { name: 'Plats principaux', slug: 'plats' },
  { name: 'Burgers', slug: 'burgers' },
  { name: 'Pizzas', slug: 'pizzas' },
  { name: 'Desserts', slug: 'desserts' },
  { name: 'Boissons', slug: 'boissons' },
];

const sampleProducts = [
  { id: '1', name: 'Salade Caesar', description: 'Laitue romaine, croûtons, parmesan, sauce Caesar', price: 9.90, popular: true, preparationTime: 10, category: { name: 'Entrées', slug: 'entrees' }, allergens: ['gluten', 'lactose'] },
  { id: '2', name: 'Soupe à l\'oignon', description: 'Soupe gratinée traditionnelle', price: 8.50, preparationTime: 5, category: { name: 'Entrées', slug: 'entrees' } },
  { id: '3', name: 'Steak Frites', description: 'Entrecôte 300g, frites maison, sauce au poivre', price: 22.90, popular: true, preparationTime: 25, category: { name: 'Plats principaux', slug: 'plats' } },
  { id: '4', name: 'Saumon Grillé', description: 'Pavé de saumon, légumes de saison', price: 19.90, preparationTime: 20, category: { name: 'Plats principaux', slug: 'plats' }, allergens: ['poisson'] },
  { id: '5', name: 'Classic Burger', description: 'Steak haché 180g, cheddar, salade, tomate', price: 14.90, popular: true, preparationTime: 15, category: { name: 'Burgers', slug: 'burgers' }, allergens: ['gluten', 'lactose'] },
  { id: '6', name: 'Veggie Burger', description: 'Galette de légumes, avocat, roquette', price: 13.90, preparationTime: 15, category: { name: 'Burgers', slug: 'burgers' } },
  { id: '7', name: 'Margherita', description: 'Sauce tomate, mozzarella, basilic frais', price: 12.90, popular: true, preparationTime: 12, category: { name: 'Pizzas', slug: 'pizzas' }, allergens: ['gluten', 'lactose'] },
  { id: '8', name: 'Tiramisu', description: 'Le classique italien au café et mascarpone', price: 8.90, popular: true, preparationTime: 5, category: { name: 'Desserts', slug: 'desserts' } },
  { id: '9', name: 'Fondant Chocolat', description: 'Moelleux au chocolat noir, cœur coulant', price: 9.50, popular: true, preparationTime: 8, category: { name: 'Desserts', slug: 'desserts' } },
  { id: '10', name: 'Limonade Artisanale', description: 'Limonade fraîche au citron et menthe', price: 4.90, popular: true, preparationTime: 3, category: { name: 'Boissons', slug: 'boissons' } },
  { id: '11', name: 'Café Espresso', description: 'Expresso corsé, grains torréfiés maison', price: 2.50, preparationTime: 2, category: { name: 'Boissons', slug: 'boissons' } },
];
