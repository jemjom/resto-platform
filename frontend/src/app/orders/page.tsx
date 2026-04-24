'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { ordersApi } from '@/lib/api';
import { useRouter } from 'next/navigation';

const statusLabels: Record<string, string> = {
  PENDING: 'En attente',
  CONFIRMED: 'Confirmée',
  PREPARING: 'En préparation',
  READY: 'Prête',
  DELIVERING: 'En livraison',
  DELIVERED: 'Livrée',
  CANCELLED: 'Annulée',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    const fetchOrders = async () => {
      try {
        const { data } = await ordersApi.getAll();
        setOrders(data.data || []);
      } catch {
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [isAuthenticated, router]);

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <Link href="/" className="navbar-logo">🍽️ <span>Le Bistro Gourmand</span></Link>
          <ul className="navbar-links">
            <li><Link href="/">Accueil</Link></li>
            <li><Link href="/menu">Menu</Link></li>
            <li><Link href="/orders" className="active">Commandes</Link></li>
          </ul>
          <div className="navbar-actions">
            <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
              👤 {user?.name}
            </span>
          </div>
        </div>
      </nav>

      <main className="page">
        <section className="section" style={{ paddingTop: '48px' }}>
          <div className="container">
            <h1 className="section-title" style={{ marginBottom: '32px' }}>📦 Mes commandes</h1>

            {loading ? (
              <div className="loading-page"><div className="spinner" /></div>
            ) : orders.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📦</div>
                <h3 className="empty-state-title">Aucune commande</h3>
                <p className="empty-state-text">Vous n&apos;avez pas encore passé de commande</p>
                <Link href="/menu" className="btn btn-primary">Commander maintenant</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {orders.map((order: any) => (
                  <div key={order.id} className="card" style={{ cursor: 'default' }}>
                    <div className="card-body">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                        <div>
                          <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: '600' }}>
                            {order.orderNumber}
                          </h3>
                          <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                            {new Date(order.createdAt).toLocaleDateString('fr-FR', {
                              day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span className={`status-badge status-${order.status.toLowerCase()}`}>
                            {statusLabels[order.status] || order.status}
                          </span>
                          <span style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--color-primary)' }}>
                            {Number(order.total).toFixed(2)} €
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {order.items?.map((item: any) => (
                          <span key={item.id} style={{
                            padding: '4px 10px',
                            background: 'var(--color-surface)',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.8rem',
                            color: 'var(--color-text-secondary)',
                          }}>
                            {item.quantity}x {item.product?.name || 'Produit'}
                          </span>
                        ))}
                      </div>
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
