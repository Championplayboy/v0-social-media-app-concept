import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { OwnerAuthForm } from '@/components/owner-auth-form';
import { auth } from '@/lib/auth';
import { isOwnerEmail } from '@/lib/owner';

export const dynamic = 'force-dynamic';

export default async function OwnerSignInPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (isOwnerEmail(session?.user.email)) redirect('/');

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-zinc-950 px-4 py-10 text-zinc-950">
      <section className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Championbandwagon</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Owner sign in</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600">Sign in to manage community videos. Only the designated owner can remove posts.</p>
        <OwnerAuthForm mode="sign-in" />
        <p className="mt-6 text-center text-sm text-zinc-600">
          First time here? <a className="font-semibold text-emerald-800 underline underline-offset-4" href="/owner/setup">Set up the owner account</a>
        </p>
      </section>
    </main>
  );
}
