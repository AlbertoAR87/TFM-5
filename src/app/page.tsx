'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/create');
  }, [router]);

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <p className="text-gray-600">Redirigiendo al panel de control...</p>
    </div>
  );
}