import { executeQuery } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const offset = parseInt(searchParams.get('offset') || '0');
    const limit = parseInt(searchParams.get('limit') || '20');

    const posts = await executeQuery(
      'SELECT id, storage_url, content_type, uploaded_at FROM posts ORDER BY uploaded_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );

    const countResult = await executeQuery('SELECT COUNT(*) as count FROM posts');
    const totalCount = countResult[0].count;

    return NextResponse.json({
      posts,
      total: totalCount,
      hasMore: offset + limit < totalCount,
    });
  } catch (error) {
    console.error('Fetch posts error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch posts' },
      { status: 500 }
    );
  }
}
