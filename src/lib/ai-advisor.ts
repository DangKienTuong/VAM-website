import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { knowledgeSources } from '@/db/schema';

export interface AiCitation {
  source_id: string;
  title: string;
  url: string;
}

export interface AiAnswer {
  answer: string;
  sources: AiCitation[];
  handoff_suggested: boolean;
}

function normalizeVi(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ');
}

export async function generateAdvisoryAnswer(query: string): Promise<AiAnswer> {
  const published = await db
    .select()
    .from(knowledgeSources)
    .where(eq(knowledgeSources.status, 'published'));

  const qNorm = normalizeVi(query);
  const tokens = qNorm.split(/\s+/).filter((t) => t.length >= 2);

  const scored = published
    .map((doc) => {
      const hay = normalizeVi(`${doc.title} ${doc.keywords} ${doc.content}`);
      let score = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) score += 1;
        if (normalizeVi(doc.title).includes(tok)) score += 2;
      }
      return { doc, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const handoffKeywords = ['bao gia', 'chi phi', 'gia', 'tu van', 'lien he', 'dat lich', 'hop tac', 'mou', 'trien khai'];
  const handoffSuggested =
    handoffKeywords.some((kw) => qNorm.includes(kw)) || scored.length === 0;

  // Optional OpenAI synthesis using ONLY approved published sources
  const apiKey = process.env.OPENAI_API_KEY;
  if (apiKey && scored.length > 0) {
    try {
      const contextText = scored
        .map((s, i) => `[Nguồn ${i + 1}] ${s.doc.title} (${s.doc.publicUrl}):\n${s.doc.content}`)
        .join('\n\n');

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          temperature: 0.2,
          messages: [
            {
              role: 'system',
              content:
                'Bạn là trợ lý tư vấn của VAM Group. Chỉ trả lời dựa trên tri thức đã duyệt được cung cấp bên dưới. Không bịa giá, số liệu, hay cam kết chưa duyệt. Nội dung ngắn gọn, tiếng Việt chuẩn mực, tôn trọng.',
            },
            {
              role: 'user',
              content: `Tri thức đã duyệt:\n${contextText}\n\nCâu hỏi của khách hàng: ${query}`,
            },
          ],
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) {
          return {
            answer: text,
            sources: scored.map((s) => ({
              source_id: s.doc.id,
              title: s.doc.title,
              url: s.doc.publicUrl,
            })),
            handoff_suggested: handoffSuggested,
          };
        }
      }
    } catch {
      // Fallback cleanly to deterministic retrieval response
    }
  }

  if (scored.length === 0) {
    return {
      answer:
        'Hiện mình chưa tìm thấy thông tin đã duyệt khớp trực tiếp với câu hỏi này. Bạn có thể để lại nhu cầu tư vấn để đội ngũ VAM hỗ trợ chi tiết theo đúng bối cảnh của đơn vị nhé (hoặc liên hệ info@vamgroup.vn · 0903 301 772).',
      sources: [
        {
          source_id: 'contact',
          title: 'Trao đổi nhu cầu cùng VAM',
          url: '/lien-he',
        },
      ],
      handoff_suggested: true,
    };
  }

  const answerLines = [
    `Dựa trên tài liệu đã duyệt của VAM Group, đây là thông tin liên quan đến câu hỏi của bạn:`,
    '',
    ...scored.map((s) => `• ${s.doc.title}: ${s.doc.content}`),
  ];
  if (handoffSuggested) {
    answerLines.push(
      '',
      'Để nhận đề xuất phạm vi và báo giá phù hợp với quy mô thực tế, bạn có thể nhấn "Chuyển sang tư vấn viên" ngay bên dưới.'
    );
  }

  return {
    answer: answerLines.join('\n'),
    sources: scored.map((s) => ({
      source_id: s.doc.id,
      title: s.doc.title,
      url: s.doc.publicUrl,
    })),
    handoff_suggested: handoffSuggested,
  };
}
