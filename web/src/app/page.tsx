import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white gap-6">
      <h1 className="text-5xl font-bold">HallBook</h1>
      <p className="text-gray-600">Сервис для заведений</p>
      <div className="flex gap-4">
        <Link href="/guest?s=test-cafe" className="bg-blue-600 text-white px-6 py-3 rounded-lg">
          Гостевая (тест)
        </Link>
        <Link href="/login" className="border border-blue-600 text-blue-600 px-6 py-3 rounded-lg">
          Вход для персонала
        </Link>
      </div>
    </div>
  );
}
