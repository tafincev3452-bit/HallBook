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
  const [subdomain, setSubdomain] = useState('');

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
    if (!confirm('\u0423\u0434\u0430\u043b\u0438\u0442\u044c \u0441\u0442\u043e\u043b?')) return;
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

  const onPointerUp = (e: React.PointerEvent) => {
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
    if (!confirm('\u0423\u0434\u0430\u043b\u0438\u0442\u044c?')) return;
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
    if (!confirm('\u0423\u0434\u0430\u043b\u0438\u0442\u044c?')) return;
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
    if (!confirm('\u0423\u0434\u0430\u043b\u0438\u0442\u044c?')) return;
    await fetch(`${API}/tech-cards/${id}`, { method: 'DELETE', headers: getHeaders() });
    loadAll();
  };

  if (!user) return <div className="flex h-screen items-center justify-center text-gray-500">\u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430...</div>;

  const nav = [
    { id: 'tables', label: '\u0421\u0442\u043e\u043b\u044b' },
    { id: 'bookings', label: '\u0411\u0440\u043e\u043d\u0438' },
    { id: 'menu', label: '\u041c\u0435\u043d\u044e' },
    { id: 'promos', label: '\u0410\u043a\u0446\u0438\u0438' },
    { id: 'tech', label: '\u0422\u0435\u0445\u043a\u0430\u0440\u0442\u044b' },
    { id: 'shifts', label: '\u0421\u043c\u0435\u043d\u044b' },
  ];

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900">
      <aside className="w-52 bg-white border-r flex flex-col">
        <div className="p-4 border-b">
          <div className="font-semibold">HallBook</div>
          <div className="text-xs text-gray-500">\u0430\u0434\u043c\u0438\u043d\u043a\u0430</div>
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
            \u0412\u044b\u0439\u0442\u0438
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto p-6">
        {tab === 'tables' && (
          <div>
            <h1 className="text-2xl font-semibold mb-1">\u0421\u0442\u043e\u043b\u044b \u0438 \u0441\u0445\u0435\u043c\u0430 \u0437\u0430\u043b\u0430</h1>
            <p className="text-sm text-gray-500 mb-4">\u041f\u0435\u0440\u0435\u0442\u0430\u0441\u043a\u0438\u0432\u0430\u0439 \u0441\u0442\u043e\u043b\u044b \u043c\u044b\u0448\u043a\u043e\u0439. \u0413\u043e\u0441\u0442\u0435\u0432\u0430\u044f: /v/\u043f\u043e\u0434\u0434\u043e\u043c\u0435\u043d</p>

            <div className="bg-white rounded-xl border p-4 mb-4 flex gap-3 items-end flex-wrap">
              <div className="flex-1 min-w-[140px]">
                <label className="block text-xs text-gray-600 mb-1">\u041d\u0430\u0437\u0432\u0430\u043d\u0438\u0435</label>
                <input
                  className="border rounded-lg px-3 py-2 text-sm w-full"
                  placeholder="\u0421\u0442\u043e\u043b 1"
                  value={newTable.name}
                  onChange={e => setNewTable({ ...newTable, name: e.target.value })}
                />
              </div>
              <div className="w-24">
                <label className="block text-xs text-gray-600 mb-1">\u041c\u0435\u0441\u0442</label>
                <input
                  type="number"
                  className="border rounded-lg px-3 py-2 text-sm w-full"
                  value={newTable.seats}
                  onChange={e => setNewTable({ ...newTable, seats: Number(e.target.value) })}
                />
              </div>
              <button onClick={addTable} className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium">
                + \u0414\u043e\u0431\u0430\u0432\u0438\u0442\u044c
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
                  \u0414\u043e\u0431\u0430\u0432\u044c \u0441\u0442\u043e\u043b \u2014 \u043e\u043d \u043f\u043e\u044f\u0432\u0438\u0442\u0441\u044f \u043d\u0430 \u0441\u0445\u0435\u043c\u0435
                </div>
              )}
              {tables.map(t => (
                <div
                  key={t.id}
                  onPointerDown={e => onPointerDown(e, t)}
                  className="absolute w-[72px] h-[72px] rounded-xl bg-blue-600 text-white flex flex-col items-center justify-center cursor-grab active:cursor-grabbing select-none shadow-md"
                  style={{ left: t.x || 20, top: t.y || 20 }}
                  title="\u041f\u0435\u0440\u0435\u0442\u0430\u0449\u0438"
                >
                  <span className="text-xs font-semibold px-1 text-center leading-tight">{t.name}</span>
                  <span className="text-[10px] opacity-80">{t.seats} \u043c\u0435\u0441\u0442</span>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl border divide-y">
              {tables.map(t => (
                <div key={t.id} className="px-4 py-3 flex justify-between items-center text-sm">
                  <span>{t.name} · {t.seats} \u043c\u0435\u0441\u0442 · x:{Math.round(t.x)} y:{Math.round(t.y)}</span>
                  <button onClick={() => deleteTable(t.id)} className="text-red-600">\u0423\u0434\u0430\u043b\u0438\u0442\u044c</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'bookings' && (
          <div>
            <h1 className="text-2xl font-semibold mb-4">\u0411\u0440\u043e\u043d\u0438</h1>
            <div className="space-y-3">
              {bookings.map(b => (
                <div key={b.id} className="bg-white rounded-xl border p-4 flex justify-between">
                  <div>
                    <div className="font-medium">{b.guestName}</div>
                    <div className="text-sm text-gray-500">{b.guestPhone}</div>
                    <div className="text-sm">{new Date(b.date).toLocaleString('ru')} · {b.guestsCount} \u0433\u043e\u0441\u0442\u0435\u0439</div>
                    <div className="text-sm text-gray-500">\u0421\u0442\u043e\u043b: {b.table?.name || '\u2014'}</div>
                  </div>
                  {b.status === 'pending' ? (
                    <div className="flex gap-2">
                      <button onClick={() => setBookingStatus(b.id, 'confirmed')} className="bg-green-500 text-white px-3 py-1.5 rounded-lg text-sm">\u041f\u043e\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u044c</button>
                      <button onClick={() => setBookingStatus(b.id, 'cancelled')} className="bg-red-500 text-white px-3 py-1.5 rounded-lg text-sm">\u041e\u0442\u043a\u043b\u043e\u043d\u0438\u0442\u044c</button>
                    </div>
                  ) : (
                    <span className="text-sm text-gray-500">{b.status}</span>
                  )}
                </div>
              ))}
              {bookings.length === 0 && <div className="text-gray-400">\u0411\u0440\u043e\u043d\u0435\u0439 \u043d\u0435\u0442</div>}
            </div>
          </div>
        )}

        {tab === 'menu' && (
          <div>
            <h1 className="text-2xl font-semibold mb-4">\u041c\u0435\u043d\u044e</h1>
            <div className="bg-white rounded-xl border p-4 mb-4 flex gap-3 flex-wrap items-end">
              <input className="border rounded-lg px-3 py-2 text-sm" placeholder="\u041d\u0430\u0437\u0432\u0430\u043d\u0438\u0435" value={newMenu.name} onChange={e => setNewMenu({ ...newMenu, name: e.target.value })} />
              <input type="number" className="border rounded-lg px-3 py-2 text-sm w-24" placeholder="\u0426\u0435\u043d\u0430" value={newMenu.price || ''} onChange={e => setNewMenu({ ...newMenu, price: Number(e.target.value) })} />
              <input className="border rounded-lg px-3 py-2 text-sm" placeholder="\u041a\u0430\u0442\u0435\u0433\u043e\u0440\u0438\u044f" value={newMenu.category} onChange={e => setNewMenu({ ...newMenu, category: e.target.value })} />
              <button onClick={addMenu} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">\u0414\u043e\u0431\u0430\u0432\u0438\u0442\u044c</button>
            </div>
            <div className="bg-white rounded-xl border divide-y">
              {menu.map(m => (
                <div key={m.id} className="px-4 py-3 flex justify-between text-sm">
                  <span>{m.name} · {m.price} \u20bd · {m.category}</span>
                  <button onClick={() => deleteMenu(m.id)} className="text-red-600">\u0423\u0434\u0430\u043b\u0438\u0442\u044c</button>
                </div>
              ))}
              {menu.length === 0 && <div className="p-6 text-center text-gray-400">\u041f\u0443\u0441\u0442\u043e</div>}
            </div>
          </div>
        )}

        {tab === 'promos' && (
          <div>
            <h1 className="text-2xl font-semibold mb-4">\u0410\u043a\u0446\u0438\u0438</h1>
            <div className="bg-white rounded-xl border p-4 mb-4 space-y-2">
              <input className="border rounded-lg px-3 py-2 text-sm w-full" placeholder="\u041d\u0430\u0437\u0432\u0430\u043d\u0438\u0435" value={newPromo.title} onChange={e => setNewPromo({ ...newPromo, title: e.target.value })} />
              <textarea className="border rounded-lg px-3 py-2 text-sm w-full" rows={2} placeholder="\u041e\u043f\u0438\u0441\u0430\u043d\u0438\u0435" value={newPromo.description} onChange={e => setNewPromo({ ...newPromo, description: e.target.value })} />
              <button onClick={addPromo} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">\u0414\u043e\u0431\u0430\u0432\u0438\u0442\u044c</button>
            </div>
            <div className="bg-white rounded-xl border divide-y">
              {promos.map(p => (
                <div key={p.id} className="px-4 py-3 flex justify-between text-sm">
                  <div><div className="font-medium">{p.title}</div><div className="text-gray-500">{p.description}</div></div>
                  <button onClick={() => deletePromo(p.id)} className="text-red-600">\u0423\u0434\u0430\u043b\u0438\u0442\u044c</button>
                </div>
              ))}
              {promos.length === 0 && <div className="p-6 text-center text-gray-400">\u041f\u0443\u0441\u0442\u043e</div>}
            </div>
          </div>
        )}

        {tab === 'tech' && (
          <div>
            <h1 className="text-2xl font-semibold mb-4">\u0422\u0435\u0445\u043a\u0430\u0440\u0442\u044b</h1>
            <div className="bg-white rounded-xl border p-4 mb-4 space-y-2">
              <input className="border rounded-lg px-3 py-2 text-sm w-full" placeholder="\u041d\u0430\u0437\u0432\u0430\u043d\u0438\u0435" value={newCard.title} onChange={e => setNewCard({ ...newCard, title: e.target.value })} />
              <input className="border rounded-lg px-3 py-2 text-sm w-full" placeholder="\u0418\u043d\u0433\u0440\u0435\u0434\u0438\u0435\u043d\u0442\u044b \u0447\u0435\u0440\u0435\u0437 \u0437\u0430\u043f\u044f\u0442\u0443\u044e" value={newCard.ingredients} onChange={e => setNewCard({ ...newCard, ingredients: e.target.value })} />
              <textarea className="border rounded-lg px-3 py-2 text-sm w-full" rows={3} placeholder="\u0428\u0430\u0433\u0438 \u0441 \u043d\u043e\u0432\u043e\u0439 \u0441\u0442\u0440\u043e\u043a\u0438" value={newCard.steps} onChange={e => setNewCard({ ...newCard, steps: e.target.value })} />
              <input className="border rounded-lg px-3 py-2 text-sm w-full" placeholder="\u0412\u044b\u0445\u043e\u0434 (300 \u0433)" value={newCard.outputWeight} onChange={e => setNewCard({ ...newCard, outputWeight: e.target.value })} />
              <button onClick={addTechCard} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">\u0414\u043e\u0431\u0430\u0432\u0438\u0442\u044c</button>
            </div>
            <div className="bg-white rounded-xl border divide-y">
              {techCards.map(tc => (
                <div key={tc.id} className="px-4 py-3 flex justify-between text-sm">
                  <span>{tc.title}</span>
                  <button onClick={() => deleteTechCard(tc.id)} className="text-red-600">\u0423\u0434\u0430\u043b\u0438\u0442\u044c</button>
                </div>
              ))}
              {techCards.length === 0 && <div className="p-6 text-center text-gray-400">\u041f\u0443\u0441\u0442\u043e</div>}
            </div>
          </div>
        )}

        {tab === 'shifts' && (
          <div>
            <h1 className="text-2xl font-semibold mb-4">\u0421\u043c\u0435\u043d\u044b</h1>
            <div className="bg-white rounded-xl border p-4 mb-4 flex gap-3 flex-wrap items-end">
              <input type="date" className="border rounded-lg px-3 py-2 text-sm" value={newShift.date} onChange={e => setNewShift({ ...newShift, date: e.target.value })} />
              <input type="time" className="border rounded-lg px-3 py-2 text-sm" value={newShift.startTime} onChange={e => setNewShift({ ...newShift, startTime: e.target.value })} />
              <input type="time" className="border rounded-lg px-3 py-2 text-sm" value={newShift.endTime} onChange={e => setNewShift({ ...newShift, endTime: e.target.value })} />
              <select className="border rounded-lg px-3 py-2 text-sm" value={newShift.userId} onChange={e => setNewShift({ ...newShift, userId: e.target.value })}>
                <option value="">\u0421\u043e\u0442\u0440\u0443\u0434\u043d\u0438\u043a</option>
                {staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <button onClick={addShift} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">\u0421\u043e\u0437\u0434\u0430\u0442\u044c</button>
            </div>
            <div className="bg-white rounded-xl border divide-y">
              {shifts.map(s => (
                <div key={s.id} className="px-4 py-3 text-sm">
                  {new Date(s.date).toLocaleDateString('ru')} · {s.startTime}–{s.endTime} · {s.user?.name || '\u2014'}
                </div>
              ))}
              {shifts.length === 0 && <div className="p-6 text-center text-gray-400">\u0421\u043c\u0435\u043d \u043d\u0435\u0442</div>}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
