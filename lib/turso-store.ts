import { createClient, type Client, type Transaction } from '@libsql/client';
import { randomUUID } from 'node:crypto';

export type TursoPost = {
  id: string;
  displayName: string;
  caption: string;
  storageUrl: string;
  contentType: string;
  createdAt: string;
};

export type TursoUploadSession = {
  id: string;
  uploadToken: string;
  displayName: string;
  caption: string;
  totalSize: number;
  chunkSize: number;
  chunkCount: number;
  expiresAt: Date;
  completedPostId: string | null;
};

export type TursoMediaInfo = {
  storageUrl: string;
  size: number;
  videoData: Buffer | null;
  session?: TursoUploadSession;
};

export class TursoUploadError extends Error {
  constructor(message: string, readonly statusCode: number) {
    super(message);
  }
}

let clientPromise: Promise<Client> | null = null;

async function initializeClient() {
  const url = process.env.TURSO_DATABASE_URL?.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
  if (!url || !authToken || !/^libsql:\/\//i.test(url) && !/^https:\/\//i.test(url)) {
    throw new Error('Turso storage is not configured. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.');
  }

  const client = createClient({ url, authToken });
  try {
    await client.batch([
      `CREATE TABLE IF NOT EXISTS v0_posts (
        id TEXT PRIMARY KEY,
        display_name TEXT NOT NULL,
        caption TEXT NOT NULL DEFAULT '',
        storage_url TEXT NOT NULL,
        video_data BLOB,
        content_type TEXT NOT NULL,
        created_at TEXT NOT NULL
      )`,
      'CREATE INDEX IF NOT EXISTS v0_posts_created_at_idx ON v0_posts(created_at DESC, id DESC)',
      `CREATE TABLE IF NOT EXISTS v0_upload_sessions (
        id TEXT PRIMARY KEY,
        upload_token TEXT NOT NULL,
        display_name TEXT NOT NULL,
        caption TEXT NOT NULL DEFAULT '',
        total_size INTEGER NOT NULL,
        chunk_size INTEGER NOT NULL,
        chunk_count INTEGER NOT NULL,
        expires_at TEXT NOT NULL,
        completed_post_id TEXT
      )`,
      'CREATE INDEX IF NOT EXISTS v0_upload_sessions_expires_at_idx ON v0_upload_sessions(expires_at)',
      'CREATE INDEX IF NOT EXISTS v0_upload_sessions_completed_post_id_idx ON v0_upload_sessions(completed_post_id)',
      `CREATE TABLE IF NOT EXISTS v0_upload_chunks (
        upload_id TEXT NOT NULL,
        chunk_index INTEGER NOT NULL,
        chunk_data BLOB NOT NULL,
        PRIMARY KEY (upload_id, chunk_index)
      )`,
      `CREATE TABLE IF NOT EXISTS v0_owner_pin_attempts (
        ip_hash TEXT PRIMARY KEY,
        attempts INTEGER NOT NULL DEFAULT 0,
        window_started_at TEXT NOT NULL,
        blocked_until TEXT
      )`,
    ], 'write');
    return client;
  } catch (error) {
    client.close();
    throw error;
  }
}

export function getTursoClient() {
  if (!clientPromise) {
    clientPromise = initializeClient().catch((error) => {
      clientPromise = null;
      throw error;
    });
  }
  return clientPromise;
}

function asString(value: unknown) {
  return typeof value === 'string' ? value : String(value ?? '');
}

function asNumber(value: unknown) {
  return typeof value === 'number' ? value : Number(value ?? 0);
}

function asBuffer(value: unknown) {
  if (value instanceof Uint8Array) return Buffer.from(value);
  if (value instanceof ArrayBuffer) return Buffer.from(value);
  return Buffer.alloc(0);
}

function mapPost(row: Record<string, unknown>): TursoPost {
  return {
    id: asString(row.id),
    displayName: asString(row.display_name),
    caption: asString(row.caption),
    storageUrl: asString(row.storage_url),
    contentType: asString(row.content_type),
    createdAt: asString(row.created_at),
  };
}

function mapSession(row: Record<string, unknown>): TursoUploadSession {
  return {
    id: asString(row.id),
    uploadToken: asString(row.upload_token),
    displayName: asString(row.display_name),
    caption: asString(row.caption),
    totalSize: asNumber(row.total_size),
    chunkSize: asNumber(row.chunk_size),
    chunkCount: asNumber(row.chunk_count),
    expiresAt: new Date(asString(row.expires_at)),
    completedPostId: row.completed_post_id === null ? null : asString(row.completed_post_id),
  };
}

