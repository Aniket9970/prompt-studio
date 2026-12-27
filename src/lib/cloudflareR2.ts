// Browser-safe Cloudflare R2 media client.
// Never holds R2 credentials or @aws-sdk/client-s3 in the browser bundle;
// all uploads use short-lived presigned PUT URLs from /api/r2/presign and
// all deletions run server-side via /api/r2/object.

export type GetAuthToken = () => Promise<string | null>;

/**
 * Uploads a video or image directly to Cloudflare R2 using a server-signed
 * 5-minute presigned PUT URL (supports files up to 50 MB without hitting
 * Vercel's 4.5 MB serverless body limit).
 */
export async function uploadMediaToR2(
  file: File,
  folder: 'videos' | 'images',
  getToken?: GetAuthToken,
  onProgress?: (percent: number) => void
): Promise<{ url: string | null; error: string | null }> {
  try {
    const token = getToken ? await getToken() : null;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    if (onProgress) onProgress(10);

    const contentType =
      file.type || (folder === 'videos' ? 'video/mp4' : 'image/jpeg');

    const presignRes = await fetch('/api/r2/presign', {
      method: 'POST',
      credentials: 'same-origin',
      headers,
      body: JSON.stringify({
        filename: file.name,
        contentType,
        folder,
        sizeBytes: file.size,
      }),
    });

    const presignData = await presignRes.json().catch(() => ({}));
    if (!presignRes.ok || !presignData?.uploadUrl || !presignData?.publicUrl) {
      return {
        url: null,
        error:
          presignData?.error ||
          `Failed to obtain R2 upload URL (HTTP ${presignRes.status}).`,
      };
    }

    if (onProgress) onProgress(30);

    const putRes = await fetch(presignData.uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': contentType,
      },
      body: file,
    });

    if (!putRes.ok) {
      return {
        url: null,
        error: `Cloudflare R2 upload failed (HTTP ${putRes.status}). Verify CORS PUT policy on your R2 bucket.`,
      };
    }

    if (onProgress) onProgress(100);
    return { url: String(presignData.publicUrl), error: null };
  } catch (err: any) {
    console.error('Cloudflare R2 presigned upload error:', err);
    return {
      url: null,
      error: err?.message || 'Failed to upload media to Cloudflare R2.',
    };
  }
}

export async function uploadVideoToR2(
  file: File,
  onProgress?: (percent: number) => void,
  getToken?: GetAuthToken
): Promise<{ url: string | null; error: string | null }> {
  return uploadMediaToR2(file, 'videos', getToken, onProgress);
}

/**
 * Deletes an R2 media object server-side via /api/r2/object.
 */
export async function deleteVideoFromR2(
  videoUrlOrKey: string,
  getToken?: GetAuthToken
): Promise<{ success: boolean; error: string | null }> {
  try {
    if (!videoUrlOrKey) return { success: true, error: null };

    const token = getToken ? await getToken() : null;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch('/api/r2/object', {
      method: 'DELETE',
      credentials: 'same-origin',
      headers,
      body: JSON.stringify({ urlOrKey: videoUrlOrKey }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        success: false,
        error: data?.error || `Delete failed (HTTP ${res.status})`,
      };
    }
    return { success: true, error: null };
  } catch (err: any) {
    console.warn('Failed to delete object from Cloudflare R2:', err);
    return { success: false, error: err?.message || 'Delete from R2 failed' };
  }
}
