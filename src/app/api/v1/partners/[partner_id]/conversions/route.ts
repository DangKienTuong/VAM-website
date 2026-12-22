import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { conversionAdjustments, partnerConversions, partners } from '@/db/schema';
import { handleApiError, jsonError, newId } from '@/lib/api-helpers';

const convSchema = z.object({
  external_transaction_id: z.string().min(1).max(150),
  click_id: z.string().uuid().optional().nullable(),
  amount_minor: z.number().int().min(0),
  currency: z.string().length(3).default('VND'),
  status: z.enum(['pending', 'verified', 'approved', 'rejected', 'reversed']),
  event_id: z.string().max(120).optional(),
});

export async function POST(req: Request, { params }: { params: Promise<{ partner_id: string }> }) {
  try {
    const { partner_id } = await params;
    const rawBody = await req.text();
    const sigHeader = req.headers.get('x-vam-signature') || '';
    const tsHeader = req.headers.get('x-vam-timestamp') || '';

    const partnerRows = await db
      .select()
      .from(partners)
      .where(and(eq(partners.id, partner_id), eq(partners.status, 'active')))
      .limit(1);
    const partner = partnerRows[0];
    if (!partner) return jsonError(404, 'PARTNER_NOT_FOUND', 'Không tìm thấy đối tác.');

    // Verify HMAC-SHA256 of raw body + timestamp
    if (!sigHeader || !tsHeader) {
      return jsonError(401, 'MISSING_SIGNATURE', 'Thiếu chữ ký HMAC hoặc timestamp.');
    }
    const tsNum = Number(tsHeader);
    if (!Number.isFinite(tsNum) || Math.abs(Date.now() - tsNum) > 5 * 60 * 1000) {
      return jsonError(401, 'EXPIRED_SIGNATURE', 'Chữ ký webhook đã hết hạn.');
    }
    const expected = crypto
      .createHmac('sha256', partner.webhookSecret)
      .update(`${tsHeader}.${rawBody}`)
      .digest('hex');

    if (
      sigHeader.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(sigHeader), Buffer.from(expected))
    ) {
      return jsonError(401, 'INVALID_SIGNATURE', 'Chữ ký HMAC không hợp lệ.');
    }

    const body = convSchema.parse(JSON.parse(rawBody));

    const result = await db.transaction(async (tx) => {
      const existing = await tx
        .select()
        .from(partnerConversions)
        .where(
          and(
            eq(partnerConversions.partnerId, partner.id),
            eq(partnerConversions.externalTransactionId, body.external_transaction_id)
          )
        )
        .for('update');

      if (existing[0]) {
        const prev = existing[0];
        if (prev.status === body.status && prev.amountMinor === body.amount_minor) {
          return { conversion_id: prev.id, duplicate: true };
        }
        // State changed (e.g. pending -> verified -> reversed): append ledger adjustment
        await tx
          .update(partnerConversions)
          .set({ status: body.status, amountMinor: body.amount_minor })
          .where(eq(partnerConversions.id, prev.id));

        await tx.insert(conversionAdjustments).values({
          id: newId(),
          conversionId: prev.id,
          eventId: body.event_id || null,
          previousStatus: prev.status,
          newStatus: body.status,
          amountMinor: body.amount_minor,
          note: `Webhook state transition: ${prev.status} -> ${body.status}`,
        });
        return { conversion_id: prev.id, duplicate: false };
      }

      const convId = newId();
      await tx.insert(partnerConversions).values({
        id: convId,
        partnerId: partner.id,
        externalTransactionId: body.external_transaction_id,
        clickId: body.click_id || null,
        amountMinor: body.amount_minor,
        currency: body.currency.toUpperCase(),
        status: body.status,
        source: 'webhook',
      });

      await tx.insert(conversionAdjustments).values({
        id: newId(),
        conversionId: convId,
        eventId: body.event_id || null,
        previousStatus: null,
        newStatus: body.status,
        amountMinor: body.amount_minor,
        note: 'Initial conversion recorded via signed webhook.',
      });

      return { conversion_id: convId, duplicate: false };
    });

    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
