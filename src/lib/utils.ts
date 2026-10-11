import { ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const blobUrlCache = new Map<string, string>();

/**
 * Validates that a URL uses a safe web protocol (http, https, blob, or safe media data URIs).
 * Rejects malicious schemes like javascript:, vbscript:, or data:text/html.
 */
export function isSafeUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim().toLowerCase();
  if (
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('vbscript:') ||
    trimmed.startsWith('data:text/html')
  ) {
    return false;
  }
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:video/') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/')
  );
}

/**
 * Converts heavy base64 video data URLs into native browser Blob URLs.
 * Native Blob URLs stream through hardware video decoders without allocating
 * massive strings on the JavaScript main thread, preventing UI lag and black screens on PC.
 */
export function getSafeMediaUrl(src?: string | null): string | undefined {
  if (!src) return undefined;
  if (!isSafeUrl(src)) {
    console.warn('Rejected unsafe media URL scheme:', src.slice(0, 30));
    return undefined;
  }
  if (!src.startsWith('data:video/')) return src;
  if (blobUrlCache.has(src)) return blobUrlCache.get(src);

  try {
    const parts = src.split(',');
    const header = parts[0];
    const base64Data = parts[1];
    if (!base64Data) return src;

    const mimeMatch = header.match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'video/mp4';

    const binary = atob(base64Data);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mime });
    const blobUrl = URL.createObjectURL(blob);
    blobUrlCache.set(src, blobUrl);
    return blobUrl;
  } catch (err) {
    console.warn('Failed to convert base64 video to blob URL:', err);
    return src;
  }
}

/**
 * Converts a string into a URL-friendly slug
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Generates an SEO-optimized URL for a prompt item (e.g. /prompt/anchor-ai-landing--d1e2f3a4...)
 */
export function getPromptUrl(prompt: { id: string; title: string }): string {
  const slug = slugify(prompt.title);
  return slug ? `/prompt/${slug}--${prompt.id}` : `/prompt/${prompt.id}`;
}

/**
 * Extracts the real prompt ID from a slugified URL parameter
 */
export function extractPromptId(param?: string): string | undefined {
  if (!param) return undefined;
  if (param.includes('--')) {
    const parts = param.split('--');
    return parts[parts.length - 1];
  }
  return param;
}
