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
  const [staff, setStaff] = useState<any[]>([]);
  const [newTable, setNewTable] = useState({ name: '', seats: 4 });
  const [newMenu, setNewMenu] = useState({ name: '', price: 0, category: '' });
  const [newShift, setNewShift] = useState({ date: '', startTime: '10:00', endTime: '18:00', userId: '' });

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
    fetch(`${API}/users/staff`, { headers }).then(r => r.json()).then(setStaff);
  };

  const addTable = async () => {
    if (!newTable.name) return;
    await fetch(`${API}/tables`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ name: newTable.name, x: 100, y: 100, seats: Number(newTable.seats) }),
    });
    setNewTable({ name: '', seats: 4 });
    loadAll();
  };

  const deleteTable = async (id: string) => {
    if (!confirm('Удалить стол?')) return;
    await fetch(`${API}/tables/${id}`, { method: 'DELETE', headers });
    loadAll();
  };

  const addMenu = async () => {
    if (!newMenu.name) return;
    await fetch(`${API}/menu`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ name: newMenu.name, price: Number(newMenu.price), category: newMenu.category }),
    });
    setNewMenu({ name: '', price: 0, category: '' });
    loadAll();
  };

  const deleteMenu = async (id: string) => {
    if (!confirm('Удалить позицию?')) return;
    await fetch(`${API}/menu/${id}`, { method: 'DELETE', headers });
    loadAll();
  };

  const setBookingStatus = async (id: string, status: string) => {
    await fetch(`${API}/bookings/${id}/status`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status }),
    });
    loadAll();
  };

  const addShift = async () => {
    if (!newShift.date || !newShift.userId) return;
    await fetch(`${API}/shifts`, {
      method: 'POST',
      headers,
      body: JSON.stringify(newShift),
    });
    setNewShift({ date: '', startTime: '10:00', endTime: '18:00', userId: '' });
    loadAll();
  };

  if (!user) return <div className="p-8">Загрузка...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Админка</h1>
        <button onClick={() => { localStorage.clear(); router.push('/login'); }} className="text-sm text-gray-500">Выйти</button>
      </header>

      <div className="flex border-b bg-white overflow-x-auto">
        {['tables', 'menu', 'bookings', 'shifts'].map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-6 py-3 whitespace-nowrap ${tab === t ? 'border-b-2 border-blue-600 font-medium' : 'text-gray-500'}`}>
            {t === 'tables' ? 'Столы' : t === 'menu' ? 'Меню' : t === 'bookings' ? 'Брони' : 'Смены'}
          </button>
        ))}
      </div>

      <main className="p-6 max-w-4xl mx-auto">
        {tab === 'tables' && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Столы</h2>
            <div className="flex gap-2 mb-4 flex-wrap">
              <input className="border rounded px-3 py-2" placeholder="Название" value={newTable.name} onChange={e => setNewTable({ ...newTable, name: e.target.value })} />
              <input type="number" className="border rounded px-3 py-2 w-24" placeholder="Мест" value={newTable.seats} onChange={e => setNewTable({ ...newTable, seats: Number(e.target.value) })} />
              <button onClick={addTable} className="bg-blue-600 text-white px-4 py-2 rounded">Добавить</button>
            </div>
            <div className="space-y-2">
              {tables.map(t => (
                <div key={t.id} className="bg-white p-3 rounded shadow flex justify-between items-center">
                  <div>
                    <span className="font-medium">{t.name}</span>
                    <span className="ml-3 text-gray-500">{t.seats} мест</span>
                  </div>
                  <button onClick={() => deleteTable(t.id)} className="text-red-500 text-sm">Удалить</button>
                </div>
              ))}
              {tables.length === 0 && <p className="text-gray-500">Столов пока нет</p>}
            </div>
          </div>
        )}

        {tab === 'menu' && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Меню</h2>
            <div className="flex gap-2 mb-4 flex-wrap">
              <input className="border rounded px-3 py-2" placeholder="Название" value={newMenu.name} onChange={e => setNewMenu({ ...newMenu, name: e.target.value })} />
              <input type="number" className="border rounded px-3 py-2 w-28" placeholder="Цена" value={newMenu.price || ''} onChange={e => setNewMenu({ ...newMenu, price: Number(e.target.value) })} />
              <input className="border rounded px-3 py-2" placeholder="Категория" value={newMenu.category} onChange={e => setNewMenu({ ...newMenu, category: e.target.value })} />
              <button onClick={addMenu} className="bg-blue-600 text-white px-4 py-2 rounded">Добавить</button>
            </div>
            <div className="space-y-2">
              {menu.map(m => (
                <div key={m.id} className="bg-white p-3 rounded shadow flex justify-between items-center">
                  <div>
                    <span className="font-medium">{m.name}</span>
                    <span className="ml-3">{m.price} ₽</span>
                    <span className="ml-3 text-sm text-gray-500">{m.category}</span>
                  </div>
                  <button onClick={() => deleteMenu(m.id)} className="text-red-500 text-sm">Удалить</button>
                </div>
              ))}
              {menu.length === 0 && <p className="text-gray-500">Меню пустое</p>}
            </div>
          </div>
        )}

        {tab === 'bookings' && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Брони</h2>
            <div className="space-y-2">
              {bookings.map(b => (
                <div key={b.id} className="bg-white p-4 rounded shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium">{b.guestName}</div>
                      <div className="text-sm text-gray-500">{b.guestPhone}</div>
                      <div className="text-sm">{new Date(b.date).toLocaleString('ru')} · {b.guestsCount} гостей</div>
                      <div className="text-sm text-gray-500">Стол: {b.table?.name || '—'}</div>
                    </div>
                    <div className="flex gap-2">
                      {b.status === 'pending' && (
                        <>
                          <button onClick={() => setBookingStatus(b.id, 'confirmed')} className="bg-green-500 text-white px-3 py-1 rounded text-sm">Ок</button>
                          <button onClick={() => setBookingStatus(b.id, 'rejected')} className="bg-red-500 text-white px-3 py-1 rounded text-sm">Нет</button>
                        </>
                      )}
                      {b.status !== 'pending' && (
                        <span className={`text-sm px-2 py-1 rounded ${
                          b.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>{b.status === 'confirmed' ? 'Подтверждено' : 'Отклонено'}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {bookings.length === 0 && <p className="text-gray-500">Броней пока нет</p>}
            </div>
          </div>
        )}

        {tab === 'shifts' && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Смены</h2>
            <div className="bg-white p-4 rounded shadow mb-4 space-y-3">
              <div className="text-sm font-medium">Новая смена</div>
              <div className="flex gap-2 flex-wrap">
                <input type="date" className="border rounded px-3 py-2" value={newShift.date} onChange={e => setNewShift({ ...newShift, date: e.target.value })} />
                <input type="time" className="border rounded px-3 py-2" value={newShift.startTime} onChange={e => setNewShift({ ...newShift, startTime: e.target.value })} />
                <input type="time" className="border rounded px-3 py-2" value={newShift.endTime} onChange={e => setNewShift({ ...newShift, endTime: e.target.value })} />
                <select className="border rounded px-3 py-2" value={newShift.userId} onChange={e => setNewShift({ ...newShift, userId: e.target.value })}>
                  <option value="">Сотрудник</option>
                  {staff.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.position || s.role})</option>
                  ))}
                </select>
                <button onClick={addShift} className="bg-blue-600 text-white px-4 py-2 rounded">Создать</button>
              </div>
            </div>
            <div className="space-y-2">
              {shifts.map(s => (
                <div key={s.id} className="bg-white p-3 rounded shadow flex justify-between">
                  <span>{new Date(s.date).toLocaleDateString('ru')}</span>
                  <span>{s.startTime} — {s.endTime}</span>
                  <span className="text-sm text-gray-500">{s.user?.name || '—'}</span>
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
