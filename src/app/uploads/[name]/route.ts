// GET /uploads/[name] — serves admin-uploaded product images.
//
// Images uploaded through the admin are stored in the Postgres database
// (production on Netlify has a read-only filesystem, so disk writes fail);
// the product images shipped in the repo are read from public/uploads on
// disk. This handler checks the database first, then disk, so both keep
// working.
import { getUpload } from '@/lib/uploads';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  // Reject path traversal and anything that is not a plain image filename.
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*\.(jpg|jpeg|png|webp)$/i.test(name)) {
    return new Response('Not found', { status: 404 });
  }
  const upload = await getUpload(name);
  if (!upload) {
    return new Response('Not found', { status: 404 });
  }
  return new Response(new Uint8Array(upload.data), {
    headers: {
      'Content-Type': upload.mime,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
