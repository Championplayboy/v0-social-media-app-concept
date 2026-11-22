import { eq, sql } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/index';
import { posts } from '@/lib/db/schema';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const maxVideoBytes = 200 * 1024 * 1024;
const maxResponseBytes = 3 * 1024 * 1024;
const idSchema = z.string().uuid();

function rangeNotSatisfiable(size: number) {
  return new Response(null, {
    status: 416,
    headers: {
      'Accept-Ranges': 'bytes',
      'Content-Range': `bytes */${size}`,
    },
  });
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!idSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Video not found.' }, { status: 404 });
  }

  try {
    const [post] = await db.select({
      storageUrl: posts.storageUrl,
      size: sql<number | null>`octet_length(${posts.videoData})`,
    }).from(posts).where(eq(posts.id, id)).limit(1);
    if (!post) return NextResponse.json({ error: 'Video not found.' }, { status: 404 });

    let legacyVideo: Buffer | null = null;
    let size = post.size ?? 0;
    if (!size) {
      const legacyMatch = post.storageUrl.match(/^data:video\/mp4;base64,([A-Za-z0-9+/]+=*)$/);
      if (!legacyMatch) return NextResponse.json({ error: 'Video not found.' }, { status: 404 });
      legacyVideo = Buffer.from(legacyMatch[1], 'base64');
      size = legacyVideo.byteLength;
    }
    if (!size || size > maxVideoBytes) {
      return NextResponse.json({ error: 'Video is unavailable.' }, { status: 404 });
    }

    const rangeHeader = request.headers.get('range');
    let start = 0;
    let end = size - 1;
    let status = 200;

    if (rangeHeader) {
      const range = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
      if (!range || (range[1] === '' && range[2] === '')) return rangeNotSatisfiable(size);

      if (range[1] === '') {
        const suffixLength = Number(range[2]);
        if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) return rangeNotSatisfiable(size);
        start = Math.max(size - Math.min(suffixLength, maxResponseBytes), 0);
      } else {
        start = Number(range[1]);
        if (range[2] !== '') end = Math.min(Number(range[2]), size - 1);
      }

      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= size || end < start) {
        return rangeNotSatisfiable(size);
      }
      status = 206;
    }

    end = Math.min(end, start + maxResponseBytes - 1);
    const responseLength = end - start + 1;
    const chunk = legacyVideo
      ? legacyVideo.subarray(start, end + 1)
      : (await db.select({
          data: sql<Buffer>`substring(${posts.videoData} from ${start + 1} for ${responseLength})`,
        }).from(posts).where(eq(posts.id, id)).limit(1))[0]?.data;
    if (!chunk || chunk.byteLength !== responseLength) {
      return NextResponse.json({ error: 'Could not load this video.' }, { status: 500 });
    }

    if (responseLength < size) status = 206;
    const headers = new Headers({
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
      'Content-Length': String(chunk.byteLength),
      'Content-Type': 'video/mp4',
      'X-Content-Type-Options': 'nosniff',
    });
    if (status === 206) headers.set('Content-Range', `bytes ${start}-${end}/${size}`);

    return new Response(chunk, { status, headers });
  } catch (error) {
    console.error('Video retrieval failed:', error);
    return NextResponse.json({ error: 'Could not load this video.' }, { status: 500 });
  }
}