async function removeExpiredSessions(tx: Transaction, limit = 20) {
  const expired = await tx.execute({
    sql: 'SELECT id FROM v0_upload_sessions WHERE expires_at <= ? AND completed_post_id IS NULL LIMIT ?',
    args: [new Date().toISOString(), limit],
  });
  for (const row of expired.rows) {
    const id = asString((row as Record<string, unknown>).id);
    await tx.execute({ sql: 'DELETE FROM v0_upload_chunks WHERE upload_id = ?', args: [id] });
    await tx.execute({ sql: 'DELETE FROM v0_upload_sessions WHERE id = ?', args: [id] });
  }
}

export async function listTursoPosts(limit: number, offset: number) {
  const client = await getTursoClient();
  const result = await client.execute({
    sql: `SELECT id, display_name, caption, storage_url, content_type, created_at
      FROM v0_posts ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
    args: [limit, offset],
  });
  return result.rows.map((row) => mapPost(row as Record<string, unknown>));
}

export async function getTursoPost(id: string) {
  const client = await getTursoClient();
  const result = await client.execute({
    sql: `SELECT id, display_name, caption, storage_url, content_type, created_at, video_data
      FROM v0_posts WHERE id = ? LIMIT 1`,
    args: [id],
  });
  const row = result.rows[0] as Record<string, unknown> | undefined;
  if (!row) return null;
  return { ...mapPost(row), videoData: row.video_data === null ? null : asBuffer(row.video_data) };
}

export async function createTursoPost(input: {
  id?: string;
  displayName: string;
  caption: string;
  videoData: Buffer | Uint8Array | null;
}) {
  const client = await getTursoClient();
  const id = input.id ?? randomUUID();
  const createdAt = new Date().toISOString();
  const storageUrl = `/api/posts/${id}/media`;
  await client.execute({
    sql: `INSERT INTO v0_posts (id, display_name, caption, storage_url, video_data, content_type, created_at)
      VALUES (?, ?, ?, ?, ?, 'video', ?)`,
    args: [id, input.displayName || 'Bandwagon member', input.caption, storageUrl, input.videoData, createdAt],
  });
  return {
    id,
    displayName: input.displayName || 'Bandwagon member',
    caption: input.caption,
    storageUrl,
    contentType: 'video',
    createdAt,
  } satisfies TursoPost;
}

export async function createTursoUploadSession(input: {
  id: string;
  uploadToken: string;
  displayName: string;
  caption: string;
  totalSize: number;
  chunkSize: number;
  chunkCount: number;
  expiresAt: Date;
}) {
  const client = await getTursoClient();
  const tx = await client.transaction('write');
  try {
    await removeExpiredSessions(tx);
    await tx.execute({
      sql: `INSERT INTO v0_upload_sessions
        (id, upload_token, display_name, caption, total_size, chunk_size, chunk_count, expires_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [input.id, input.uploadToken, input.displayName, input.caption, input.totalSize, input.chunkSize, input.chunkCount, input.expiresAt.toISOString()],
    });
    await tx.commit();
  } catch (error) {
    await tx.rollback();
    throw error;
  }
}

export async function getTursoUploadSession(id: string, uploadToken?: string) {
  const client = await getTursoClient();
  const result = await client.execute({
    sql: `SELECT id, upload_token, display_name, caption, total_size, chunk_size, chunk_count, expires_at, completed_post_id
      FROM v0_upload_sessions WHERE id = ? ${uploadToken ? 'AND upload_token = ?' : ''} LIMIT 1`,
    args: uploadToken ? [id, uploadToken] : [id],
  });
  const row = result.rows[0] as Record<string, unknown> | undefined;
  return row ? mapSession(row) : null;
}

export async function saveTursoUploadChunk(uploadId: string, chunkIndex: number, chunkData: Buffer) {
  const client = await getTursoClient();
  await client.execute({
    sql: `INSERT INTO v0_upload_chunks (upload_id, chunk_index, chunk_data) VALUES (?, ?, ?)
      ON CONFLICT(upload_id, chunk_index) DO UPDATE SET chunk_data = excluded.chunk_data`,
    args: [uploadId, chunkIndex, chunkData],
  });
}

