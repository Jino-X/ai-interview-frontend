'use client';
import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Loader2 } from 'lucide-react';

function CallbackContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { setTokens, fetchMe } = useAuthStore();

  useEffect(() => {
    const token = params.get('token');
    const refresh = params.get('refresh');
    if (token && refresh) {
      setTokens(token, refresh);
      fetchMe().then(() => router.push('/dashboard'));
    } else {
      router.push('/login');
    }
  }, []);

  return <Loader2 className="h-8 w-8 animate-spin text-primary" />;
}

export default function AuthCallbackPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin text-primary" />}>
        <CallbackContent />
      </Suspense>
    </div>
  );
}
