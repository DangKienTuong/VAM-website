'use client';

import { useEffect, useState } from 'react';

interface EpRow {
  id: string;
  slug: string;
  title: string;
  topicLabel: string;
  mediaStatus: string;
  mediaUrl: string | null;
  status: string;
}

export default function AdminPodcastPage() {
  const [items, setItems] = useState<EpRow[]>([]);
  const [msg, setMsg] = useState('');

  async function load() {
    const r = await fetch('/api/v1/admin/podcast/episodes');
    if (r.ok) setItems((await r.json()).items || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function publish(id: string) {
    setMsg('');
    const r = await fetch(`/api/v1/admin/podcast/episodes/${id}/publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const d = await r.json();
    if (!r.ok) setMsg(d.message || 'Không xuất bản được.');
    else setMsg(`Đã cập nhật trạng thái: ${d.status}`);
    load();
  }

  return (
    <div>
      <span className="eyebrow">A06 · Quản trị Podcast</span>
      <h1 className="text-3xl mb-4">Quản lý tập & kiểm duyệt media</h1>
      {msg && <div className="rounded-lg bg-[#f1f4f5] p-3 text-sm mb-4">{msg}</div>}
      <div className="space-y-4">
        {items.map((ep) => (
          <article key={ep.id} className="rounded-xl border border-[#e0e5e8] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap gap-2 mb-1">
                <span className={`badge ${ep.status === 'published' ? 'badge-success' : 'badge-warn'}`}>{ep.status}</span>
                <span className="badge badge-info">media: {ep.mediaStatus}</span>
              </div>
              <h2 className="text-xl">{ep.title}</h2>
              <p className="text-xs m-0">/{ep.slug} · {ep.mediaUrl || 'Chưa gắn audio'}</p>
            </div>
            {ep.status !== 'published' && (
              <button type="button" onClick={() => publish(ep.id)} className="btn-primary !min-h-[38px] !py-1.5 !text-xs whitespace-nowrap">
                Duyệt phát hành
              </button>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
