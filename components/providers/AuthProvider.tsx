'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { accessToken, fetchMe } = useAuthStore();

  useEffect(() => {
    if (accessToken) {
      fetchMe();
    }
  }, []);

  return <>{children}</>;
}
