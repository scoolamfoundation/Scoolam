/**
 * ⚠ ANYTHING PLATFORM — DO NOT REWRITE THIS FILE ⚠
 *
 * Shipped v2 auth scaffolding. Same contract as signup/page.tsx: <form
 * onSubmit>, e.preventDefault(), and window.location.href redirect are all
 * load-bearing for the mobile WebView. DO NOT replace <form onSubmit> with
 * <button onClick> — that broke signin platform-wide in a prior AI rewrite.
 *
 *   Safe:   restyle, rewrite copy, add form fields.
 *   Unsafe: replacing <form>, removing preventDefault, bypassing
 *           authClient.signIn.email, changing the callbackUrl redirect.
 */
'use client';

import { useSearchParams } from 'next/navigation';
import { type FormEvent, Suspense, useState } from 'react';
import { SocialSignInButtons } from '@/components/SocialSignInButtons';
import { authClient } from '@/lib/auth-client';

function SignInForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error: signInError } = await authClient.signIn.email({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message ?? 'Sign in failed');
      setLoading(false);
      return;
    }

    if (typeof window !== 'undefined') {
      window.location.href = callbackUrl;
    } else {
      console.warn('signin: window is undefined; cannot redirect to callbackUrl');
    }
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#F9FAFB] p-[16px]">
      <form
        onSubmit={(e) => {
          void onSubmit(e);
        }}
        className="flex w-full max-w-[400px] flex-col gap-[16px] rounded-[24px] bg-white p-[32px] shadow-sm border border-gray-100"
      >
        <div className="flex flex-col items-center mb-4">
          <div className="w-[88px] h-[88px] rounded-full bg-[#0D4C3E] flex items-center justify-center mb-3">
            <img
              src="https://dtvoeevhaseb5.cloudfront.net/user-uploads/b322290c-0a64-4272-b044-83fbf3d71d7e.png"
              alt="Scoolam"
              className="w-[64px] h-[64px] object-contain"
            />
          </div>
          <h1 className="text-[26px] font-bold text-[#0D4C3E]">Welcome Back</h1>
          <p className="text-gray-500 text-sm mt-1">Sign in to your learning account</p>
        </div>

        <label className="flex flex-col gap-[6px] text-[14px] font-medium text-gray-700">
          Email
          <input
            type="email"
            required
            placeholder="email@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-[12px] border border-gray-200 p-[12px] text-[16px] outline-none focus:border-[#0D4C3E] focus:ring-1 focus:ring-[#0D4C3E]"
          />
        </label>

        <label className="flex flex-col gap-[6px] text-[14px] font-medium text-gray-700">
          Password
          <input
            type="password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-[12px] border border-gray-200 p-[12px] text-[16px] outline-none focus:border-[#0D4C3E] focus:ring-1 focus:ring-[#0D4C3E]"
          />
        </label>

        {error && (
          <div className="rounded-[8px] bg-red-50 p-[10px] text-[14px] text-red-600">{error}</div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="rounded-[12px] bg-[#0D4C3E] p-[14px] text-[16px] font-bold text-white shadow-sm hover:bg-[#0a3d32] transition-colors disabled:opacity-50"
        >
          {loading ? 'Signing in…' : 'Sign In'}
        </button>

        <SocialSignInButtons callbackUrl={callbackUrl} />

        <a
          href="/account/signup"
          className="text-center text-[14px] text-[#0D4C3E] font-semibold hover:underline"
        >
          Don't have an account? Sign up
        </a>
      </form>
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense>
      <SignInForm />
    </Suspense>
  );
}
