import { NextResponse } from 'next/server';
import { z } from 'zod';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { conversionAdjustments, partnerConversions } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError, newId } from '@/lib/api-helpers';

const schema = z.object({
  partner_id: z.string().min(1),
  mode: z.enum(['preview', 'commit']),
  import_id: z.string().optional(),
  rows: z
    .array(
      z.object({
        external_transaction_id: z.string().min(1),
        click_id: z.string().optional().nullable(),
        amount_minor: z.number().int().min(0),
        currency: z.string().default('VND'),
        status: z.enum(['pending', 'verified', 'approved', 'rejected', 'reversed']).default('verified'),
      })
    )
    .default([]),
});

export async function POST(req: Request) {
  try {
    await requireRole(['partner_admin', 'operations', 'admin']);
    const body = schema.parse(await req.json());

    const errors: string[] = [];
    const validRows = body.rows.filter((r, i) => {
      if (!r.external_transaction_id) {
        errors.push(`Dòng ${i + 1}: thiếu external_transaction_id.`);
        return false;
      }
      return true;
    });

    if (body.mode === 'preview') {
      return NextResponse.json({
        rows_valid: validRows.length,
        errors,
        committed: false,
      });
    }

    let inserted = 0;
    await db.transaction(async (tx) => {
      for (const r of validRows) {
        const exists = await tx
          .select()
          .from(partnerConversions)
          .where(
            and(
              eq(partnerConversions.partnerId, body.partner_id),
              eq(partnerConversions.externalTransactionId, r.external_transaction_id)
            )
          )
          .limit(1);

        if (!exists[0]) {
          const convId = newId();
          await tx.insert(partnerConversions).values({
            id: convId,
            partnerId: body.partner_id,
            externalTransactionId: r.external_transaction_id,
            clickId: r.click_id || null,
            amountMinor: r.amount_minor,
            currency: r.currency,
            status: r.status,
            source: 'csv_import',
          });
          await tx.insert(conversionAdjustments).values({
            id: newId(),
            conversionId: convId,
            eventId: body.import_id || null,
            previousStatus: null,
            newStatus: r.status,
            amountMinor: r.amount_minor,
            note: 'Imported via partner CSV batch.',
          });
          inserted++;
        }
      }
    });

    return NextResponse.json({
      rows_valid: validRows.length,
      rows_inserted: inserted,
      errors,
      committed: true,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
