'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import { ordersApi, paymentsApi } from '@/lib/api';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function CartPage() {
  const { items, removeItem, updateQuantity, getSubtotal, clearCart, getItemCount } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [orderType, setOrderType] = useState<'DELIVERY' | 'PICKUP'>('DELIVERY');
  const [promoCode, setPromoCode] = useState('');
  const [loading, setLoading] = useState(false);

  const subtotal = getSubtotal();
  const deliveryFee = orderType === 'DELIVERY' ? 3.90 : 0;
  const total = subtotal + deliveryFee;

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      toast.error('Veuillez vous connecter pour commander');
      router.push('/login');
      return;
    }
    if (items.length === 0) {
      toast.error('Votre panier est vide');
      return;
    }

    setLoading(true);
    try {
      // Create order
      const { data: order } = await ordersApi.create({
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
          specialInstructions: item.specialInstructions,
        })),
        type: orderType,
        promoCode: promoCode || undefined,
      });

      // Create Stripe checkout session
      const { data: payment } = await paymentsApi.createCheckout(order.id);

      if (payment.url) {
        clearCart();
        window.location.href = payment.url;
      } else {
        toast.error('Erreur lors de la création du paiement');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur lors de la commande');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <Link href="/" className="navbar-logo">🍽️ <span>Le Bistro Gourmand</span></Link>
          <ul className="navbar-links">
            <li><Link href="/">Accueil</Link></li>
            <li><Link href="/menu">Menu</Link></li>
          </ul>
          <div className="navbar-actions">
            <Link href="/cart" className="navbar-cart" style={{ background: 'var(--color-primary)' }}>
              🛒 {getItemCount() > 0 && <span className="navbar-cart-badge">{getItemCount()}</span>}
            </Link>
          </div>
        </div>
      </nav>

      <main className="page">
        <section className="section" style={{ paddingTop: '48px' }}>
          <div className="container">
            <h1 className="section-title" style={{ marginBottom: '32px' }}>🛒 Votre panier</h1>

            {items.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🛒</div>
                <h3 className="empty-state-title">Votre panier est vide</h3>
                <p className="empty-state-text">Parcourez notre menu pour ajouter des articles</p>
                <Link href="/menu" className="btn btn-primary">Voir le menu</Link>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '32px', alignItems: 'start' }}>
                {/* Items List */}
                <div>
                  {items.map((item) => (
                    <div key={item.id} className="cart-item">
                      <div className="cart-item-image">
                        <div style={{
                          width: '100%', height: '100%',
                          background: `linear-gradient(135deg, hsl(${item.name.length * 30}, 50%, 18%), hsl(${item.name.length * 50}, 50%, 12%))`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem',
                        }}>🍽️</div>
                      </div>
                      <div className="cart-item-info">
                        <div className="cart-item-name">{item.name}</div>
                        <div className="cart-item-price">{item.price.toFixed(2)} €</div>
                        <div className="cart-quantity">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                          <span>{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: '700', fontSize: '1.1rem', marginBottom: '8px' }}>
                          {(item.price * item.quantity).toFixed(2)} €
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--color-error)' }}
                        >
                          🗑️ Retirer
                        </button>
                      </div>
                    </div>
                  ))}
                  <button onClick={clearCart} className="btn btn-ghost" style={{ marginTop: '16px', color: 'var(--color-error)' }}>
                    Vider le panier
                  </button>
                </div>

                {/* Order Summary */}
                <div className="cart-summary">
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', fontWeight: '600', marginBottom: '16px' }}>
                    Récapitulatif
                  </h3>

                  {/* Order Type */}
                  <div style={{ marginBottom: '16px' }}>
                    <label className="form-label">Type de commande</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        className={`category-tab ${orderType === 'DELIVERY' ? 'active' : ''}`}
                        onClick={() => setOrderType('DELIVERY')}
                        style={{ flex: 1, textAlign: 'center' }}
                      >
                        🚚 Livraison
                      </button>
                      <button
                        className={`category-tab ${orderType === 'PICKUP' ? 'active' : ''}`}
                        onClick={() => setOrderType('PICKUP')}
                        style={{ flex: 1, textAlign: 'center' }}
                      >
                        🏪 Sur place
                      </button>
                    </div>
                  </div>

                  {/* Promo Code */}
                  <div style={{ marginBottom: '16px' }}>
                    <label className="form-label">Code promo</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="BIENVENUE"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                        style={{ flex: 1 }}
                      />
                      <button className="btn btn-secondary btn-sm">Appliquer</button>
                    </div>
                  </div>

                  {/* Totals */}
                  <div className="cart-summary-row">
                    <span>Sous-total</span>
                    <span>{subtotal.toFixed(2)} €</span>
                  </div>
                  <div className="cart-summary-row">
                    <span>Livraison</span>
                    <span>{deliveryFee > 0 ? `${deliveryFee.toFixed(2)} €` : 'Gratuit'}</span>
                  </div>
                  <div className="cart-summary-total">
                    <span>Total</span>
                    <span style={{ color: 'var(--color-primary)' }}>{total.toFixed(2)} €</span>
                  </div>

                  <button
                    className="btn btn-primary btn-lg"
                    style={{ width: '100%', marginTop: '16px' }}
                    onClick={handleCheckout}
                    disabled={loading}
                  >
                    {loading ? 'Traitement...' : `💳 Payer ${total.toFixed(2)} €`}
                  </button>

                  <p style={{ textAlign: 'center', marginTop: '12px', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                    🔒 Paiement sécurisé par Stripe
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
