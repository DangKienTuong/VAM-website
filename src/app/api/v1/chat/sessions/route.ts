import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/db';
import { conversations } from '@/db/schema';
import { getAuthContext, setGuestCookie } from '@/lib/auth';
import { handleApiError, newId, sha256 } from '@/lib/api-helpers';

const schema = z.object({
  source_page: z.string().max(255).optional().default('/'),
  locale: z.string().max(12).optional().default('vi'),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json().catch(() => ({})));
    const ctx = await getAuthContext();

    let rawGuestId = ctx.rawGuestId;
    let guestHash = ctx.guestSessionHash;
    let needsCookie = false;

    if (!ctx.user && !rawGuestId) {
      rawGuestId = newId();
      guestHash = sha256(rawGuestId);
      needsCookie = true;
    }

    const sessionId = newId();
    await db.insert(conversations).values({
      id: sessionId,
      ownerUserId: ctx.user?.id || null,
      ownerGuestSessionHash: ctx.user ? null : guestHash,
      sourcePage: body.source_page,
      locale: body.locale,
      status: 'active',
    });

    const res = NextResponse.json({ session_id: sessionId }, { status: 201 });
    if (needsCookie && rawGuestId) {
      setGuestCookie(res, rawGuestId);
    }
    return res;
  } catch (err) {
    return handleApiError(err);
  }
}
