'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function StaffPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const u = localStorage.getItem('user');
    if (!token || !u) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(u));

    fetch(`${API}/shifts`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setShifts(data);
        else setShifts([]);
      })
      .catch(() => setShifts([]))
      .finally(() => setLoading(false));
  }, [router]);

  const logout = () => {
    localStorage.clear();
    router.push('/login');
  };

  if (!user || loading) return <div className="p-8 text-center text-gray-500">Загрузка...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Привет, {user.name}</h1>
          <div className="flex gap-4">
            <button onClick={() => router.push('/staff/hookah')} className="text-sm text-blue-600">
              Кальянщик
            </button>
            <button onClick={logout} className="text-sm text-gray-500 hover:text-black">
              Выйти
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <p><b>Должность:</b> {user.position || '—'}</p>
          <p><b>Роль:</b> {user.role}</p>
        </div>

        <h2 className="text-xl font-semibold mb-4">Мои смены</h2>
        <div className="space-y-3">
          {shifts.map(s => (
            <div key={s.id} className="bg-white p-4 rounded-lg shadow flex justify-between">
              <span>{new Date(s.date).toLocaleDateString('ru')}</span>
              <span>{s.startTime} — {s.endTime}</span>
              <span className="text-sm text-gray-500">{s.status}</span>
            </div>
          ))}
          {shifts.length === 0 && <p className="text-gray-500">Смен пока нет</p>}
        </div>
      </div>
    </div>
  );
}
