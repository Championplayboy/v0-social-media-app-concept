import { createHash, timingSafeEqual } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db/index';
import { user } from '@/lib/db/schema';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const setupSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(12).max(128),
  setupSecret: z.string().min(1).max(512),
});

function matchesSecret(provided: string, expected: string) {
  const providedHash = createHash('sha256').update(provided).digest();
  const expectedHash = createHash('sha256').update(expected).digest();
  return timingSafeEqual(providedHash, expectedHash);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = setupSchema.safeParse(body);
  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const setupSecret = process.env.OWNER_SETUP_SECRET;

  if (
    (process.env.BETTER_AUTH_SECRET?.length ?? 0) < 32 ||
    Buffer.byteLength(process.env.OWNER_SETUP_SECRET ?? '') < 32
  ) {
    return NextResponse.json({ error: 'Owner setup is unavailable until secure authentication and setup secrets are configured.' }, { status: 503 });
  }

  if (!parsed.success || !ownerEmail || !setupSecret || Buffer.byteLength(setupSecret) < 32) {
    return NextResponse.json({ error: 'Owner setup is unavailable or the submitted details are invalid.' }, { status: 400 });
  }

  if (parsed.data.email.trim().toLowerCase() !== ownerEmail || !matchesSecret(parsed.data.setupSecret, setupSecret)) {
    return NextResponse.json({ error: 'Owner setup could not be verified.' }, { status: 403 });
  }

  try {
    const [existingOwner] = await db.select({ id: user.id }).from(user).where(eq(user.email, ownerEmail)).limit(1);
    if (existingOwner) {
      return NextResponse.json({ error: 'Owner setup has already been completed. Sign in instead.' }, { status: 409 });
    }

    return await auth.api.signUpEmail({
      body: {
        name: 'Championbandwagon Owner',
        email: ownerEmail,
        password: parsed.data.password,
      },
      headers: request.headers,
      asResponse: true,
    });
  } catch (error) {
    console.error('Owner account setup failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Could not complete owner setup. Please try again.' }, { status: 503 });
  }
}
