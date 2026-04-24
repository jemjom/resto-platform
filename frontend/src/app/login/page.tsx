'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading } = useAuthStore();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      toast.success('Connexion réussie !');
      router.push('/');
    } catch (error: any) {
      toast.error(error.message || 'Erreur de connexion');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link href="/" style={{ display: 'block', textAlign: 'center', marginBottom: '24px', fontSize: '2rem' }}>
          🍽️
        </Link>
        <h1 className="auth-title">Bon retour !</h1>
        <p className="auth-subtitle">Connectez-vous à votre compte</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              placeholder="votre@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Mot de passe</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '8px' }}
            disabled={isLoading}
          >
            {isLoading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--color-text-secondary)' }}>
          Pas encore de compte ?{' '}
          <Link href="/register" style={{ color: 'var(--color-primary)', fontWeight: '600' }}>
            Créer un compte
          </Link>
        </p>

        <div style={{
          marginTop: '24px', padding: '16px',
          background: 'rgba(232, 93, 38, 0.1)', borderRadius: 'var(--radius-md)',
          fontSize: '0.85rem', color: 'var(--color-text-secondary)',
        }}>
          <strong style={{ color: 'var(--color-primary)' }}>Comptes de test :</strong><br />
          Admin: admin@bistro.com / Admin123!<br />
          Client: client@test.com / Client123!
        </div>
      </div>
    </div>
  );
}
