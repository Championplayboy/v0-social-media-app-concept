import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { OwnerAuthForm } from '@/components/owner-auth-form';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db/index';
import { user } from '@/lib/db/schema';
import { isOwnerEmail } from '@/lib/owner';

export const dynamic = 'force-dynamic';

export default async function OwnerSetupPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (isOwnerEmail(session?.user.email)) redirect('/');

  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const [existingOwner] = ownerEmail
    ? await db.select({ id: user.id }).from(user).where(eq(user.email, ownerEmail)).limit(1)
    : [];

  if (existingOwner) redirect('/owner/sign-in');

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-zinc-950 px-4 py-10 text-zinc-950">
      <section className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Championbandwagon</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Set up the owner account</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600">This one-time setup requires the owner email and setup secret configured for this project. Use a unique password with at least 12 characters.</p>
        <OwnerAuthForm
          mode="setup"
          authSecretReady={(process.env.BETTER_AUTH_SECRET?.length ?? 0) >= 32}
          setupSecretReady={Buffer.byteLength(process.env.OWNER_SETUP_SECRET ?? '') >= 32}
        />
        <p className="mt-6 text-center text-sm text-zinc-600">
          Already set up? <a className="font-semibold text-emerald-800 underline underline-offset-4" href="/owner/sign-in">Sign in</a>
        </p>
      </section>
    </main>
  );
}
