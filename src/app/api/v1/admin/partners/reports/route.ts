import { NextResponse } from 'next/server';
import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { conversionAdjustments, partnerClicks, partnerConversions, partnerLinks, partners } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError } from '@/lib/api-helpers';

export async function GET() {
  try {
    await requireRole(['partner_admin', 'operations', 'admin']);
    const [partnerList, linkList, clickList, convList, adjList] = await Promise.all([
      db.select().from(partners),
      db.select().from(partnerLinks).orderBy(desc(partnerLinks.createdAt)),
      db.select().from(partnerClicks),
      db.select().from(partnerConversions).orderBy(desc(partnerConversions.createdAt)),
      db.select().from(conversionAdjustments).orderBy(desc(conversionAdjustments.createdAt)),
    ]);

    return NextResponse.json({
      partners: partnerList.map((p) => ({
        id: p.id,
        code: p.code,
        name: p.name,
        attributionWindowDays: p.attributionWindowDays,
        status: p.status,
      })),
      links: linkList,
      metrics: {
        total_clicks: clickList.length,
        total_conversions: convList.length,
        verified_conversions: convList.filter((c) => ['verified', 'approved'].includes(c.status)).length,
        reversed_conversions: convList.filter((c) => c.status === 'reversed').length,
      },
      conversions: convList,
      adjustments: adjList.slice(0, 50),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
