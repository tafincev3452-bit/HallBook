'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function StaffCardPage() {
  const params = useParams();
  const id = params.id as string;

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    fetch(`${API}/users/card/${id}`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(setUser)
      .catch(() => setError('Сотрудник не найден'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex h-screen items-center justify-center text-gray-500">Загрузка...</div>;
  if (error || !user) return <div className="flex h-screen items-center justify-center text-gray-500">{error || 'Не найдено'}</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center">
        <div className="w-24 h-24 bg-blue-100 text-blue-600 rounded-full mx-auto flex items-center justify-center text-3xl font-bold mb-4">
          {user.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2) || '?'}
        </div>
        <h1 className="text-2xl font-semibold text-gray-900">{user.name}</h1>
        {user.position && <p className="text-gray-500 mt-1">{user.position}</p>}
        {user.photo && (
          <img src={user.photo} alt="" className="w-32 h-32 rounded-full mx-auto mt-4 object-cover" />
        )}
        <div className="mt-6 text-sm text-gray-400">HallBook · Карточка сотрудника</div>
      </div>
    </div>
  );
}
