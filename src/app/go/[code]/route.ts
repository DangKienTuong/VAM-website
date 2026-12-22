import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { partnerClicks, partnerLinks } from '@/db/schema';
import { CLICK_COOKIE } from '@/lib/auth';
import { newId, sha256 } from '@/lib/api-helpers';

export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const rows = await db
    .select()
    .from(partnerLinks)
    .where(and(eq(partnerLinks.code, code), eq(partnerLinks.status, 'approved')))
    .limit(1);

  const link = rows[0];
  if (!link) {
    return NextResponse.json({ code: 'LINK_NOT_FOUND', message: 'Liên kết đối tác không tồn tại hoặc chưa được duyệt.' }, { status: 404 });
  }

  // Opaque click_id; zero PII
  const clickId = newId();
  const ref = req.headers.get('referer');
  await db.insert(partnerClicks).values({
    clickId,
    linkId: link.id,
    partnerId: link.partnerId,
    referrerHash: ref ? sha256(ref) : null,
  });

  // Never allow open redirect from arbitrary query params
  const baseUrl = new URL(req.url).origin;
  const destination = new URL(link.targetUrl, baseUrl);
  destination.searchParams.set('ref', link.code);

  const incoming = new URL(req.url).searchParams;
  for (const allowedParam of link.allowedParamsJson || []) {
    const val = incoming.get(allowedParam);
    if (val) destination.searchParams.set(allowedParam, val);
  }

  const res = NextResponse.redirect(destination.toString(), { status: 302 });
  res.cookies.set(CLICK_COOKIE, clickId, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
