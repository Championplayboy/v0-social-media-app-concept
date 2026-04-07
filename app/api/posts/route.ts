import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // Return empty posts - frontend uses sample posts by default
  // Uploaded files go directly to Blob storage and are accessible via their URLs
  return NextResponse.json({
    posts: [],
    total: 0,
    hasMore: false,
  });
}
