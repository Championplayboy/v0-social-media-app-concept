import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { completeTursoUpload, TursoUploadError } from '@/lib/turso-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const idSchema = z.string().uuid();

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const uploadToken = request.headers.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!idSchema.safeParse(id).success || !idSchema.safeParse(uploadToken).success) {
    return NextResponse.json({ error: 'Invalid upload request.' }, { status: 400 });
  }

  try {
    const result = await completeTursoUpload(id, uploadToken!);
    return NextResponse.json({ post: result.post }, {
      status: result.alreadyPublished ? 200 : 201,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    if (error instanceof TursoUploadError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error('Turso video finalization failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Could not publish the video. Retry the upload.' }, { status: 503 });
  }
}
