import { toNextJsHandler } from 'better-auth/next-js';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

const handlers = toNextJsHandler(auth);

export const GET = handlers.GET;

export async function POST(request: Request) {
  const pathname = new URL(request.url).pathname.replace(/\/+$/, '');
  if (pathname.endsWith('/sign-up/email')) {
    return NextResponse.json({ error: 'Public account registration is disabled.' }, { status: 403 });
  }

  return handlers.POST(request);
}
