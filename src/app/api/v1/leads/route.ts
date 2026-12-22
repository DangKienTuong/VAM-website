import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { leads } from '@/db/schema';
import { CLICK_COOKIE, getAuthContext, setGuestCookie } from '@/lib/auth';
import { createLeadWithRouting } from '@/lib/lead-router';
import { handleApiError, newId, sha256 } from '@/lib/api-helpers';

const createLeadSchema = z.object({
  conversation_id: z.string().uuid().optional().nullable(),
  name: z.string().min(2, 'Vui lòng nhập họ và tên').max(150),
  email: z.string().email('Email không hợp lệ').optional().nullable().or(z.literal('')),
  phone: z.string().max(40).optional().nullable().or(z.literal('')),
  organization: z.string().max(200).optional().nullable(),
  audience: z.string().max(80).optional().default('Doanh nghiệp'),
  service_code: z.string().min(1).max(100),
  goal: z.string().min(5, 'Vui lòng mô tả ngắn gọn mục tiêu cần trao đổi').max(3000),
  timeline: z.string().max(100).optional().default('Đang tìm hiểu'),
  consent: z.object({
    accepted: z.boolean(),
    notice_version: z.string().min(1).default('v2.1-2026-12'),
  }),
  source: z
    .object({
      page: z.string().max(255).optional(),
      referral_code: z.string().max(100).optional().nullable(),
      utm_campaign: z.string().max(150).optional().nullable(),
    })
    .optional(),
  context: z
    .object({
      audience_id: z.string().max(100).optional(),
      service_ids: z.array(z.string()).optional(),
      program_ids: z.array(z.string()).optional(),
      brief_items: z
        .array(
          z.object({
            type: z.enum(['service', 'program']),
            id: z.string().optional(),
            slug: z.string().optional(),
            version: z.number().optional(),
          })
        )
        .optional(),
      source_page_id: z.string().max(32).optional(),
      source_path: z.string().max(255).optional(),
      activity_id: z.string().max(100).optional(),
    })
    .optional(),
});

export async function GET() {
  try {
    const ctx = await getAuthContext();
    if (!ctx.user && !ctx.guestSessionHash) {
      return NextResponse.json({ items: [] });
    }

    const items = ctx.user
      ? await db
          .select({
            id: leads.id,
            name: leads.name,
            organization: leads.organization,
            serviceCode: leads.serviceCode,
            audience: leads.audience,
            timeline: leads.timeline,
            status: leads.status,
            handoffState: leads.handoffState,
            briefItemsJson: leads.briefItemsJson,
            createdAt: leads.createdAt,
          })
          .from(leads)
          .where(eq(leads.ownerUserId, ctx.user.id))
          .orderBy(desc(leads.createdAt))
      : await db
          .select({
            id: leads.id,
            name: leads.name,
            organization: leads.organization,
            serviceCode: leads.serviceCode,
            audience: leads.audience,
            timeline: leads.timeline,
            status: leads.status,
            handoffState: leads.handoffState,
            briefItemsJson: leads.briefItemsJson,
            createdAt: leads.createdAt,
          })
          .from(leads)
          .where(eq(leads.ownerGuestSessionHash, ctx.guestSessionHash!))
          .orderBy(desc(leads.createdAt));

    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const parsed = createLeadSchema.parse(await req.json());
    const ctx = await getAuthContext();
    const store = await cookies();
    const clickId = store.get(CLICK_COOKIE)?.value || null;
    const idempotencyKey = req.headers.get('idempotency-key') || '';

    let rawGuestId = ctx.rawGuestId;
    let guestHash = ctx.guestSessionHash;
    let needsCookie = false;
    if (!ctx.user && !rawGuestId) {
      rawGuestId = newId();
      guestHash = sha256(rawGuestId);
      needsCookie = true;
    }

    const effectiveCtx = {
      ...ctx,
      rawGuestId,
      guestSessionHash: guestHash,
    };

    const result = await createLeadWithRouting(
      {
        ...parsed,
        email: parsed.email || null,
        phone: parsed.phone || null,
        click_id: clickId,
      },
      effectiveCtx,
      idempotencyKey
    );

    const res = NextResponse.json(result.body, { status: result.statusCode });
    if (needsCookie && rawGuestId) {
      setGuestCookie(res, rawGuestId);
    }
    return res;
  } catch (err) {
    return handleApiError(err);
  }
}
