'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const API = 'http://localhost:3000';

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [tab, setTab] = useState('shifts');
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
  const [newPromo, setNewPromo] = useState({ title: '', description: '', image: '' });
  const [newCard, setNewCard] = useState({ title: '', ingredients: '', steps: '', outputWeight: '' });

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
    fetch(`${API}/promotions`, { headers }).then(r => r.json()).then(setPromos);
    fetch(`${API}/tech-cards`, { headers }).then(r => r.json()).then(setTechCards);
  };

  const addTable = async () => {
    if (!newTable.name) return;
    await fetch(`${API}/tables`, { method: 'POST', headers, body: JSON.stringify({ name: newTable.name, x: 100, y: 100, seats: Number(newTable.seats) }) });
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
    await fetch(`${API}/menu`, { method: 'POST', headers, body: JSON.stringify({ name: newMenu.name, price: Number(newMenu.price), category: newMenu.category }) });
    setNewMenu({ name: '', price: 0, category: '' });
    loadAll();
  };

  const deleteMenu = async (id: string) => {
    if (!confirm('Удалить позицию?')) return;
    await fetch(`${API}/menu/${id}`, { method: 'DELETE', headers });
    loadAll();
  };

  const setBookingStatus = async (id: string, status: string) => {
    await fetch(`${API}/bookings/${id}/status`, { method: 'PATCH', headers, body: JSON.stringify({ status }) });
    loadAll();
  };

  const addShift = async () => {
    if (!newShift.date || !newShift.userId) return;
    await fetch(`${API}/shifts`, { method: 'POST', headers, body: JSON.stringify(newShift) });
    setNewShift({ date: '', startTime: '09:00', endTime: '17:00', userId: '' });
    loadAll();
  };

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setNewPromo({ ...newPromo, image: reader.result as string });
    reader.readAsDataURL(file);
  };

  const addPromo = async () => {
    if (!newPromo.title) return;
    await fetch(`${API}/promotions`, { method: 'POST', headers, body: JSON.stringify(newPromo) });
    setNewPromo({ title: '', description: '', image: '' });
    loadAll();
  };

  const deletePromo = async (id: string) => {
    if (!confirm('Удалить акцию?')) return;
    await fetch(`${API}/promotions/${id}`, { method: 'DELETE', headers });
    loadAll();
  };

  const addTechCard = async () => {
    if (!newCard.title) return;
    await fetch(`${API}/tech-cards`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        title: newCard.title,
        ingredients: newCard.ingredients.split('\n').filter(Boolean),
        steps: newCard.steps.split('\n').filter(Boolean),
        outputWeight: newCard.outputWeight,
      }),
    });
    setNewCard({ title: '', ingredients: '', steps: '', outputWeight: '' });
    loadAll();
  };

  const deleteTechCard = async (id: string) => {
    if (!confirm('Удалить техкарту?')) return;
    await fetch(`${API}/tech-cards/${id}`, { method: 'DELETE', headers });
    loadAll();
  };

  const getInitials = (name: string) => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  const calcDuration = (start: string, end: string) => {
    if (!start || !end) return '';
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    let mins = (eh * 60 + em) - (sh * 60 + sm);
    if (mins < 0) mins += 24 * 60;
    return `${Math.round(mins / 60)} ч`;
  };

  if (!user) return <div className="flex h-screen items-center justify-center text-gray-500">Загрузка...</div>;

  const nav = [
    { id: 'tables', label: 'Столы', icon: '🏠' },
    { id: 'bookings', label: 'Брони', icon: '📅' },
    { id: 'menu', label: 'Меню', icon: '📋' },
    { id: 'promos', label: 'Акции', icon: '🎉' },
    { id: 'tech', label: 'Техкарты', icon: '📖' },
    { id: 'shifts', label: 'Смены', icon: '⏰' },
  ];

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900">
      <aside className="w-56 bg-white border-r flex flex-col">
        <div className="p-4 border-b">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white text-sm font-bold">H</div>
            <div>
              <div className="font-semibold text-sm text-gray-900">HallBook</div>
              <div className="text-xs text-gray-500">админ панель</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-2">
          {nav.map(item => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm mb-1 transition-colors ${
                tab === item.id ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-3 border-t">
          <button
            onClick={() => { localStorage.clear(); router.push('/login'); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900"
          >
            <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center text-xs text-gray-700">{getInitials(user.name)}</div>
            <span className="truncate">{user.name}</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="p-6 max-w-5xl">
          {tab === 'shifts' && (
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 mb-1">Смены</h1>
              <p className="text-sm text-gray-500 mb-6">Управление сменами сотрудников</p>

              <div className="bg-white rounded-xl border p-5 mb-6">
                <h2 className="font-medium text-gray-900 mb-1">Создать смену</h2>
                <p className="text-xs text-gray-500 mb-4">Заполните данные для новой смены</p>
                <div className="flex gap-3 flex-wrap items-end">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Дата</label>
                    <input type="date" className="border rounded-lg px-3 py-2 text-sm text-gray-900" value={newShift.date} onChange={e => setNewShift({ ...newShift, date: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Время начала</label>
                    <input type="time" className="border rounded-lg px-3 py-2 text-sm text-gray-900" value={newShift.startTime} onChange={e => setNewShift({ ...newShift, startTime: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Время окончания</label>
                    <input type="time" className="border rounded-lg px-3 py-2 text-sm text-gray-900" value={newShift.endTime} onChange={e => setNewShift({ ...newShift, endTime: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Сотрудник</label>
                    <select className="border rounded-lg px-3 py-2 text-sm min-w-[160px] text-gray-900" value={newShift.userId} onChange={e => setNewShift({ ...newShift, userId: e.target.value })}>
                      <option value="">Выберите сотрудника</option>
                      {staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <button onClick={addShift} className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium">Создать смену</button>
                </div>
              </div>

              <div className="bg-white rounded-xl border">
                <div className="p-5 border-b">
                  <h2 className="font-medium text-gray-900">Список смен</h2>
                  <p className="text-xs text-gray-500">Запланированные смены</p>
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-gray-500 border-b">
                      <th className="px-5 py-3 font-medium">Дата</th>
                      <th className="px-5 py-3 font-medium">Смена</th>
                      <th className="px-5 py-3 font-medium">Сотрудник</th>
                      <th className="px-5 py-3 font-medium">Длительность</th>
                      <th className="px-5 py-3 font-medium">Статус</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-900">
                    {shifts.map(s => (
                      <tr key={s.id} className="border-b last:border-0">
                        <td className="px-5 py-3">{new Date(s.date).toLocaleDateString('ru')}</td>
                        <td className="px-5 py-3">{s.startTime} — {s.endTime}</td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium">{getInitials(s.user?.name)}</div>
                            <div>
                              <div>{s.user?.name || '—'}</div>
                              <div className="text-xs text-gray-500">{s.user?.position || ''}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">{calcDuration(s.startTime, s.endTime)}</td>
                        <td className="px-5 py-3">
                          <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded text-xs">Запланирована</span>
                        </td>
                      </tr>
                    ))}
                    {shifts.length === 0 && (
                      <tr><td colSpan={5} className="px-5 py-8 text-center text-gray-400">Смен пока нет</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'tables' && (
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 mb-1">Столы</h1>
              <p className="text-sm text-gray-500 mb-6">Управление столами зала</p>

              <div className="bg-white rounded-xl border p-5 mb-6">
                <div className="flex gap-3 items-end">
                  <div className="flex-1">
                    <label className="block text-xs text-gray-600 mb-1">Название</label>
                    <input className="border rounded-lg px-3 py-2 text-sm w-full text-gray-900" placeholder="Стол 1" value={newTable.name} onChange={e => setNewTable({ ...newTable, name: e.target.value })} />
                  </div>
                  <div className="w-24">
                    <label className="block text-xs text-gray-600 mb-1">Мест</label>
                    <input type="number" className="border rounded-lg px-3 py-2 text-sm w-full text-gray-900" value={newTable.seats} onChange={e => setNewTable({ ...newTable, seats: Number(e.target.value) })} />
                  </div>
                  <button onClick={addTable} className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium">Добавить</button>
                </div>
              </div>

              <div className="bg-white rounded-xl border">
                <div className="p-5 border-b">
                  <h2 className="font-medium text-gray-900">Список столов</h2>
                </div>
                <div className="divide-y">
                  {tables.map(t => (
                    <div key={t.id} className="px-5 py-3 flex justify-between items-center text-gray-900">
                      <div>
                        <span className="font-medium">{t.name}</span>
                        <span className="ml-3 text-gray-500 text-sm">{t.seats} мест</span>
                      </div>
                      <button onClick={() => deleteTable(t.id)} className="text-red-500 text-sm hover:text-red-700">Удалить</button>
                    </div>
                  ))}
                  {tables.length === 0 && <div className="px-5 py-8 text-center text-gray-400">Столов пока нет</div>}
                </div>
              </div>
            </div>
          )}

          {tab === 'bookings' && (
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 mb-1">Брони</h1>
              <p className="text-sm text-gray-500 mb-6">Заявки на бронирование</p>

              <div className="space-y-3">
                {bookings.map(b => (
                  <div key={b.id} className="bg-white rounded-xl border p-4">
                    <div className="flex justify-between items-start">
                      <div className="text-gray-900">
                        <div className="font-medium">{b.guestName}</div>
                        <div className="text-sm text-gray-500">{b.guestPhone}</div>
                        <div className="text-sm mt-1">{new Date(b.date).toLocaleString('ru')} · {b.guestsCount} гостей</div>
                        <div className="text-sm text-gray-500">Стол: {b.table?.name || '—'}</div>
                      </div>
                      <div>
                        {b.status === 'pending' ? (
                          <div className="flex gap-2">
                            <button onClick={() => setBookingStatus(b.id, 'confirmed')} className="bg-green-500 text-white px-3 py-1.5 rounded-lg text-sm">Подтвердить</button>
                            <button onClick={() => setBookingStatus(b.id, 'rejected')} className="bg-red-500 text-white px-3 py-1.5 rounded-lg text-sm">Отклонить</button>
                          </div>
                        ) : (
                          <span className={`px-2 py-1 rounded text-xs ${b.status === 'confirmed' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                            {b.status === 'confirmed' ? 'Подтверждено' : 'Отклонено'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {bookings.length === 0 && <div className="bg-white rounded-xl border p-8 text-center text-gray-400">Броней пока нет</div>}
              </div>
            </div>
          )}

          {tab === 'menu' && (
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 mb-1">Меню</h1>
              <p className="text-sm text-gray-500 mb-6">Позиции меню</p>

              <div className="bg-white rounded-xl border p-5 mb-6">
                <div className="flex gap-3 items-end flex-wrap">
                  <div className="flex-1 min-w-[150px]">
                    <label className="block text-xs text-gray-600 mb-1">Название</label>
                    <input className="border rounded-lg px-3 py-2 text-sm w-full text-gray-900" placeholder="Латте" value={newMenu.name} onChange={e => setNewMenu({ ...newMenu, name: e.target.value })} />
                  </div>
                  <div className="w-28">
                    <label className="block text-xs text-gray-600 mb-1">Цена</label>
                    <input type="number" className="border rounded-lg px-3 py-2 text-sm w-full text-gray-900" placeholder="250" value={newMenu.price || ''} onChange={e => setNewMenu({ ...newMenu, price: Number(e.target.value) })} />
                  </div>
                  <div className="w-36">
                    <label className="block text-xs text-gray-600 mb-1">Категория</label>
                    <input className="border rounded-lg px-3 py-2 text-sm w-full text-gray-900" placeholder="Напитки" value={newMenu.category} onChange={e => setNewMenu({ ...newMenu, category: e.target.value })} />
                  </div>
                  <button onClick={addMenu} className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium">Добавить</button>
                </div>
              </div>

              <div className="bg-white rounded-xl border">
                <div className="p-5 border-b">
                  <h2 className="font-medium text-gray-900">Позиции</h2>
                </div>
                <div className="divide-y">
                  {menu.map(m => (
                    <div key={m.id} className="px-5 py-3 flex justify-between items-center text-gray-900">
                      <div>
                        <span className="font-medium">{m.name}</span>
                        <span className="ml-3">{m.price} ₽</span>
                        <span className="ml-3 text-gray-500 text-sm">{m.category}</span>
                      </div>
                      <button onClick={() => deleteMenu(m.id)} className="text-red-500 text-sm hover:text-red-700">Удалить</button>
                    </div>
                  ))}
                  {menu.length === 0 && <div className="px-5 py-8 text-center text-gray-400">Меню пустое</div>}
                </div>
              </div>
            </div>
          )}

          {tab === 'promos' && (
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 mb-1">Акции</h1>
              <p className="text-sm text-gray-500 mb-6">Акции и спецпредложения</p>

              <div className="bg-white rounded-xl border p-5 mb-6 space-y-3">
                <input className="border rounded-lg px-3 py-2 text-sm w-full text-gray-900" placeholder="Название акции" value={newPromo.title} onChange={e => setNewPromo({ ...newPromo, title: e.target.value })} />
                <textarea className="border rounded-lg px-3 py-2 text-sm w-full text-gray-900" placeholder="Описание" rows={2} value={newPromo.description} onChange={e => setNewPromo({ ...newPromo, description: e.target.value })} />
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Картинка</label>
                  <input type="file" accept="image/*" onChange={handleImage} className="text-sm text-gray-700" />
                  {newPromo.image && <img src={newPromo.image} alt="" className="mt-2 h-20 rounded-lg object-cover" />}
                </div>
                <button onClick={addPromo} className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium">Добавить</button>
              </div>

              <div className="space-y-3">
                {promos.map(p => (
                  <div key={p.id} className="bg-white rounded-xl border p-4 flex gap-4 items-start">
                    {p.image && <img src={p.image} alt="" className="w-20 h-20 rounded-lg object-cover flex-shrink-0" />}
                    <div className="flex-1 text-gray-900">
                      <div className="font-medium">{p.title}</div>
                      <div className="text-sm text-gray-500">{p.description}</div>
                    </div>
                    <button onClick={() => deletePromo(p.id)} className="text-red-500 text-sm">Удалить</button>
                  </div>
                ))}
                {promos.length === 0 && <div className="bg-white rounded-xl border p-8 text-center text-gray-400">Акций пока нет</div>}
              </div>
            </div>
          )}

          {tab === 'tech' && (
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 mb-1">Техкарты</h1>
              <p className="text-sm text-gray-500 mb-6">Технологические карты блюд</p>

              <div className="bg-white rounded-xl border p-5 mb-6 space-y-3">
                <input className="border rounded-lg px-3 py-2 text-sm w-full text-gray-900" placeholder="Название блюда" value={newCard.title} onChange={e => setNewCard({ ...newCard, title: e.target.value })} />
                <input className="border rounded-lg px-3 py-2 text-sm w-full text-gray-900" placeholder="Выход (напр. 300г)" value={newCard.outputWeight} onChange={e => setNewCard({ ...newCard, outputWeight: e.target.value })} />
                <textarea className="border rounded-lg px-3 py-2 text-sm w-full text-gray-900" placeholder="Ингредиенты (каждый с новой строки)" rows={3} value={newCard.ingredients} onChange={e => setNewCard({ ...newCard, ingredients: e.target.value })} />
                <textarea className="border rounded-lg px-3 py-2 text-sm w-full text-gray-900" placeholder="Шаги приготовления (каждый с новой строки)" rows={3} value={newCard.steps} onChange={e => setNewCard({ ...newCard, steps: e.target.value })} />
                <button onClick={addTechCard} className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium">Добавить</button>
              </div>

              <div className="space-y-3">
                {techCards.map(c => (
                  <div key={c.id} className="bg-white rounded-xl border p-4 text-gray-900">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-medium">{c.title}</div>
                      <button onClick={() => deleteTechCard(c.id)} className="text-red-500 text-sm">Удалить</button>
                    </div>
                    {c.outputWeight && <div className="text-sm text-gray-500 mb-2">Выход: {c.outputWeight}</div>}
                    {c.ingredients?.length > 0 && (
                      <div className="text-sm mb-1">
                        <span className="text-gray-500">Ингредиенты:</span> {Array.isArray(c.ingredients) ? c.ingredients.join(', ') : c.ingredients}
                      </div>
                    )}
                    {c.steps?.length > 0 && (
                      <div className="text-sm text-gray-600">
                        {Array.isArray(c.steps) ? c.steps.map((s: string, i: number) => <div key={i}>{i + 1}. {s}</div>) : null}
                      </div>
                    )}
                  </div>
                ))}
                {techCards.length === 0 && <div className="bg-white rounded-xl border p-8 text-center text-gray-400">Техкарт пока нет</div>}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
