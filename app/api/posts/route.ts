import { NextRequest, NextResponse } from 'next/server';

// Dynamic import to avoid build errors when db is not configured
async function getDbModule() {
  try {
    return await import('@/lib/db');
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const offset = parseInt(searchParams.get('offset') || '0');
    const limit = parseInt(searchParams.get('limit') || '20');

    const dbModule = await getDbModule();
    
    // If database is not available, return empty posts (frontend will use sample posts)
    if (!dbModule || !process.env.DATABASE_URL) {
      return NextResponse.json({
        posts: [],
        total: 0,
        hasMore: false,
      });
    }

    const posts = await dbModule.executeQuery(
      'SELECT id, storage_url, content_type, uploaded_at FROM posts ORDER BY uploaded_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );

    const countResult = await dbModule.executeQuery('SELECT COUNT(*) as count FROM posts');
    const totalCount = countResult[0]?.count || 0;

    return NextResponse.json({
      posts: posts || [],
      total: totalCount,
      hasMore: offset + limit < totalCount,
    });
  } catch (error) {
    console.error('Fetch posts error:', error);
    // Return empty array instead of error so frontend can use sample posts
    return NextResponse.json({
      posts: [],
      total: 0,
      hasMore: false,
    });
  }
}
