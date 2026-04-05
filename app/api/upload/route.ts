import { put } from '@vercel/blob';
import { executeQuery } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm'];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only images and videos are allowed.' },
        { status: 400 }
      );
    }

    // Upload to Blob storage
    const buffer = await file.arrayBuffer();
    const blob = await put(`${Date.now()}-${file.name}`, buffer, {
      access: 'public',
      contentType: file.type,
    });

    // Save metadata to database
    const contentType = file.type.startsWith('image/') ? 'image' : 'video';
    const result = await executeQuery(
      'INSERT INTO posts (storage_url, content_type, uploaded_at) VALUES ($1, $2, NOW()) RETURNING id, storage_url, content_type, uploaded_at',
      [blob.url, contentType]
    );

    return NextResponse.json(
      {
        success: true,
        post: result[0],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Upload failed' },
      { status: 500 }
    );
  }
}
