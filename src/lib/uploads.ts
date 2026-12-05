// COLDVICE — uploaded product images.
//
// Production (Netlify) runs serverless functions on a read-only filesystem,
// so an upload cannot be saved to public/uploads on disk — that is the
// EROFS error the admin hit. Uploads are therefore stored in the Postgres
// database whenever POSTGRES_URL is set. The image bytes are stored as
// base64 text: the Neon HTTP driver behind @vercel/postgres cannot carry
// binary bytea parameters, but plain string parameters work fine.
// Local dev without a database keeps using public/uploads on disk.
// Reads check the database first, then disk, so the product images already
// shipped in the repo keep working unchanged.
import { sql } from '@vercel/postgres';
import { promises as fs } from 'fs';
import path from 'path';

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');

let tableEnsured: Promise<void> | null = null;

function hasDb(): boolean {
  return Boolean(process.env.POSTGRES_URL);
}

async function ensureUploadsTable(): Promise<void> {
  if (!tableEnsured) {
    tableEnsured = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS uploads (
        name TEXT PRIMARY KEY,
        mime TEXT NOT NULL,
        data TEXT NOT NULL,
        size INTEGER NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
    })();
  }
  return tableEnsured;
}

export async function saveUpload(name: string, mime: string, data: Buffer): Promise<void> {
  if (hasDb()) {
    await ensureUploadsTable();
    const base64 = data.toString('base64');
    await sql`INSERT INTO uploads (name, mime, data, size)
      VALUES (${name}, ${mime}, ${base64}, ${data.length})
      ON CONFLICT (name) DO UPDATE SET mime = EXCLUDED.mime, data = EXCLUDED.data, size = EXCLUDED.size`;
    return;
  }
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, name), data);
}

export async function getUpload(name: string): Promise<{ mime: string; data: Buffer } | null> {
  if (hasDb()) {
    await ensureUploadsTable();
    const { rows } = await sql`SELECT mime, data FROM uploads WHERE name = ${name}`;
    if (rows.length > 0) {
      const row = rows[0] as { mime: string; data: string };
      return { mime: row.mime, data: Buffer.from(row.data, 'base64') };
    }
    // Not in the database — fall through to disk, where the product images
    // shipped in the repo live.
  }
  try {
    const data = await fs.readFile(path.join(UPLOADS_DIR, name));
    const ext = path.extname(name).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    return { mime, data };
  } catch {
    return null;
  }
}
