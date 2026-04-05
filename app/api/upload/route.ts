import { NextRequest, NextResponse } from 'next/server';

// Dynamic imports to handle missing modules gracefully
async function getBlobModule() {
  try {
    return await import('@vercel/blob');
  } catch {
    return null;
  }
}

async function getDbModule() {
  try {
    return await import('@/lib/db');
  } catch {
    return null;
  }
}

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

    const blobModule = await getBlobModule();
    
    if (!blobModule || !process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json(
        { error: 'Storage not configured. Please add Blob storage integration.' },
        { status: 503 }
      );
    }

    // Upload to Blob storage
    const buffer = await file.arrayBuffer();
    const blob = await blobModule.put(`${Date.now()}-${file.name}`, buffer, {
      access: 'public',
      contentType: file.type,
    });

    // Try to save metadata to database (optional)
    const contentType = file.type.startsWith('image/') ? 'image' : 'video';
    
    const dbModule = await getDbModule();
    if (dbModule && process.env.DATABASE_URL) {
      try {
        const result = await dbModule.executeQuery(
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
      } catch (dbError) {
        console.error('Database save failed, but blob uploaded:', dbError);
      }
    }

    // Return success even if db save failed - blob is uploaded
    return NextResponse.json(
      {
        success: true,
        post: {
          id: Date.now().toString(),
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