export async function completeTursoUpload(id: string, uploadToken: string) {
  const client = await getTursoClient();
  const tx = await client.transaction('write');
  try {
    const sessionResult = await tx.execute({
      sql: `SELECT id, upload_token, display_name, caption, total_size, chunk_size, chunk_count, expires_at, completed_post_id
        FROM v0_upload_sessions WHERE id = ? AND upload_token = ? LIMIT 1`,
      args: [id, uploadToken],
    });
    const sessionRow = sessionResult.rows[0] as Record<string, unknown> | undefined;
    const session = sessionRow ? mapSession(sessionRow) : null;
    if (!session || session.expiresAt <= new Date()) {
      throw new TursoUploadError('This upload session has expired. Start the upload again.', 404);
    }

    if (session.completedPostId) {
      const existingResult = await tx.execute({
        sql: 'SELECT id, display_name, caption, storage_url, content_type, created_at FROM v0_posts WHERE id = ? LIMIT 1',
        args: [session.completedPostId],
      });
      const existingRow = existingResult.rows[0] as Record<string, unknown> | undefined;
      if (!existingRow) throw new TursoUploadError('The published video could not be found.', 404);
      await tx.commit();
      return { post: mapPost(existingRow), alreadyPublished: true };
    }

    const summaryResult = await tx.execute({
      sql: `SELECT COUNT(*) AS chunk_count, MIN(chunk_index) AS first_index, MAX(chunk_index) AS last_index,
        COALESCE(SUM(length(chunk_data)), 0) AS total_bytes
        FROM v0_upload_chunks WHERE upload_id = ?`,
      args: [id],
    });
    const summary = summaryResult.rows[0] as Record<string, unknown>;
    if (
      asNumber(summary.chunk_count) !== session.chunkCount
      || asNumber(summary.first_index) !== 0
      || asNumber(summary.last_index) !== session.chunkCount - 1
      || asNumber(summary.total_bytes) !== session.totalSize
    ) {
      throw new TursoUploadError('Some video parts are missing. Retry the upload.', 409);
    }

    const firstChunkResult = await tx.execute({
      sql: 'SELECT chunk_data FROM v0_upload_chunks WHERE upload_id = ? AND chunk_index = 0 LIMIT 1',
      args: [id],
    });
    const firstChunk = firstChunkResult.rows[0] as Record<string, unknown> | undefined;
    if (!firstChunk || asBuffer(firstChunk.chunk_data).toString('ascii', 4, 8) !== 'ftyp') {
      throw new TursoUploadError('The selected file is not a valid MP4 video.', 415);
    }

    const postId = randomUUID();
    const createdAt = new Date().toISOString();
    const storageUrl = `/api/posts/${postId}/media`;
    await tx.execute({
      sql: `INSERT INTO v0_posts (id, display_name, caption, storage_url, video_data, content_type, created_at)
        VALUES (?, ?, ?, ?, NULL, 'video', ?)`,
      args: [postId, session.displayName || 'Bandwagon member', session.caption, storageUrl, createdAt],
    });
    await tx.execute({ sql: 'UPDATE v0_upload_sessions SET completed_post_id = ? WHERE id = ?', args: [postId, id] });
    await tx.commit();

    return {
      post: {
        id: postId,
        displayName: session.displayName || 'Bandwagon member',
        caption: session.caption,
        storageUrl,
        contentType: 'video',
        createdAt,
      } satisfies TursoPost,
      alreadyPublished: false,
    };
  } catch (error) {
    await tx.rollback().catch(() => undefined);
    throw error;
  }
}

export async function deleteTursoPost(id: string) {
  const client = await getTursoClient();
  const tx = await client.transaction('write');
  try {
    const postResult = await tx.execute({ sql: 'SELECT id FROM v0_posts WHERE id = ? LIMIT 1', args: [id] });
    if (!postResult.rows.length) {
      await tx.commit();
      return false;
    }
    const sessionsResult = await tx.execute({ sql: 'SELECT id FROM v0_upload_sessions WHERE completed_post_id = ?', args: [id] });
    for (const row of sessionsResult.rows) {
      const uploadId = asString((row as Record<string, unknown>).id);
      await tx.execute({ sql: 'DELETE FROM v0_upload_chunks WHERE upload_id = ?', args: [uploadId] });
      await tx.execute({ sql: 'DELETE FROM v0_upload_sessions WHERE id = ?', args: [uploadId] });
    }
    await tx.execute({ sql: 'DELETE FROM v0_posts WHERE id = ?', args: [id] });
    await tx.commit();
    return true;
  } catch (error) {
    await tx.rollback().catch(() => undefined);
    throw error;
  }
}

