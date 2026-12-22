import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/db';
import { assets } from '@/db/schema';
import { requireAuth } from '@/lib/auth';
import { handleApiError, newId } from '@/lib/api-helpers';

const ALLOWED_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'audio/mpeg',
  'audio/wav',
  'text/csv',
];

const schema = z.object({
  filename: z.string().min(1).max(255),
  content_type: z.string().refine((v) => ALLOWED_TYPES.includes(v), 'Loại tệp không nằm trong danh sách cho phép.'),
  size: z.number().int().min(1).max(100 * 1024 * 1024, 'Kích thước tối đa 100MB'),
  purpose: z.string().max(64).optional().default('private_document'),
});

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    const body = schema.parse(await req.json());

    const assetId = newId();
    // Never use raw customer filename as filesystem/storage path
    const ext = body.filename.includes('.') ? body.filename.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8) : 'bin';
    const storageKey = `private/${new Date().getUTCFullYear()}/${assetId}.${ext}`;

    await db.insert(assets).values({
      id: assetId,
      ownerUserId: user.id,
      filename: body.filename,
      storageKey,
      contentType: body.content_type,
      sizeBytes: body.size,
      visibility: 'private',
      scanStatus: 'pending',
      purpose: body.purpose,
    });

    return NextResponse.json(
      {
        asset_id: assetId,
        upload_url: `/api/v1/admin/assets/upload-intent?asset_id=${assetId}`,
        visibility: 'private',
        scan_status: 'pending',
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
