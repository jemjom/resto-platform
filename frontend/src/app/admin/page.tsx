'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { ordersApi, usersApi } from '@/lib/api';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

const statusLabels: Record<string, string> = {
  PENDING: 'En attente',
  CONFIRMED: 'Confirmée',
  PREPARING: 'En préparation',
  READY: 'Prête',
  DELIVERING: 'En livraison',
  DELIVERED: 'Livrée',
  CANCELLED: 'Annulée',
};

const statusFlow = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERING', 'DELIVERED'];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, user, logout } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      router.push('/login');
      return;
    }
    fetchDashboardData();
  }, [isAuthenticated, user, router]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, ordersRes, usersRes] = await Promise.all([
        ordersApi.getStats().catch(() => ({ data: null })),
        ordersApi.getAll({ limit: 50 }).catch(() => ({ data: { data: [] } })),
        usersApi.getAll({ limit: 50 }).catch(() => ({ data: { data: [] } })),
      ]);
      setStats(statsRes.data);
      setOrders(ordersRes.data.data || []);
      setUsers(usersRes.data.data || []);
    } catch {
      toast.error('Erreur de chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: string, currentStatus: string) => {
    const currentIndex = statusFlow.indexOf(currentStatus);
    if (currentIndex === -1 || currentIndex >= statusFlow.length - 1) return;
    const nextStatus = statusFlow[currentIndex + 1];

    try {
      await ordersApi.updateStatus(orderId, nextStatus);
      toast.success(`Commande mise à jour → ${statusLabels[nextStatus]}`);
      fetchDashboardData();
    } catch {
      toast.error('Erreur de mise à jour');
    }
  };

  const sidebarLinks = [
    { id: 'dashboard', label: '📊 Dashboard', icon: '📊' },
    { id: 'orders', label: '📦 Commandes', icon: '📦' },
    { id: 'clients', label: '👥 Clients', icon: '👥' },
  ];

  return (
    <>
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-inner">
          <Link href="/" className="navbar-logo">🍽️ <span>Le Bistro Gourmand</span></Link>
          <ul className="navbar-links">
            <li><Link href="/">Site</Link></li>
            <li><Link href="/menu">Menu</Link></li>
            <li><Link href="/admin" className="active">Admin</Link></li>
          </ul>
          <div className="navbar-actions">
            <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
              👑 {user?.name}
            </span>
            <button onClick={logout} className="btn btn-ghost btn-sm">Déconnexion</button>
          </div>
        </div>
      </nav>

      <div className="admin-layout">
        {/* Sidebar */}
        <aside className="admin-sidebar">
          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>
              Administration
            </div>
          </div>
          {sidebarLinks.map((link) => (
            <button
              key={link.id}
              className={`admin-sidebar-link ${activeTab === link.id ? 'active' : ''}`}
              onClick={() => setActiveTab(link.id)}
              style={{ width: '100%', textAlign: 'left' }}
            >
              {link.label}
            </button>
          ))}
        </aside>

        {/* Main Content */}
        <main className="admin-content">
          {loading ? (
            <div className="loading-page"><div className="spinner" /></div>
          ) : (
            <>
              {/* ===== DASHBOARD TAB ===== */}
              {activeTab === 'dashboard' && (
                <div>
                  <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', fontWeight: '700', marginBottom: '24px' }}>
                    Dashboard
                  </h1>

                  {/* Stats Cards */}
                  <div className="stats-grid">
                    <div className="stat-card">
                      <div className="stat-value" style={{ color: 'var(--color-primary)' }}>
                        {stats?.todayRevenue?.toFixed(2) || '0.00'} €
                      </div>
                      <div className="stat-label">Revenus aujourd&apos;hui</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-value" style={{ color: 'var(--color-success)' }}>
                        {stats?.monthlyRevenue?.toFixed(2) || '0.00'} €
                      </div>
                      <div className="stat-label">Revenus ce mois</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-value">{stats?.todayOrders || 0}</div>
                      <div className="stat-label">Commandes aujourd&apos;hui</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-value" style={{ color: 'var(--color-warning)' }}>
                        {stats?.pendingOrders || 0}
                      </div>
                      <div className="stat-label">En attente</div>
                    </div>
                  </div>

                  {/* Popular Products */}
                  {stats?.popularProducts && stats.popularProducts.length > 0 && (
                    <div style={{ marginBottom: '32px' }}>
                      <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: '600', marginBottom: '16px' }}>
                        🏆 Produits populaires
                      </h2>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
                        {stats.popularProducts.map((p: any, i: number) => (
                          <div key={p.productId} className="stat-card" style={{ padding: '16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <span style={{
                                width: '32px', height: '32px', borderRadius: '50%', display: 'flex',
                                alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: '700',
                                background: i === 0 ? 'var(--gradient-primary)' : 'var(--color-surface)', color: 'white',
                              }}>#{i + 1}</span>
                              <div>
                                <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{p.name}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{p.totalSold} vendus</div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recent Orders */}
                  <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: '600', marginBottom: '16px' }}>
                    📦 Commandes récentes
                  </h2>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>N° Commande</th>
                        <th>Client</th>
                        <th>Total</th>
                        <th>Statut</th>
                        <th>Date</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(stats?.recentOrders || orders.slice(0, 10)).map((order: any) => (
                        <tr key={order.id}>
                          <td style={{ fontWeight: '600' }}>{order.orderNumber}</td>
                          <td>{order.user?.name || '-'}</td>
                          <td style={{ color: 'var(--color-primary)', fontWeight: '600' }}>
                            {Number(order.total).toFixed(2)} €
                          </td>
                          <td>
                            <span className={`status-badge status-${order.status.toLowerCase()}`}>
                              {statusLabels[order.status]}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                            {new Date(order.createdAt).toLocaleDateString('fr-FR')}
                          </td>
                          <td>
                            {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() => handleStatusUpdate(order.id, order.status)}
                              >
                                Avancer →
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* ===== ORDERS TAB ===== */}
              {activeTab === 'orders' && (
                <div>
                  <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', fontWeight: '700', marginBottom: '24px' }}>
                    📦 Gestion des commandes
                  </h1>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>N° Commande</th>
                        <th>Client</th>
                        <th>Articles</th>
                        <th>Type</th>
                        <th>Total</th>
                        <th>Statut</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order: any) => (
                        <tr key={order.id}>
                          <td style={{ fontWeight: '600' }}>{order.orderNumber}</td>
                          <td>{order.user?.name || '-'}</td>
                          <td style={{ fontSize: '0.85rem' }}>
                            {order.items?.map((item: any) => `${item.quantity}x ${item.product?.name}`).join(', ')}
                          </td>
                          <td>{order.type === 'DELIVERY' ? '🚚 Livraison' : '🏪 Sur place'}</td>
                          <td style={{ color: 'var(--color-primary)', fontWeight: '600' }}>
                            {Number(order.total).toFixed(2)} €
                          </td>
                          <td>
                            <span className={`status-badge status-${order.status.toLowerCase()}`}>
                              {statusLabels[order.status]}
                            </span>
                          </td>
                          <td>
                            {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() => handleStatusUpdate(order.id, order.status)}
                              >
                                Avancer →
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* ===== CLIENTS TAB ===== */}
              {activeTab === 'clients' && (
                <div>
                  <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', fontWeight: '700', marginBottom: '24px' }}>
                    👥 Gestion des clients
                  </h1>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Nom</th>
                        <th>Email</th>
                        <th>Téléphone</th>
                        <th>Rôle</th>
                        <th>Commandes</th>
                        <th>Statut</th>
                        <th>Inscrit le</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u: any) => (
                        <tr key={u.id}>
                          <td style={{ fontWeight: '600' }}>{u.name}</td>
                          <td>{u.email}</td>
                          <td>{u.phone || '-'}</td>
                          <td>
                            <span className={`status-badge ${u.role === 'ADMIN' ? 'status-preparing' : 'status-confirmed'}`}>
                              {u.role}
                            </span>
                          </td>
                          <td>{u._count?.orders || 0}</td>
                          <td>
                            <span className={`status-badge ${u.isActive ? 'status-delivered' : 'status-cancelled'}`}>
                              {u.isActive ? 'Actif' : 'Inactif'}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                            {new Date(u.createdAt).toLocaleDateString('fr-FR')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </>
  );
}
