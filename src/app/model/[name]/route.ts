import { MODEL_ASSETS } from '@/lib/model-assets';

// Milan locked-model imagery (hero NOW WEARING, Wing 6-slide, model-front
// per outfit), served like /fullframe and /underground.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const data = MODEL_ASSETS[name.replace(/\.webp$/, '')];
  if (!data) return new Response('Not found', { status: 404 });
  return new Response(Buffer.from(data, 'base64'), {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
