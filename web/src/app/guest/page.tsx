'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

const API = 'http://localhost:3000';

function GuestContent() {
  const searchParams = useSearchParams();
  const subdomain = searchParams.get('s') || 'test-cafe';

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTable, setSelectedTable] = useState<any>(null);
  const [form, setForm] = useState({ name: '', phone: '', date: '', guests: 2 });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    fetch(`${API}/establishments/public/${subdomain}`)
      .then(async r => {
        if (!r.ok) {
          const text = await r.text();
          throw new Error(text || 'Не найдено');
        }
        return r.json();
      })
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(e => {
        setError(e.message || 'Ошибка загрузки');
        setLoading(false);
      });
  }, [subdomain]);

  const book = async () => {
    if (!selectedTable) return;
    const res = await fetch(`${API}/bookings/public`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tableId: selectedTable.id,
        establishmentId: data.id,
        guestName: form.name,
        guestPhone: form.phone,
        date: form.date,
        guestsCount: Number(form.guests),
      }),
    });
    if (res.ok) {
      setMsg('Бронь отправлена!');
      setSelectedTable(null);
    } else {
      setMsg('Ошибка');
    }
  };

  if (loading) return <div className="p-8 text-center">Загрузка...</div>;
  if (error || !data) return (
    <div className="p-8 text-center">
      <p>Заведение не найдено</p>
      <p className="text-sm text-gray-500 mt-2">{error}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <header className="bg-white shadow-sm p-6">
        <h1 className="text-3xl font-bold text-center">{data.name}</h1>
        <p className="text-center text-gray-500 mt-1">Забронируйте столик</p>
      </header>

      <main className="max-w-5xl mx-auto p-6 grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold mb-4">Схема зала</h2>
          <div className="relative bg-gray-100 border rounded-xl h-[420px] overflow-hidden">
            {data.tables?.map((t: any) => (
              <button
                key={t.id}
                onClick={() => setSelectedTable(t)}
                className={`absolute w-20 h-16 rounded-lg flex flex-col items-center justify-center text-sm font-medium transition
                  ${selectedTable?.id === t.id ? 'bg-blue-600 text-white ring-4 ring-blue-300' : 'bg-white border shadow hover:bg-blue-50'}`}
                style={{ left: t.x, top: t.y }}
              >
                <span>{t.name}</span>
                <span className="text-xs opacity-70">{t.seats} мест</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">
            {selectedTable ? `Бронь: ${selectedTable.name}` : 'Выберите стол'}
          </h2>

          {selectedTable && (
            <div className="bg-white p-6 rounded-xl shadow space-y-4">
              <input className="w-full border rounded-lg px-4 py-2" placeholder="Имя" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              <input className="w-full border rounded-lg px-4 py-2" placeholder="Телефон" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              <input type="datetime-local" className="w-full border rounded-lg px-4 py-2" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
              <input type="number" min={1} className="w-full border rounded-lg px-4 py-2" placeholder="Гостей" value={form.guests} onChange={e => setForm({ ...form, guests: Number(e.target.value) })} />
              <button onClick={book} className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700">Забронировать</button>
              {msg && <p className="text-center text-green-600">{msg}</p>}
            </div>
          )}
        </div>
      </main>

      <section className="max-w-5xl mx-auto p-6">
        <h2 className="text-2xl font-semibold mb-4">Меню</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {data.menuItems?.map((m: any) => (
            <div key={m.id} className="bg-white p-4 rounded-lg shadow flex justify-between">
              <span>{m.name}</span>
              <span className="font-medium">{m.price} ₽</span>
            </div>
          ))}
        </div>

        {data.promotions?.length > 0 && (
          <>
            <h2 className="text-2xl font-semibold mt-10 mb-4">Акции</h2>
            <div className="space-y-3">
              {data.promotions.map((p: any) => (
                <div key={p.id} className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
                  <div className="font-medium">{p.title}</div>
                  <div className="text-sm text-gray-600">{p.description}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default function GuestPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Загрузка...</div>}>
      <GuestContent />
    </Suspense>
  );
}
