'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: Array<{ source_id: string; title: string; url: string }>;
  handoffSuggested?: boolean;
}

export function AiChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Xin chào! Mình là trợ lý tư vấn VAM Group. Mình trả lời dựa trên tài liệu đã duyệt về 5 giải pháp, chương trình đào tạo và quy trình hợp tác.',
    },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function ensureSession(): Promise<string> {
    if (sessionId) return sessionId;
    const res = await fetch('/api/v1/chat/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source_page: pathname || '/', locale: 'vi' }),
    });
    if (!res.ok) throw new Error('Không khởi tạo được phiên tư vấn.');
    const data = (await res.json()) as { session_id: string };
    setSessionId(data.session_id);
    return data.session_id;
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;

    setError('');
    setBusy(true);
    setInput('');
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const sid = await ensureSession();
      const res = await fetch(`/api/v1/chat/sessions/${sid}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Chưa gửi được câu hỏi.');
      setMessages((prev) => [
        ...prev,
        {
          id: data.message_id || crypto.randomUUID(),
          role: 'assistant',
          text: data.answer,
          sources: data.sources || [],
          handoffSuggested: !!data.handoff_suggested,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi kết nối. Bạn có thể gửi trực tiếp qua trang Liên hệ.');
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Mở trợ lý tư vấn VAM"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#173b4d] px-4 py-3 text-sm font-semibold text-white shadow-xl hover:bg-[#111b25] cursor-pointer"
      >
        <MessageSquare size={18} className="text-[#efb68d]" />
        <span>Hỏi nhanh VAM</span>
      </button>
    );
  }

  return (
    <section
      aria-label="Trợ lý tư vấn VAM"
      className="fixed bottom-4 right-4 z-50 flex w-[min(380px,calc(100vw-32px))] max-h-[min(560px,calc(100vh-32px))] flex-col overflow-hidden rounded-xl border border-[#e0e5e8] bg-white shadow-2xl"
    >
      <div className="flex items-center justify-between bg-[#111b25] px-4 py-3 text-white">
        <div>
          <strong className="block text-sm">Trợ lý tư vấn VAM</strong>
          <span className="block text-[11px] text-[#c3ccd4]">Chỉ sử dụng tri thức đã duyệt</span>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Đóng khung chat"
          className="rounded p-1 hover:bg-white/10 cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 p-4 bg-[#f8fafb]">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`rounded-lg p-3 text-sm whitespace-pre-wrap ${
              m.role === 'user'
                ? 'ml-8 bg-[#173b4d] text-white'
                : 'mr-4 bg-white border border-[#e0e5e8] text-[#172431]'
            }`}
          >
            <div>{m.text}</div>
            {m.sources && m.sources.length > 0 && (
              <div className="mt-2 pt-2 border-t border-[#f1f4f5] flex flex-wrap gap-1.5">
                {m.sources.map((s) => (
                  <Link
                    key={s.source_id}
                    href={s.url}
                    onClick={() => setOpen(false)}
                    className="text-[11px] underline text-[#c45230]"
                  >
                    {s.title}
                  </Link>
                ))}
              </div>
            )}
            {m.handoffSuggested && (
              <Link
                href={sessionId ? `/lien-he?conversation=${sessionId}` : '/lien-he'}
                onClick={() => setOpen(false)}
                className="mt-2 inline-block rounded bg-[#c45230] px-2.5 py-1 text-xs font-semibold text-white"
              >
                Chuyển sang tư vấn viên
              </Link>
            )}
          </div>
        ))}
        {error && <p className="text-xs text-[#991b1b] m-0">{error}</p>}
      </div>

      <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-[#e0e5e8] p-3 bg-white">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Nhập câu hỏi về dịch vụ, chương trình..."
          className="vam-input !min-h-[40px] !py-2 !text-sm"
          disabled={busy}
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label="Gửi câu hỏi"
          className="btn-primary !min-h-[40px] !px-3"
        >
          <Send size={16} />
        </button>
      </form>
    </section>
  );
}
