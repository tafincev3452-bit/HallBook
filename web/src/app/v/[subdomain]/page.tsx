'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function VenuePage() {
  const params = useParams();
  const subdomain = params.subdomain as string;

  const [est, setEst] = useState<any>(null);
  const [menu, setMenu] = useState<any[]>([]);
  const [promos, setPromos] = useState<any[]>([]);
  const [tables, setTables] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showBooking, setShowBooking] = useState(false);
  const [selectedTable, setSelectedTable] = useState<any>(null);
  const [booking, setBooking] = useState({ guestName: '', guestPhone: '', date: '', guestsCount: 2 });
  const [bookingDone, setBookingDone] = useState(false);

  useEffect(() => {
    if (!subdomain) return;
    Promise.all([
      fetch(`${API}/public/${subdomain}`).then(r => (r.ok ? r.json() : Promise.reject())),
      fetch(`${API}/public/${subdomain}/menu`).then(r => r.json()).catch(() => []),
      fetch(`${API}/public/${subdomain}/promotions`).then(r => r.json()).catch(() => []),
      fetch(`${API}/public/${subdomain}/tables`).then(r => r.json()).catch(() => []),
    ])
      .then(([e, m, p, t]) => {
        setEst(e);
        setMenu(Array.isArray(m) ? m : []);
        setPromos(Array.isArray(p) ? p : []);
        setTables(Array.isArray(t) ? t : []);
      })
      .catch(() => setError('Заведение не найдено'))
      .finally(() => setLoading(false));
  }, [subdomain]);

  const openBooking = (table?: any) => {
    setSelectedTable(table || null);
    setShowBooking(true);
    setBookingDone(false);
  };

  const submitBooking = async () => {
    const tableId = selectedTable?.id;
    if (!tableId || !booking.guestName || !booking.guestPhone || !booking.date) return;
    const res = await fetch(`${API}/public/${subdomain}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...booking, tableId }),
    });
    if (res.ok) {
      setBookingDone(true);
      setShowBooking(false);
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center text-gray-500">Загрузка...</div>;
  if (error || !est) return <div className="flex h-screen items-center justify-center text-gray-500">{error || 'Не найдено'}</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-6 flex justify-between items-center">
          <h1 className="text-2xl font-semibold text-gray-900">{est.name}</h1>
          <button onClick={() => openBooking()} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
            Забронировать
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-8">
        {bookingDone && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-green-700">
            Заявка отправлена! Мы свяжемся для подтверждения.
          </div>
        )}

        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Схема зала</h2>
          <div className="relative bg-white border rounded-xl" style={{ height: 360 }}>
            {tables.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
                Столов пока нет
              </div>
            )}
            {tables.map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => openBooking(t)}
                className="absolute w-[72px] h-[72px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex flex-col items-center justify-center shadow"
                style={{ left: t.x || 20, top: t.y || 20 }}
              >
                <span className="text-xs font-semibold">{t.name}</span>
                <span className="text-[10px] opacity-80">{t.seats} мест</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-2">Нажми на стол, чтобы забронировать</p>
        </section>

        {promos.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold mb-3">Акции</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {promos.map(p => (
                <div key={p.id} className="bg-white rounded-xl border p-4">
                  <div className="font-medium">{p.title}</div>
                  <div className="text-sm text-gray-500">{p.description}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {menu.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold mb-3">Меню</h2>
            <div className="bg-white rounded-xl border divide-y">
              {menu.map(m => (
                <div key={m.id} className="px-4 py-3 flex justify-between">
                  <span>{m.name}</span>
                  <span className="text-gray-600">{m.price} ₽</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {showBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">
              Бронь{selectedTable ? `: ${selectedTable.name}` : ''}
            </h2>
            <div className="space-y-3">
              {!selectedTable && (
                <select
                  className="border rounded-lg px-3 py-2 text-sm w-full"
                  onChange={e => setSelectedTable(tables.find(t => t.id === e.target.value) || null)}
                >
                  <option value="">Выберите стол</option>
                  {tables.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.seats} мест)</option>
                  ))}
                </select>
              )}
              <input className="border rounded-lg px-3 py-2 text-sm w-full" placeholder="Имя" value={booking.guestName} onChange={e => setBooking({ ...booking, guestName: e.target.value })} />
              <input className="border rounded-lg px-3 py-2 text-sm w-full" placeholder="Телефон" value={booking.guestPhone} onChange={e => setBooking({ ...booking, guestPhone: e.target.value })} />
              <input type="datetime-local" className="border rounded-lg px-3 py-2 text-sm w-full" value={booking.date} onChange={e => setBooking({ ...booking, date: e.target.value })} />
              <input type="number" className="border rounded-lg px-3 py-2 text-sm w-full" value={booking.guestsCount} onChange={e => setBooking({ ...booking, guestsCount: Number(e.target.value) })} />
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowBooking(false)} className="flex-1 border rounded-lg py-2 text-sm">Отмена</button>
              <button onClick={submitBooking} className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm font-medium">Отправить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
