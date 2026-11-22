import { randomUUID } from 'node:crypto';
import { and, asc, eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/index';
import { postUploadChunks, postUploadSessions, posts } from '@/lib/db/schema';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const idSchema = z.string().uuid();
const maxVideoBytes = 100 * 1024 * 1024;

class UploadRequestError extends Error {
  constructor(message: string, readonly statusCode: number) {
    super(message);
  }
}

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
    const result = await db.transaction(async (tx) => {
      const [session] = await tx.select().from(postUploadSessions).where(and(
        eq(postUploadSessions.id, id),
        eq(postUploadSessions.uploadToken, uploadToken!),
      )).for('update').limit(1);

      if (!session || session.expiresAt <= new Date()) {
        throw new UploadRequestError('This upload session has expired. Start the upload again.', 404);
      }

      if (session.completedPostId) {
        const [existingPost] = await tx.select({
          id: posts.id,
          displayName: posts.displayName,
          caption: posts.caption,
          contentType: posts.contentType,
          createdAt: posts.createdAt,
        }).from(posts).where(eq(posts.id, session.completedPostId)).limit(1);
        if (!existingPost) throw new UploadRequestError('The published video could not be found.', 404);
        return { post: { ...existingPost, storageUrl: `/api/posts/${existingPost.id}/media` }, alreadyPublished: true };
      }

      const chunks = await tx.select({
        chunkIndex: postUploadChunks.chunkIndex,
        chunkData: postUploadChunks.chunkData,
      }).from(postUploadChunks)
        .where(eq(postUploadChunks.uploadId, id))
        .orderBy(asc(postUploadChunks.chunkIndex));

      if (chunks.length !== session.chunkCount || chunks.some((chunk, index) => chunk.chunkIndex !== index)) {
        throw new UploadRequestError('Some video parts are missing. Retry the upload.', 409);
      }

      const videoData = Buffer.concat(chunks.map((chunk) => Buffer.from(chunk.chunkData)), session.totalSize);
      if (videoData.byteLength !== session.totalSize || videoData.byteLength > maxVideoBytes || videoData.toString('ascii', 4, 8) !== 'ftyp') {
        throw new UploadRequestError('The uploaded file is not a complete, valid MP4 video.', 415);
      }

      const postId = randomUUID();
      const [createdPost] = await tx.insert(posts).values({
        id: postId,
        displayName: session.displayName || 'Bandwagon member',
        caption: session.caption,
        storageUrl: `/api/posts/${postId}/media`,
        videoData,
        contentType: 'video',
      }).returning({
        id: posts.id,
        displayName: posts.displayName,
        caption: posts.caption,
        contentType: posts.contentType,
        createdAt: posts.createdAt,
      });

      await tx.delete(postUploadChunks).where(eq(postUploadChunks.uploadId, id));
      await tx.update(postUploadSessions)
        .set({ completedPostId: createdPost.id })
        .where(eq(postUploadSessions.id, id));

      return { post: { ...createdPost, storageUrl: `/api/posts/${createdPost.id}/media` }, alreadyPublished: false };
    });

    return NextResponse.json({ post: result.post }, {
      status: result.alreadyPublished ? 200 : 201,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    if (error instanceof UploadRequestError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error('Neon video finalization failed:', error instanceof Error ? error.message : 'Unknown database error');
    return NextResponse.json({ error: 'Could not publish the video. Retry the upload.' }, { status: 503 });
  }
}
