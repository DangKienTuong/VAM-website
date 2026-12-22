import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { expertProfiles, expertServices } from '@/db/schema';
import { handleApiError } from '@/lib/api-helpers';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get('q') || '').trim().toLowerCase();

    const profiles = await db
      .select()
      .from(expertProfiles)
      .where(and(eq(expertProfiles.isApproved, true), eq(expertProfiles.status, 'active')));

    const svcs = await db
      .select()
      .from(expertServices)
      .where(eq(expertServices.status, 'active'));

    let items = profiles.map((p) => ({
      ...p,
      services: svcs.filter((s) => s.expertId === p.id),
    }));

    if (q) {
      items = items.filter((p) =>
        `${p.displayName} ${p.headline} ${p.bio} ${(p.domainsJson || []).join(' ')}`
          .toLowerCase()
          .includes(q)
      );
    }

    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}