export async function getTursoMediaInfo(id: string): Promise<TursoMediaInfo | null> {
  const post = await getTursoPost(id);
  if (!post) return null;
  if (post.videoData?.byteLength) {
    return { storageUrl: post.storageUrl, size: post.videoData.byteLength, videoData: post.videoData };
  }
  const session = await getTursoUploadSessionByPostId(id);
  return session ? { storageUrl: post.storageUrl, size: session.totalSize, videoData: null, session } : null;
}

async function getTursoUploadSessionByPostId(postId: string) {
  const client = await getTursoClient();
  const result = await client.execute({
    sql: `SELECT id, upload_token, display_name, caption, total_size, chunk_size, chunk_count, expires_at, completed_post_id
      FROM v0_upload_sessions WHERE completed_post_id = ? LIMIT 1`,
    args: [postId],
  });
  const row = result.rows[0] as Record<string, unknown> | undefined;
  return row ? mapSession(row) : null;
}

export async function readTursoVideoRange(id: string, start: number, end: number, videoData?: Buffer | null, session?: TursoUploadSession) {
  if (videoData) return videoData.subarray(start, end + 1);
  const uploadSession = session ?? await getTursoUploadSessionByPostId(id);
  if (!uploadSession) return null;

  const firstChunkIndex = Math.floor(start / uploadSession.chunkSize);
  const lastChunkIndex = Math.floor(end / uploadSession.chunkSize);
  const client = await getTursoClient();
  const result = await client.execute({
    sql: `SELECT chunk_index, chunk_data FROM v0_upload_chunks
      WHERE upload_id = ? AND chunk_index BETWEEN ? AND ? ORDER BY chunk_index`,
    args: [uploadSession.id, firstChunkIndex, lastChunkIndex],
  });
  const parts = result.rows.map((row) => {
    const record = row as Record<string, unknown>;
    const chunkIndex = asNumber(record.chunk_index);
    const data = asBuffer(record.chunk_data);
    const chunkStart = chunkIndex * uploadSession.chunkSize;
    const localStart = Math.max(0, start - chunkStart);
    const localEnd = Math.min(data.byteLength, end - chunkStart + 1);
    return data.subarray(localStart, localEnd);
  }).filter((part) => part.byteLength > 0);
  return Buffer.concat(parts);
}

export async function isTursoAddressBlocked(ipHash: string, now: Date) {
  const client = await getTursoClient();
  const result = await client.execute({
    sql: 'SELECT blocked_until FROM v0_owner_pin_attempts WHERE ip_hash = ? AND blocked_until > ? LIMIT 1',
    args: [ipHash, now.toISOString()],
  });
  return result.rows.length > 0;
}

export async function recordTursoFailedAttempt(ipHash: string, now: Date, windowMs: number, maximumAttempts: number) {
  const client = await getTursoClient();
  const nowIso = now.toISOString();
  const resetBefore = new Date(now.getTime() - windowMs).toISOString();
  const blockedUntil = new Date(now.getTime() + windowMs).toISOString();
  await client.execute({
    sql: `INSERT INTO v0_owner_pin_attempts (ip_hash, attempts, window_started_at, blocked_until)
      VALUES (?, 1, ?, NULL)
      ON CONFLICT(ip_hash) DO UPDATE SET
        attempts = CASE WHEN window_started_at < ? THEN 1 ELSE attempts + 1 END,
        window_started_at = CASE WHEN window_started_at < ? THEN excluded.window_started_at ELSE window_started_at END,
        blocked_until = CASE WHEN window_started_at < ? THEN NULL
          WHEN attempts + 1 >= ? THEN ? ELSE blocked_until END`,
    args: [ipHash, nowIso, resetBefore, resetBefore, resetBefore, maximumAttempts, blockedUntil],
  });
  return isTursoAddressBlocked(ipHash, now);
}

export async function clearTursoFailedAttempts(ipHash: string) {
  const client = await getTursoClient();
  await client.execute({ sql: 'DELETE FROM v0_owner_pin_attempts WHERE ip_hash = ?', args: [ipHash] });
}
