'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [tab, setTab] = useState('tables');
  const [tables, setTables] = useState<any[]>([]);
  const [menu, setMenu] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [shifts, setShifts] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [promos, setPromos] = useState<any[]>([]);
  const [techCards, setTechCards] = useState<any[]>([]);

  const [newTable, setNewTable] = useState({ name: '', seats: 4 });
  const [newMenu, setNewMenu] = useState({ name: '', price: 0, category: '' });
  const [newShift, setNewShift] = useState({ date: '', startTime: '09:00', endTime: '17:00', userId: '' });
  const [newPromo, setNewPromo] = useState({ title: '', description: '' });
  const [newCard, setNewCard] = useState({ title: '', ingredients: '', steps: '', outputWeight: '' });

  const floorRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ id: string; offsetX: number; offsetY: number } | null>(null);

  const getHeaders = () => {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  };

  useEffect(() => {
    const t = localStorage.getItem('token');
    const u = localStorage.getItem('user');
    if (!t || !u) {
      router.push('/login');
      return;
    }
    const parsed = JSON.parse(u);
    if (parsed.role !== 'ESTABLISHMENT_ADMIN' && parsed.role !== 'SUPER_ADMIN') {
      router.push('/staff');
      return;
    }
    setUser(parsed);
    loadAll();
  }, [router]);

  const loadAll = async () => {
    const headers = getHeaders();
    try {
      const [t, m, b, s, st, p, tc] = await Promise.all([
        fetch(`${API}/tables`, { headers }).then(r => r.json()),
        fetch(`${API}/menu`, { headers }).then(r => r.json()),
        fetch(`${API}/bookings`, { headers }).then(r => r.json()),
        fetch(`${API}/shifts`, { headers }).then(r => r.json()),
        fetch(`${API}/users/staff`, { headers }).then(r => r.json()),
        fetch(`${API}/promotions`, { headers }).then(r => r.json()),
        fetch(`${API}/tech-cards`, { headers }).then(r => r.json()),
      ]);
      setTables(Array.isArray(t) ? t : []);
      setMenu(Array.isArray(m) ? m : []);
      setBookings(Array.isArray(b) ? b : []);
      setShifts(Array.isArray(s) ? s : []);
      setStaff(Array.isArray(st) ? st : []);
      setPromos(Array.isArray(p) ? p : []);
      setTechCards(Array.isArray(tc) ? tc : []);
    } catch (e) {
      console.error(e);
    }
  };

  const addTable = async () => {
    if (!newTable.name) return;
    const x = 40 + (tables.length % 5) * 90;
    const y = 40 + Math.floor(tables.length / 5) * 90;
    await fetch(`${API}/tables`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ name: newTable.name, x, y, seats: Number(newTable.seats) }),
    });
    setNewTable({ name: '', seats: 4 });
    loadAll();
  };

  const deleteTable = async (id: string) => {
    if (!confirm('Удалить стол?')) return;
    await fetch(`${API}/tables/${id}`, { method: 'DELETE', headers: getHeaders() });
    loadAll();
  };

  const savePosition = async (id: string, x: number, y: number) => {
    await fetch(`${API}/tables/${id}/position`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ x: Math.round(x), y: Math.round(y) }),
    });
  };

  const onPointerDown = (e: React.PointerEvent, table: any) => {
    e.preventDefault();
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    const rect = el.getBoundingClientRect();
    dragRef.current = {
      id: table.id,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current || !floorRef.current) return;
    const floor = floorRef.current.getBoundingClientRect();
    let x = e.clientX - floor.left - dragRef.current.offsetX;
    let y = e.clientY - floor.top - dragRef.current.offsetY;
    x = Math.max(0, Math.min(x, floor.width - 72));
    y = Math.max(0, Math.min(y, floor.height - 72));
    const id = dragRef.current.id;
    setTables(prev => prev.map(t => (t.id === id ? { ...t, x, y } : t)));
  };

  const onPointerUp = () => {
    if (!dragRef.current) return;
    const id = dragRef.current.id;
    const t = tables.find(x => x.id === id);
    if (t) savePosition(id, t.x, t.y);
    dragRef.current = null;
  };

  const addMenu = async () => {
    if (!newMenu.name) return;
    await fetch(`${API}/menu`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ name: newMenu.name, price: Number(newMenu.price), category: newMenu.category }),
    });
    setNewMenu({ name: '', price: 0, category: '' });
    loadAll();
  };

  const deleteMenu = async (id: string) => {
    if (!confirm('Удалить?')) return;
    await fetch(`${API}/menu/${id}`, { method: 'DELETE', headers: getHeaders() });
    loadAll();
  };

  const setBookingStatus = async (id: string, status: string) => {
    await fetch(`${API}/bookings/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    });
    loadAll();
  };

  const addShift = async () => {
    if (!newShift.date || !newShift.userId) return;
    await fetch(`${API}/shifts`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(newShift),
    });
    setNewShift({ date: '', startTime: '09:00', endTime: '17:00', userId: '' });
    loadAll();
  };

  const addPromo = async () => {
    if (!newPromo.title) return;
    await fetch(`${API}/promotions`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(newPromo),
    });
    setNewPromo({ title: '', description: '' });
    loadAll();
  };

  const deletePromo = async (id: string) => {
    if (!confirm('Удалить?')) return;
    await fetch(`${API}/promotions/${id}`, { method: 'DELETE', headers: getHeaders() });
    loadAll();
  };

  const addTechCard = async () => {
    if (!newCard.title) return;
    await fetch(`${API}/tech-cards`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        title: newCard.title,
        ingredients: newCard.ingredients.split(',').map(s => s.trim()).filter(Boolean),
        steps: newCard.steps.split('\n').map(s => s.trim()).filter(Boolean),
        outputWeight: newCard.outputWeight || null,
      }),
    });
    setNewCard({ title: '', ingredients: '', steps: '', outputWeight: '' });
    loadAll();
  };

  const deleteTechCard = async (id: string) => {
    if (!confirm('Удалить?')) return;
    await fetch(`${API}/tech-cards/${id}`, { method: 'DELETE', headers: getHeaders() });
    loadAll();
  };

  if (!user) return <div className="flex h-screen items-center justify-center text-gray-500">Загрузка...</div>;

  const nav = [
    { id: 'tables', label: 'Столы' },
    { id: 'bookings', label: 'Брони' },
    { id: 'menu', label: 'Меню' },
    { id: 'promos', label: 'Акции' },
    { id: 'tech', label: 'Техкарты' },
    { id: 'shifts', label: 'Смены' },
  ];

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900">
      <aside className="w-52 bg-white border-r flex flex-col">
        <div className="p-4 border-b">
          <div className="font-semibold">HallBook</div>
          <div className="text-xs text-gray-500">админка</div>
        </div>
        <nav className="flex-1 p-2">
          {nav.map(item => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm mb-1 ${
                tab === item.id ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t text-sm">
          <div className="truncate mb-2">{user.name}</div>
          <button
            onClick={() => { localStorage.clear(); router.push('/login'); }}
            className="text-red-600 text-xs"
          >
            Выйти
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto p-6">
        {tab === 'tables' && (
          <div>
            <h1 className="text-2xl font-semibold mb-1">Столы и схема зала</h1>
            <p className="text-sm text-gray-500 mb-4">Перетаскивай столы мышью</p>

            <div className="bg-white rounded-xl border p-4 mb-4 flex gap-3 items-end flex-wrap">
              <div className="flex-1 min-w-[140px]">
                <label className="block text-xs text-gray-600 mb-1">Название</label>
                <input
                  className="border rounded-lg px-3 py-2 text-sm w-full"
                  placeholder="Стол 1"
                  value={newTable.name}
                  onChange={e => setNewTable({ ...newTable, name: e.target.value })}
                />
              </div>
              <div className="w-24">
                <label className="block text-xs text-gray-600 mb-1">Мест</label>
                <input
                  type="number"
                  className="border rounded-lg px-3 py-2 text-sm w-full"
                  value={newTable.seats}
                  onChange={e => setNewTable({ ...newTable, seats: Number(e.target.value) })}
                />
              </div>
              <button onClick={addTable} className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium">
                + Добавить
              </button>
            </div>

            <div
              ref={floorRef}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              className="relative bg-white border-2 border-dashed border-gray-300 rounded-xl mb-4"
              style={{ height: 420, touchAction: 'none' }}
            >
              {tables.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
                  Добавь стол — он появится на схеме
                </div>
              )}
              {tables.map(t => (
                <div
                  key={t.id}
                  onPointerDown={e => onPointerDown(e, t)}
                  className="absolute w-[72px] h-[72px] rounded-xl bg-blue-600 text-white flex flex-col items-center justify-center cursor-grab active:cursor-grabbing select-none shadow-md"
                  style={{ left: t.x || 20, top: t.y || 20 }}
                  title="Перетащи"
                >
                  <span className="text-xs font-semibold px-1 text-center leading-tight">{t.name}</span>
                  <span className="text-[10px] opacity-80">{t.seats} мест</span>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl border divide-y">
              {tables.map(t => (
                <div key={t.id} className="px-4 py-3 flex justify-between items-center text-sm">
                  <span>{t.name} · {t.seats} мест · x:{Math.round(t.x)} y:{Math.round(t.y)}</span>
                  <button onClick={() => deleteTable(t.id)} className="text-red-600">Удалить</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'bookings' && (
          <div>
            <h1 className="text-2xl font-semibold mb-4">Брони</h1>
            <div className="space-y-3">
              {bookings.map(b => (
                <div key={b.id} className="bg-white rounded-xl border p-4 flex justify-between">
                  <div>
                    <div className="font-medium">{b.guestName}</div>
                    <div className="text-sm text-gray-500">{b.guestPhone}</div>
                    <div className="text-sm">{new Date(b.date).toLocaleString('ru')} · {b.guestsCount} гостей</div>
                    <div className="text-sm text-gray-500">Стол: {b.table?.name || '—'}</div>
                  </div>
                  {b.status === 'pending' ? (
                    <div className="flex gap-2">
                      <button onClick={() => setBookingStatus(b.id, 'confirmed')} className="bg-green-500 text-white px-3 py-1.5 rounded-lg text-sm">Подтвердить</button>
                      <button onClick={() => setBookingStatus(b.id, 'cancelled')} className="bg-red-500 text-white px-3 py-1.5 rounded-lg text-sm">Отклонить</button>
                    </div>
                  ) : (
                    <span className="text-sm text-gray-500">{b.status}</span>
                  )}
                </div>
              ))}
              {bookings.length === 0 && <div className="text-gray-400">Броней нет</div>}
            </div>
          </div>
        )}

        {tab === 'menu' && (
          <div>
            <h1 className="text-2xl font-semibold mb-4">Меню</h1>
            <div className="bg-white rounded-xl border p-4 mb-4 flex gap-3 flex-wrap items-end">
              <input className="border rounded-lg px-3 py-2 text-sm" placeholder="Название" value={newMenu.name} onChange={e => setNewMenu({ ...newMenu, name: e.target.value })} />
              <input type="number" className="border rounded-lg px-3 py-2 text-sm w-24" placeholder="Цена" value={newMenu.price || ''} onChange={e => setNewMenu({ ...newMenu, price: Number(e.target.value) })} />
              <input className="border rounded-lg px-3 py-2 text-sm" placeholder="Категория" value={newMenu.category} onChange={e => setNewMenu({ ...newMenu, category: e.target.value })} />
              <button onClick={addMenu} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">Добавить</button>
            </div>
            <div className="bg-white rounded-xl border divide-y">
              {menu.map(m => (
                <div key={m.id} className="px-4 py-3 flex justify-between text-sm">
                  <span>{m.name} · {m.price} ₽ · {m.category}</span>
                  <button onClick={() => deleteMenu(m.id)} className="text-red-600">Удалить</button>
                </div>
              ))}
              {menu.length === 0 && <div className="p-6 text-center text-gray-400">Пусто</div>}
            </div>
          </div>
        )}

        {tab === 'promos' && (
          <div>
            <h1 className="text-2xl font-semibold mb-4">Акции</h1>
            <div className="bg-white rounded-xl border p-4 mb-4 space-y-2">
              <input className="border rounded-lg px-3 py-2 text-sm w-full" placeholder="Название" value={newPromo.title} onChange={e => setNewPromo({ ...newPromo, title: e.target.value })} />
              <textarea className="border rounded-lg px-3 py-2 text-sm w-full" rows={2} placeholder="Описание" value={newPromo.description} onChange={e => setNewPromo({ ...newPromo, description: e.target.value })} />
              <button onClick={addPromo} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">Добавить</button>
            </div>
            <div className="bg-white rounded-xl border divide-y">
              {promos.map(p => (
                <div key={p.id} className="px-4 py-3 flex justify-between text-sm">
                  <div><div className="font-medium">{p.title}</div><div className="text-gray-500">{p.description}</div></div>
                  <button onClick={() => deletePromo(p.id)} className="text-red-600">Удалить</button>
                </div>
              ))}
              {promos.length === 0 && <div className="p-6 text-center text-gray-400">Пусто</div>}
            </div>
          </div>
        )}

        {tab === 'tech' && (
          <div>
            <h1 className="text-2xl font-semibold mb-4">Техкарты</h1>
            <div className="bg-white rounded-xl border p-4 mb-4 space-y-2">
              <input className="border rounded-lg px-3 py-2 text-sm w-full" placeholder="Название" value={newCard.title} onChange={e => setNewCard({ ...newCard, title: e.target.value })} />
              <input className="border rounded-lg px-3 py-2 text-sm w-full" placeholder="Ингредиенты через запятую" value={newCard.ingredients} onChange={e => setNewCard({ ...newCard, ingredients: e.target.value })} />
              <textarea className="border rounded-lg px-3 py-2 text-sm w-full" rows={3} placeholder="Шаги с новой строки" value={newCard.steps} onChange={e => setNewCard({ ...newCard, steps: e.target.value })} />
              <input className="border rounded-lg px-3 py-2 text-sm w-full" placeholder="Выход (300 г)" value={newCard.outputWeight} onChange={e => setNewCard({ ...newCard, outputWeight: e.target.value })} />
              <button onClick={addTechCard} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">Добавить</button>
            </div>
            <div className="bg-white rounded-xl border divide-y">
              {techCards.map(tc => (
                <div key={tc.id} className="px-4 py-3 flex justify-between text-sm">
                  <span>{tc.title}</span>
                  <button onClick={() => deleteTechCard(tc.id)} className="text-red-600">Удалить</button>
                </div>
              ))}
              {techCards.length === 0 && <div className="p-6 text-center text-gray-400">Пусто</div>}
            </div>
          </div>
        )}

        {tab === 'shifts' && (
          <div>
            <h1 className="text-2xl font-semibold mb-4">Смены</h1>
            <div className="bg-white rounded-xl border p-4 mb-4 flex gap-3 flex-wrap items-end">
              <input type="date" className="border rounded-lg px-3 py-2 text-sm" value={newShift.date} onChange={e => setNewShift({ ...newShift, date: e.target.value })} />
              <input type="time" className="border rounded-lg px-3 py-2 text-sm" value={newShift.startTime} onChange={e => setNewShift({ ...newShift, startTime: e.target.value })} />
              <input type="time" className="border rounded-lg px-3 py-2 text-sm" value={newShift.endTime} onChange={e => setNewShift({ ...newShift, endTime: e.target.value })} />
              <select className="border rounded-lg px-3 py-2 text-sm" value={newShift.userId} onChange={e => setNewShift({ ...newShift, userId: e.target.value })}>
                <option value="">Сотрудник</option>
                {staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <button onClick={addShift} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">Создать</button>
            </div>
            <div className="bg-white rounded-xl border divide-y">
              {shifts.map(s => (
                <div key={s.id} className="px-4 py-3 text-sm">
                  {new Date(s.date).toLocaleDateString('ru')} · {s.startTime}–{s.endTime} · {s.user?.name || '—'}
                </div>
              ))}
              {shifts.length === 0 && <div className="p-6 text-center text-gray-400">Смен нет</div>}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
