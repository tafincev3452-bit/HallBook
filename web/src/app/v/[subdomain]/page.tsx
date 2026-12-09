'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

const API = 'http://localhost:3000';

export default function VenuePage() {
  const params = useParams();
  const subdomain = params.subdomain as string;

  const [est, setEst] = useState<any>(null);
  const [menu, setMenu] = useState<any[]>([]);
  const [promos, setPromos] = useState<any[]>([]);
  const [tables, setTables] = useState<any[]>([]);
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showBooking, setShowBooking] = useState(false);
  const [booking, setBooking] = useState({ tableId: '', guestName: '', guestPhone: '', date: '', guestsCount: 2 });
  const [bookingDone, setBookingDone] = useState(false);

  useEffect(() => {
    if (!subdomain) return;
    Promise.all([
      fetch(`${API}/public/${subdomain}`).then(r => r.ok ? r.json() : Promise.reject()),
      fetch(`${API}/public/${subdomain}/menu`).then(r => r.json()),
      fetch(`${API}/public/${subdomain}/promotions`).then(r => r.json()),
      fetch(`${API}/public/${subdomain}/tables`).then(r => r.json()),
      fetch(`${API}/public/${subdomain}/shifts`).then(r => r.json()),
    ])
      .then(([e, m, p, t, s]) => {
        setEst(e);
        setMenu(m);
        setPromos(p);
        setTables(t);
        setShifts(s);
      })
      .catch(() => setError('Заведение не найдено'))
      .finally(() => setLoading(false));
  }, [subdomain]);

  const submitBooking = async () => {
    if (!booking.tableId || !booking.guestName || !booking.guestPhone || !booking.date) return;
    await fetch(`${API}/public/${subdomain}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(booking),
    });
    setBookingDone(true);
    setShowBooking(false);
  };

  if (loading) return <div className="flex h-screen items-center justify-center text-gray-500">Загрузка...</div>;
  if (error) return <div className="flex h-screen items-center justify-center text-gray-500">{error}</div>;

  const categories = [...new Set(menu.map(m => m.category).filter(Boolean))];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            {est.logo && <img src={est.logo} alt="" className="w-16 h-16 rounded-xl object-cover" />}
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">{est.name}</h1>
              <button
                onClick={() => setShowBooking(true)}
                className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                Забронировать стол
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-8">
        {bookingDone && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-green-700">
            Заявка отправлена! Мы свяжемся с вами для подтверждения.
          </div>
        )}

        {promos.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Акции</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {promos.map(p => (
                <div key={p.id} className="bg-white rounded-xl border p-4 flex gap-4">
                  {p.image && <img src={p.image} alt="" className="w-20 h-20 rounded-lg object-cover flex-shrink-0" />}
                  <div>
                    <div className="font-medium text-gray-900">{p.title}</div>
                    <div className="text-sm text-gray-500">{p.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {shifts.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Сегодня на смене</h2>
            <div className="flex gap-3 flex-wrap">
              {shifts.map(s => (
                <div key={s.id} className="bg-white rounded-xl border px-4 py-3 flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-medium">
                    {s.user?.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2) || '?'}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 text-sm">{s.user?.name}</div>
                    <div className="text-xs text-gray-500">{s.user?.position || ''} · {s.startTime}–{s.endTime}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {menu.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Меню</h2>
            {categories.length > 0 ? (
              categories.map(cat => (
                <div key={cat} className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500 mb-2">{cat}</h3>
                  <div className="bg-white rounded-xl border divide-y">
                    {menu.filter(m => m.category === cat).map(m => (
                      <div key={m.id} className="px-4 py-3 flex justify-between">
                        <span className="text-gray-900">{m.name}</span>
                        <span className="text-gray-600">{m.price} ₽</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white rounded-xl border divide-y">
                {menu.map(m => (
                  <div key={m.id} className="px-4 py-3 flex justify-between">
                    <span className="text-gray-900">{m.name}</span>
                    <span className="text-gray-600">{m.price} ₽</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {showBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Бронирование стола</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Стол</label>
                <select
                  className="border rounded-lg px-3 py-2 text-sm w-full text-gray-900"
                  value={booking.tableId}
                  onChange={e => setBooking({ ...booking, tableId: e.target.value })}
                >
                  <option value="">Выберите стол</option>
                  {tables.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.seats} мест)</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Ваше имя</label>
                <input
                  className="border rounded-lg px-3 py-2 text-sm w-full text-gray-900"
                  placeholder="Иван"
                  value={booking.guestName}
                  onChange={e => setBooking({ ...booking, guestName: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Телефон</label>
                <input
                  className="border rounded-lg px-3 py-2 text-sm w-full text-gray-900"
                  placeholder="+7 999 123-45-67"
                  value={booking.guestPhone}
                  onChange={e => setBooking({ ...booking, guestPhone: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Дата и время</label>
                <input
                  type="datetime-local"
                  className="border rounded-lg px-3 py-2 text-sm w-full text-gray-900"
                  value={booking.date}
                  onChange={e => setBooking({ ...booking, date: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Количество гостей</label>
                <input
                  type="number"
                  className="border rounded-lg px-3 py-2 text-sm w-full text-gray-900"
                  value={booking.guestsCount}
                  onChange={e => setBooking({ ...booking, guestsCount: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowBooking(false)} className="flex-1 border rounded-lg py-2 text-sm text-gray-600">Отмена</button>
              <button onClick={submitBooking} className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm font-medium">Отправить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
