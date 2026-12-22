import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { activities, auditLogs, documents, posts, programs, services } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError, jsonError, newId } from '@/lib/api-helpers';

const ALLOWED_COLLECTIONS = ['services', 'programs', 'activities', 'posts', 'documents'];

export async function GET(_req: Request, { params }: { params: Promise<{ collection: string }> }) {
  try {
    await requireRole(['content_editor', 'publisher', 'admin']);
    const { collection } = await params;
    if (!ALLOWED_COLLECTIONS.includes(collection)) {
      return jsonError(404, 'INVALID_COLLECTION', 'Bộ dữ liệu không hợp lệ.');
    }

    if (collection === 'services') return NextResponse.json({ items: await db.select().from(services) });
    if (collection === 'programs') return NextResponse.json({ items: await db.select().from(programs) });
    if (collection === 'activities') return NextResponse.json({ items: await db.select().from(activities) });
    if (collection === 'posts') return NextResponse.json({ items: await db.select().from(posts) });
    return NextResponse.json({ items: await db.select().from(documents) });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ collection: string }> }) {
  try {
    const user = await requireRole(['content_editor', 'publisher', 'admin']);
    const { collection } = await params;
    if (collection !== 'posts') {
      return jsonError(422, 'UNSUPPORTED_CREATE', 'Hiện hỗ trợ tạo mới bản nháp trực tiếp cho bài viết (posts).');
    }
    const body = (await req.json()) as {
      title?: string;
      slug?: string;
      label?: string;
      intro?: string;
      sections?: Array<[string, string]>;
    };
    if (!body.title || !body.slug || !body.intro) {
      return jsonError(422, 'VALIDATION_ERROR', 'Thiếu title, slug hoặc intro.');
    }

    const id = newId();
    await db.insert(posts).values({
      id,
      slug: body.slug,
      title: body.title,
      label: body.label || 'VAM Blogs',
      intro: body.intro,
      sectionsJson: body.sections || [['Nội dung', body.intro]],
      authorName: user.fullName,
      status: 'draft',
    });

    await db.insert(auditLogs).values({
      id: newId(),
      actorUserId: user.id,
      actorRole: 'content_editor',
      action: 'content.create_draft',
      entityType: collection,
      entityId: id,
    });

    return NextResponse.json({ id, status: 'draft' }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ collection: string }> }) {
  try {
    const user = await requireRole(['content_editor', 'publisher', 'admin']);
    const { collection } = await params;
    if (!ALLOWED_COLLECTIONS.includes(collection)) {
      return jsonError(404, 'INVALID_COLLECTION', 'Bộ dữ liệu không hợp lệ.');
    }
    const body = (await req.json()) as { id?: string; status?: string };
    if (!body.id || !body.status) {
      return jsonError(422, 'VALIDATION_ERROR', 'Thiếu id hoặc status.');
    }

    if (collection === 'posts') {
      await db.update(posts).set({ status: body.status }).where(eq(posts.id, body.id));
    } else if (collection === 'services') {
      await db.update(services).set({ status: body.status }).where(eq(services.id, body.id));
    }

    await db.insert(auditLogs).values({
      id: newId(),
      actorUserId: user.id,
      actorRole: 'content_editor',
      action: 'content.update',
      entityType: collection,
      entityId: body.id,
      metadataJson: { status: body.status },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
