import { boolean, customType, index, integer, pgTable, primaryKey, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
});

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
});

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
});

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
});

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType: () => 'bytea',
});

export const posts = pgTable('posts', {
  id: uuid('id').defaultRandom().primaryKey(),
  displayName: varchar('display_name', { length: 40 }).notNull(),
  caption: varchar('caption', { length: 2200 }).notNull().default(''),
  storageUrl: text('storage_url').notNull(),
  videoData: bytea('video_data'),
  contentType: varchar('content_type', { length: 5 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const postUploadSessions = pgTable('post_upload_sessions', {
  id: uuid('id').primaryKey(),
  uploadToken: uuid('upload_token').notNull(),
  displayName: varchar('display_name', { length: 40 }).notNull(),
  caption: varchar('caption', { length: 2200 }).notNull().default(''),
  totalSize: integer('total_size').notNull(),
  chunkSize: integer('chunk_size').notNull(),
  chunkCount: integer('chunk_count').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  completedPostId: uuid('completed_post_id'),
}, (table) => [index('post_upload_sessions_expires_at_idx').on(table.expiresAt)]);

export const postUploadChunks = pgTable('post_upload_chunks', {
  uploadId: uuid('upload_id').notNull(),
  chunkIndex: integer('chunk_index').notNull(),
  chunkData: bytea('chunk_data').notNull(),
}, (table) => [primaryKey({ columns: [table.uploadId, table.chunkIndex] })]);
