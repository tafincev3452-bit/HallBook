'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const goByRole = (role: string) => {
    if (role === 'SUPER_ADMIN') router.push('/super');
    else if (role === 'ESTABLISHMENT_ADMIN') router.push('/admin');
    else router.push('/staff');
  };

  const login = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || 'Неверный логин или пароль');
        return;
      }
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      goByRole(data.user.role);
    } catch {
      setError('Нет связи с сервером. Запусти API на порту 3000.');
    } finally {
      setLoading(false);
    }
  };

  const register = async () => {
    setError('');
    if (!email || !password || !name) {
      setError('Заполни все поля');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || 'Ошибка регистрации');
        return;
      }
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      // Сразу создаём заведение, чтобы стать админом
      const sub = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'cafe';
      const est = await fetch(`${API}/establishments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${data.token}`,
        },
        body: JSON.stringify({ name: name + ' Cafe', subdomain: sub + Date.now().toString().slice(-4) }),
      });
      if (est.ok) {
        const userRes = await fetch(`${API}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        if (userRes.ok) {
          const u = await userRes.json();
          localStorage.setItem('token', u.token);
          localStorage.setItem('user', JSON.stringify(u.user));
          goByRole(u.user.role);
          return;
        }
      }
      goByRole(data.user.role);
    } catch {
      setError('Нет связи с сервером. Запусти API на порту 3000.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-xl shadow w-full max-w-md space-y-4">
        <h1 className="text-2xl font-bold text-center">
          {mode === 'login' ? 'Вход' : 'Регистрация'}
        </h1>

        {mode === 'register' && (
          <input
            className="w-full border rounded-lg px-4 py-2"
            placeholder="Имя"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        )}

        <input
          className="w-full border rounded-lg px-4 py-2"
          placeholder="Email"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <input
          type="password"
          className="w-full border rounded-lg px-4 py-2"
          placeholder="Пароль"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          disabled={loading}
          onClick={mode === 'login' ? login : register}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Подожди...' : mode === 'login' ? 'Войти' : 'Создать аккаунт'}
        </button>

        <button
          type="button"
          className="w-full text-sm text-blue-600"
          onClick={() => {
            setError('');
            setMode(mode === 'login' ? 'register' : 'login');
          }}
        >
          {mode === 'login' ? 'Нет аккаунта — зарегистрироваться' : 'Уже есть аккаунт — войти'}
        </button>
      </div>
    </div>
  );
}
