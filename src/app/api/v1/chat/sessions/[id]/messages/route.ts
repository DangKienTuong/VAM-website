import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { conversations, messages } from '@/db/schema';
import { getAuthContext } from '@/lib/auth';
import { generateAdvisoryAnswer } from '@/lib/ai-advisor';
import { handleApiError, jsonError, newId } from '@/lib/api-helpers';

const msgSchema = z.object({
  text: z.string().min(1, 'Vui lòng nhập nội dung câu hỏi').max(2000),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = msgSchema.parse(await req.json());
    const ctx = await getAuthContext();

    const rows = await db.select().from(conversations).where(eq(conversations.id, id)).limit(1);
    const conv = rows[0];
    if (!conv) return jsonError(404, 'NOT_FOUND', 'Không tìm thấy phiên hội thoại.');

    const owns =
      (ctx.user && conv.ownerUserId === ctx.user.id) ||
      (ctx.guestSessionHash && conv.ownerGuestSessionHash === ctx.guestSessionHash);
    if (!owns) return jsonError(403, 'FORBIDDEN', 'Bạn không có quyền truy cập phiên hội thoại này.');

    // Save user message
    await db.insert(messages).values({
      id: newId(),
      conversationId: id,
      role: 'user',
      content: body.text.trim(),
      sourcesJson: [],
      handoffSuggested: false,
    });

    // Generate AI answer using approved KB only
    const ai = await generateAdvisoryAnswer(body.text.trim());
    const assistantMsgId = newId();

    await db.insert(messages).values({
      id: assistantMsgId,
      conversationId: id,
      role: 'assistant',
      content: ai.answer,
      sourcesJson: ai.sources,
      handoffSuggested: ai.handoff_suggested,
    });

    return NextResponse.json({
      message_id: assistantMsgId,
      answer: ai.answer,
      sources: ai.sources,
      handoff_suggested: ai.handoff_suggested,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
