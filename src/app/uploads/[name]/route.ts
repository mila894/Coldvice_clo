// GET /uploads/[name] — serves admin-uploaded product images.
//
// Why a route handler instead of relying on public/ static serving:
// `next start` only serves files that existed in public/ when the server
// started, so an image uploaded at runtime 404s until the next restart.
// This handler reads from disk on every request, so an upload shows up
// immediately in the admin and on the storefront.
//
// Local dev only in practice: on Vercel the filesystem is ephemeral, so
// production image storage moves to Vercel Blob (free tier, not provisioned
// yet — see README). Until then this returns 404 for missing files.
import { promises as fs } from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  // Reject path traversal and anything that is not a plain image filename.
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*\.(jpg|jpeg|png|webp)$/i.test(name)) {
    return new Response('Not found', { status: 404 });
  }
  const filePath = path.join(process.cwd(), 'public', 'uploads', name);
  // Defence in depth: the resolved path must stay inside public/uploads.
  const dir = path.join(process.cwd(), 'public', 'uploads');
  if (!filePath.startsWith(dir + path.sep)) {
    return new Response('Not found', { status: 404 });
  }
  try {
    const data = await fs.readFile(filePath);
    const ext = path.extname(name).toLowerCase();
    return new Response(new Uint8Array(data), {
      headers: {
        'Content-Type': MIME[ext] ?? 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
