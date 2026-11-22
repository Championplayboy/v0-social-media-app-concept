import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

export const communityMediaBucket = 'community-media';

const storageEndpoint = 'https://br-rapid-field-am880c05.storage.c-5.us-east-1.aws.neon.tech';
let client: S3Client | undefined;

export function getMediaStorageClient() {
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

  if (!accessKeyId || !secretAccessKey) {
    throw new Error('Neon Object Storage credentials are not configured.');
  }

  client ??= new S3Client({
    region: 'us-east-1',
    endpoint: storageEndpoint,
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
  });

  return client;
}

export async function storeVideo(key: string, video: Buffer) {
  await getMediaStorageClient().send(new PutObjectCommand({
    Bucket: communityMediaBucket,
    Key: key,
    Body: video,
    ContentType: 'video/mp4',
    CacheControl: 'public, max-age=86400, immutable',
  }));
}

export async function removeStoredVideo(key: string) {
  await getMediaStorageClient().send(new DeleteObjectCommand({
    Bucket: communityMediaBucket,
    Key: key,
  }));
}

export async function retrieveStoredVideo(key: string, range?: string) {
  return getMediaStorageClient().send(new GetObjectCommand({
    Bucket: communityMediaBucket,
    Key: key,
    Range: range,
  }));
}
