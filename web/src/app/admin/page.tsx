'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const API = 'http://localhost:3000';

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [tab, setTab] = useState('tables');
  const [tables, setTables] = useState<any[]>([]);
  const [menu, setMenu] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [shifts, setShifts] = useState<any[]>([]);
  const [newTable, setNewTable] = useState({ name: '', seats: 4 });
  const [newMenu, setNewMenu] = useState({ name: '', price: 0, category: '' });

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  useEffect(() => {
    const t = localStorage.getItem('token');
    const u = localStorage.getItem('user');
    if (!t || !u) {
      router.push('/login');
      return;
    }
    const parsed = JSON.parse(u);
    if (parsed.role !== 'ESTABLISHMENT_ADMIN') {
      router.push('/staff');
      return;
    }
    setUser(parsed);
    loadAll();
  }, [router]);

  const loadAll = () => {
    if (!token) return;
    fetch(`${API}/tables`, { headers }).then(r => r.json()).then(setTables);
    fetch(`${API}/menu`, { headers }).then(r => r.json()).then(setMenu);
    fetch(`${API}/bookings`, { headers }).then(r => r.json()).then(setBookings);
    fetch(`${API}/shifts`, { headers }).then(r => r.json()).then(setShifts);
  };

  const addTable = async () => {
    await fetch(`${API}/tables`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ name: newTable.name, x: 100, y: 100, seats: Number(newTable.seats) }),
    });
    setNewTable({ name: '', seats: 4 });
    loadAll();
  };

  const addMenu = async () => {
    await fetch(`${API}/menu`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ name: newMenu.name, price: Number(newMenu.price), category: newMenu.category }),
    });
    setNewMenu({ name: '', price: 0, category: '' });
    loadAll();
  };

  if (!user) return <div className="p-8">Загрузка...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Админка</h1>
        <button onClick={() => { localStorage.clear(); router.push('/login'); }} className="text-sm text-gray-500">Выйти</button>
      </header>

      <div className="flex border-b bg-white">
        {['tables', 'menu', 'bookings', 'shifts'].map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-6 py-3 ${tab === t ? 'border-b-2 border-blue-600 font-medium' : 'text-gray-500'}`}>
            {t === 'tables' ? 'Столы' : t === 'menu' ? 'Меню' : t === 'bookings' ? 'Брони' : 'Смены'}
          </button>
        ))}
      </div>

      <main className="p-6 max-w-4xl mx-auto">
        {tab === 'tables' && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Столы</h2>
            <div className="flex gap-2 mb-4">
              <input className="border rounded px-3 py-2" placeholder="Название" value={newTable.name} onChange={e => setNewTable({ ...newTable, name: e.target.value })} />
              <input type="number" className="border rounded px-3 py-2 w-24" placeholder="Мест" value={newTable.seats} onChange={e => setNewTable({ ...newTable, seats: Number(e.target.value) })} />
              <button onClick={addTable} className="bg-blue-600 text-white px-4 py-2 rounded">Добавить</button>
            </div>
            <div className="space-y-2">
              {tables.map(t => (
                <div key={t.id} className="bg-white p-3 rounded shadow flex justify-between">
                  <span>{t.name}</span>
                  <span>{t.seats} мест</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'menu' && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Меню</h2>
            <div className="flex gap-2 mb-4 flex-wrap">
              <input className="border rounded px-3 py-2" placeholder="Название" value={newMenu.name} onChange={e => setNewMenu({ ...newMenu, name: e.target.value })} />
              <input type="number" className="border rounded px-3 py-2 w-28" placeholder="Цена" value={newMenu.price} onChange={e => setNewMenu({ ...newMenu, price: Number(e.target.value) })} />
              <input className="border rounded px-3 py-2" placeholder="Категория" value={newMenu.category} onChange={e => setNewMenu({ ...newMenu, category: e.target.value })} />
              <button onClick={addMenu} className="bg-blue-600 text-white px-4 py-2 rounded">Добавить</button>
            </div>
            <div className="space-y-2">
              {menu.map(m => (
                <div key={m.id} className="bg-white p-3 rounded shadow flex justify-between">
                  <span>{m.name}</span>
                  <span>{m.price} ₽</span>
                  <span className="text-sm text-gray-500">{m.category}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'bookings' && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Брони</h2>
            <div className="space-y-2">
              {bookings.map(b => (
                <div key={b.id} className="bg-white p-3 rounded shadow">
                  <div className="flex justify-between">
                    <span>{b.guestName}</span>
                    <span className="text-sm">{new Date(b.date).toLocaleString('ru')}</span>
                  </div>
                  <div className="text-sm text-gray-500">{b.guestPhone} · {b.guestsCount} гостей · {b.status}</div>
                </div>
              ))}
              {bookings.length === 0 && <p className="text-gray-500">Броней пока нет</p>}
            </div>
          </div>
        )}

        {tab === 'shifts' && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Смены</h2>
            <div className="space-y-2">
              {shifts.map(s => (
                <div key={s.id} className="bg-white p-3 rounded shadow flex justify-between">
                  <span>{new Date(s.date).toLocaleDateString('ru')}</span>
                  <span>{s.startTime} — {s.endTime}</span>
                  <span className="text-sm text-gray-500">{s.user?.name}</span>
                </div>
              ))}
              {shifts.length === 0 && <p className="text-gray-500">Смен пока нет</p>}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
