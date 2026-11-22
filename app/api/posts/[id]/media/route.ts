import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/index';
import { posts } from '@/lib/db/schema';
import { retrieveStoredVideo } from '@/lib/media-storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const maxVideoBytes = 12 * 1024 * 1024;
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
    const [post] = await db.select({ storageUrl: posts.storageUrl })
      .from(posts)
      .where(eq(posts.id, id))
      .limit(1);
    if (!post) return NextResponse.json({ error: 'Video not found.' }, { status: 404 });

    const storedVideo = /^videos\/[0-9a-f-]{36}\.mp4$/i.test(post.storageUrl);
    if (storedVideo) {
      const result = await retrieveStoredVideo(post.storageUrl, request.headers.get('range') ?? undefined);
      if (!result.Body) return NextResponse.json({ error: 'Video not found.' }, { status: 404 });

      const status = result.ContentRange ? 206 : 200;
      const headers = new Headers({
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
        'Content-Type': result.ContentType || 'video/mp4',
        'X-Content-Type-Options': 'nosniff',
      });
      if (result.ContentLength !== undefined) headers.set('Content-Length', String(result.ContentLength));
      if (result.ContentRange) headers.set('Content-Range', result.ContentRange);
      if (result.ETag) headers.set('ETag', result.ETag);

      return new Response(result.Body.transformToWebStream(), { status, headers });
    }

    const match = post.storageUrl.match(/^data:video\/mp4;base64,([A-Za-z0-9+/]+=*)$/);
    if (!match) return NextResponse.json({ error: 'Video not found.' }, { status: 404 });

    const video = Buffer.from(match[1], 'base64');
    if (!video.byteLength || video.byteLength > maxVideoBytes) {
      return NextResponse.json({ error: 'Video is unavailable.' }, { status: 404 });
    }

    const size = video.byteLength;
    const rangeHeader = request.headers.get('range');
    let start = 0;
    let end = size - 1;
    let status = 200;

    if (rangeHeader) {
      const range = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
      if (!range) return rangeNotSatisfiable(size);

      if (range[1] === '') {
        const suffixLength = Number(range[2]);
        if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) return rangeNotSatisfiable(size);
        start = Math.max(size - suffixLength, 0);
      } else {
        start = Number(range[1]);
        if (range[2] !== '') end = Math.min(Number(range[2]), size - 1);
      }

      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= size || end < start) {
        return rangeNotSatisfiable(size);
      }
      status = 206;
    }

    const chunk = video.subarray(start, end + 1);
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
    console.error('Generated video retrieval failed:', error);
    return NextResponse.json({ error: 'Could not load this video.' }, { status: 500 });
  }
}
