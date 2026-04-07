import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const offset = parseInt(searchParams.get('offset') || '0');
    const limit = parseInt(searchParams.get('limit') || '20');

    // If blob storage is not configured, return empty posts (frontend will use sample posts)
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json({
        posts: [],
        total: 0,
        hasMore: false,
      });
    }

    try {
      const { list } = await import('@vercel/blob');
      const blobs = await list();
      const posts = blobs.blobs
        .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
        .slice(offset, offset + limit)
        .map((blob) => ({
          id: blob.pathname,
          storage_url: blob.url,
          content_type: blob.contentType,
          uploaded_at: blob.uploadedAt,
        }));

      return NextResponse.json({
        posts,
        total: blobs.blobs.length,
        hasMore: offset + limit < blobs.blobs.length,
      });
    } catch (blobError) {
      console.error('Blob list error:', blobError);
      return NextResponse.json({
        posts: [],
        total: 0,
        hasMore: false,
      });
    }
  } catch (error) {
    console.error('Fetch posts error:', error);
    return NextResponse.json({
      posts: [],
      total: 0,
      hasMore: false,
    });
  }
}
