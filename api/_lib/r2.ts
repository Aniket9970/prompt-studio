import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const ALLOWED_VIDEO_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/ogg',
]);

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MAX_VIDEO_BYTES = 52_428_800; // 50 MB
const MAX_IMAGE_BYTES = 10_485_760; // 10 MB

export function getR2Config() {
  const accountId = (process.env.R2_ACCOUNT_ID || '').trim();
  const accessKeyId = (process.env.R2_ACCESS_KEY_ID || '').trim();
  const secretAccessKey = (process.env.R2_SECRET_ACCESS_KEY || '').trim();
  const bucketName = (process.env.R2_BUCKET_NAME || 'prompt-videos').trim();
  const publicBaseUrl = (process.env.R2_PUBLIC_BASE_URL || '')
    .trim()
    .replace(/\/+$/, '');

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicBaseUrl,
    isConfigured: Boolean(accountId && accessKeyId && secretAccessKey && publicBaseUrl),
  };
}

function getS3Client(): S3Client | null {
  const cfg = getR2Config();
  if (!cfg.isConfigured) return null;
  return new S3Client({
    region: 'auto',
    endpoint: `https://${cfg.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
    },
  });
}

function sanitizeFilename(name: string): { stem: string; ext: string } {
  const base = name.split(/[\\/]/).pop() || 'upload';
  const lastDot = base.lastIndexOf('.');
  const rawStem = lastDot > 0 ? base.slice(0, lastDot) : base;
  const rawExt = lastDot > 0 ? base.slice(lastDot + 1) : '';
  const stem = rawStem.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'media';
  const ext = rawExt.replace(/[^a-zA-Z0-9]/g, '').toLowerCase().slice(0, 8);
  return { stem, ext };
}

export async function createPresignedR2Upload(input: {
  filename: string;
  contentType: string;
  folder: 'videos' | 'images';
  sizeBytes?: number;
}): Promise<{ uploadUrl: string; publicUrl: string; key: string; expiresIn: number }> {
  const cfg = getR2Config();
  const s3 = getS3Client();
  if (!s3 || !cfg.isConfigured) {
    throw new Error('Cloudflare R2 is not configured on the server.');
  }

  const contentType = input.contentType.trim().toLowerCase();
  if (input.folder === 'videos') {
    if (!ALLOWED_VIDEO_TYPES.has(contentType)) {
      throw new Error(`Unsupported video content type: ${contentType}`);
    }
    if (typeof input.sizeBytes === 'number' && input.sizeBytes > MAX_VIDEO_BYTES) {
      throw new Error('Video exceeds 50 MB limit.');
    }
  } else {
    if (!ALLOWED_IMAGE_TYPES.has(contentType)) {
      throw new Error(`Unsupported image content type: ${contentType}`);
    }
    if (typeof input.sizeBytes === 'number' && input.sizeBytes > MAX_IMAGE_BYTES) {
      throw new Error('Image exceeds 10 MB limit.');
    }
  }

  const { stem, ext } = sanitizeFilename(input.filename);
  const safeExt = ext || (input.folder === 'videos' ? 'mp4' : 'jpg');
  const prefix = input.folder === 'videos' ? 'prompts' : 'posters';
  const key = `${prefix}/${Date.now()}_${stem}.${safeExt}`;

  const cmd = new PutObjectCommand({
    Bucket: cfg.bucketName,
    Key: key,
    ContentType: contentType,
    CacheControl: 'public, max-age=31536000, immutable',
  });

  const expiresIn = 300; // 5 minutes
  const uploadUrl = await getSignedUrl(s3, cmd, { expiresIn });
  const publicUrl = `${cfg.publicBaseUrl}/${key}`;

  return { uploadUrl, publicUrl, key, expiresIn };
}

export function extractOwnedR2Key(urlOrKey: string): string | null {
  if (!urlOrKey || typeof urlOrKey !== 'string') return null;
  const cfg = getR2Config();
  let key = urlOrKey.trim();

  if (key.startsWith('http://') || key.startsWith('https://')) {
    try {
      const parsed = new URL(key);
      const isR2Domain =
        (cfg.publicBaseUrl && key.startsWith(`${cfg.publicBaseUrl}/`)) ||
        parsed.hostname.endsWith('.r2.dev');
      if (!isR2Domain) return null;
      key = parsed.pathname.replace(/^\/+/, '');
    } catch {
      return null;
    }
  }

  if (key.includes('..') || key.startsWith('/')) return null;
  if (!key.startsWith('prompts/') && !key.startsWith('posters/')) return null;
  return key;
}

export async function deleteR2Object(
  urlOrKey: string
): Promise<{ deleted: boolean; key: string | null }> {
  const key = extractOwnedR2Key(urlOrKey);
  if (!key) return { deleted: false, key: null };

  const cfg = getR2Config();
  const s3 = getS3Client();
  if (!s3 || !cfg.isConfigured) return { deleted: false, key };

  await s3.send(
    new DeleteObjectCommand({
      Bucket: cfg.bucketName,
      Key: key,
    })
  );
  return { deleted: true, key };
}
