import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';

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

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json(
        { error: 'Storage not configured. Please add Blob storage integration.' },
        { status: 503 }
      );
    }

    // Upload to Blob storage
    const buffer = await file.arrayBuffer();
    const blob = await put(`${Date.now()}-${file.name}`, buffer, {
      access: 'public',
      contentType: file.type,
    });

    const contentType = file.type.startsWith('image/') ? 'image' : 'video';

    return NextResponse.json(
      {
        success: true,
        post: {
          id: blob.pathname,
          storage_url: blob.url,
          content_type: contentType,
          uploaded_at: new Date().toISOString(),
        },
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
