'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function SuperAdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', subdomain: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token || !userData) {
      router.push('/login');
      return;
    }
    const u = JSON.parse(userData);
    if (u.role !== 'SUPER_ADMIN') {
      router.push('/admin');
      return;
    }
    setUser(u);
    setLoading(false);
  }, [router]);

  const createEstablishment = async () => {
    if (!form.name || !form.subdomain) return;
    const token = localStorage.getItem('token');
    const res = await fetch(`${API}/establishments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      setMessage('Заведение создано! Админ заведения привязан к нему.');
      setForm({ name: '', subdomain: '' });
      setShowCreate(false);
    } else {
      const err = await res.json().catch(() => ({}));
      setMessage(err.message || 'Ошибка создания');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Загрузка...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-semibold">Супер-админка</h1>
            <p className="text-sm text-gray-500">{user?.name}</p>
          </div>
          <button onClick={logout} className="text-sm text-red-600">Выйти</button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {message && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-green-700">
            {message}
          </div>
        )}

        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Заведения</h2>
          <button
            onClick={() => setShowCreate(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            + Создать заведение
          </button>
        </div>

        <div className="bg-white rounded-xl border p-6 text-center text-gray-500">
          <p>Список заведений и управление подписками появятся после доработки бэкенда.</p>
          <p className="text-sm mt-2">Сейчас можно создавать новые заведения.</p>
        </div>
      </main>

      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">Создать заведение</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Название</label>
                <input
                  className="border rounded-lg px-3 py-2 text-sm w-full"
                  placeholder="Кафе Уют"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Поддомен</label>
                <input
                  className="border rounded-lg px-3 py-2 text-sm w-full"
                  placeholder="uyut"
                  value={form.subdomain}
                  onChange={e => setForm({ ...form, subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                />
                <p className="text-xs text-gray-400 mt-1">Доступно по /v/поддомен</p>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowCreate(false)} className="flex-1 border rounded-lg py-2 text-sm">Отмена</button>
              <button onClick={createEstablishment} className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm font-medium">Создать</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
