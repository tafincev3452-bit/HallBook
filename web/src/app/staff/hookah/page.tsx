'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function HookahPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [tables, setTables] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    tableId: '',
    strength: 'средняя',
    flavors: '',
    wishes: '',
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token || !userData) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(userData));
    fetchData(token);
  }, [router]);

  const fetchData = async (token: string) => {
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [t, o] = await Promise.all([
        fetch(`${API}/tables`, { headers }).then(r => r.json()),
        fetch(`${API}/hookah`, { headers }).then(r => r.json()),
      ]);
      setTables(t);
      setOrders(o);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const createOrder = async () => {
    if (!form.tableId || !form.flavors) return;
    const token = localStorage.getItem('token');
    const flavorsArray = form.flavors.split(',').map(f => f.trim()).filter(Boolean);

    const res = await fetch(`${API}/hookah`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        tableId: form.tableId,
        strength: form.strength,
        flavors: flavorsArray,
        wishes: form.wishes,
      }),
    });

    if (res.ok) {
      setForm({ tableId: '', strength: 'средняя', flavors: '', wishes: '' });
      setShowForm(false);
      fetchData(token!);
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
            <h1 className="text-xl font-semibold">Кальянщик</h1>
            <p className="text-sm text-gray-500">{user?.name}</p>
          </div>
          <div className="flex gap-4">
            <button onClick={() => router.push('/staff')} className="text-sm text-blue-600">Мои смены</button>
            <button onClick={logout} className="text-sm text-red-600">Выйти</button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Заказы на кальян</h2>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            + Новый заказ
          </button>
        </div>

        <div className="space-y-3">
          {orders.map(o => (
            <div key={o.id} className="bg-white rounded-xl border p-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium">{o.table?.name || 'Стол'}</div>
                  <div className="text-sm text-gray-500 mt-1">
                    Крепость: {o.strength}
                  </div>
                  <div className="text-sm text-gray-700 mt-1">
                    Вкусы: {o.flavors?.join(', ') || '—'}
                  </div>
                  {o.wishes && (
                    <div className="text-sm text-gray-500 mt-1">Пожелания: {o.wishes}</div>
                  )}
                </div>
                <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700">{o.status}</span>
              </div>
              <div className="text-xs text-gray-400 mt-2">
                {new Date(o.createdAt).toLocaleString('ru')}
              </div>
            </div>
          ))}
          {orders.length === 0 && (
            <div className="bg-white rounded-xl border p-10 text-center text-gray-400">
              Заказов нет
            </div>
          )}
        </div>
      </main>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">Новый заказ на кальян</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Стол</label>
                <select
                  className="border rounded-lg px-3 py-2 text-sm w-full"
                  value={form.tableId}
                  onChange={e => setForm({ ...form, tableId: e.target.value })}
                >
                  <option value="">Выберите стол</option>
                  {tables.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.seats} мест)</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Крепость</label>
                <select
                  className="border rounded-lg px-3 py-2 text-sm w-full"
                  value={form.strength}
                  onChange={e => setForm({ ...form, strength: e.target.value })}
                >
                  <option value="лёгкая">Лёгкая</option>
                  <option value="средняя">Средняя</option>
                  <option value="крепкая">Крепкая</option>
                  <option value="очень крепкая">Очень крепкая</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Вкусы (через запятую)</label>
                <input
                  className="border rounded-lg px-3 py-2 text-sm w-full"
                  placeholder="яблоко, мята, виноград"
                  value={form.flavors}
                  onChange={e => setForm({ ...form, flavors: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Пожелания</label>
                <textarea
                  className="border rounded-lg px-3 py-2 text-sm w-full"
                  rows={2}
                  placeholder="покрепче, без ментола..."
                  value={form.wishes}
                  onChange={e => setForm({ ...form, wishes: e.target.value })}
                />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)} className="flex-1 border rounded-lg py-2 text-sm">Отмена</button>
              <button onClick={createOrder} className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm font-medium">Создать</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
