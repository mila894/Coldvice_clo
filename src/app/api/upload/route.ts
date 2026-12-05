import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { saveUpload } from '@/lib/uploads';

export const dynamic = 'force-dynamic';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * POST /api/upload — admin-only image upload (product photography).
 * Multipart form with a `file` field.
 * Stored in the Postgres database when one is configured: production on
 * Netlify has a read-only filesystem, so saving to public/uploads on disk
 * fails with EROFS. Local dev without a database saves under /public/uploads.
 */
export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'Not signed in as admin.' }, { status: 401 });
  }
  try {
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: 'No file attached.' }, { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { ok: false, error: 'Only JPG, PNG or WebP images are allowed.' },
        { status: 400 },
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { ok: false, error: 'Image must be 5 MB or smaller.' },
        { status: 400 },
      );
    }
    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const name = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await saveUpload(name, file.type, buffer);
    return NextResponse.json({ ok: true, url: `/uploads/${name}` });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Upload failed.' },
      { status: 500 },
    );
  }
}
