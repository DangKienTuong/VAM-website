'use client';

import { useEffect, useState } from 'react';

interface KbRow {
  id: string;
  title: string;
  category: string;
  publicUrl: string;
  content: string;
  status: string;
}

export default function AdminKnowledgePage() {
  const [items, setItems] = useState<KbRow[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('FAQ');
  const [publicUrl, setPublicUrl] = useState('/giai-phap');
  const [content, setContent] = useState('');

  async function load() {
    const r = await fetch('/api/v1/admin/knowledge');
    if (r.ok) setItems((await r.json()).items || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch('/api/v1/admin/knowledge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, category, publicUrl, content, keywords: title }),
    });
    if (r.ok) {
      setTitle('');
      setContent('');
      load();
    }
  }

  async function setStatus(id: string, status: 'draft' | 'published' | 'archived') {
    await fetch('/api/v1/admin/knowledge', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="eyebrow">A05 · Tri thức AI</span>
        <h1 className="text-3xl mb-2">Quản trị nguồn tri thức đã duyệt</h1>
        <p className="text-sm m-0">Trợ lý AI chỉ đọc các bản ghi ở trạng thái <code>published</code>.</p>
      </div>

      <form onSubmit={create} className="rounded-xl border border-[#e0e5e8] bg-white p-5 space-y-3">
        <h2 className="text-lg">Thêm bản nháp tri thức mới</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required placeholder="Tiêu đề" value={title} onChange={(e) => setTitle(e.target.value)} className="vam-input" />
          <input required placeholder="Nhóm" value={category} onChange={(e) => setCategory(e.target.value)} className="vam-input" />
          <input required placeholder="URL nguồn (/...)" value={publicUrl} onChange={(e) => setPublicUrl(e.target.value)} className="vam-input" />
        </div>
        <textarea required minLength={10} placeholder="Nội dung đã kiểm chứng..." value={content} onChange={(e) => setContent(e.target.value)} className="vam-textarea" />
        <button type="submit" className="btn-primary !min-h-[40px]">Lưu bản nháp</button>
      </form>

      <div className="space-y-3">
        {items.map((k) => (
          <article key={k.id} className="rounded-xl border border-[#e0e5e8] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <strong className="text-base">{k.title}</strong>
              <div className="flex items-center gap-2">
                <span className={`badge ${k.status === 'published' ? 'badge-success' : 'badge-warn'}`}>{k.status}</span>
                {k.status !== 'published' && (
                  <button type="button" onClick={() => setStatus(k.id, 'published')} className="btn-primary !min-h-[32px] !py-1 !px-3 !text-xs">
                    Duyệt xuất bản
                  </button>
                )}
                {k.status === 'published' && (
                  <button type="button" onClick={() => setStatus(k.id, 'archived')} className="btn-secondary !min-h-[32px] !py-1 !px-3 !text-xs">
                    Lưu trữ
                  </button>
                )}
              </div>
            </div>
            <p className="text-xs text-[#5b6b79] m-0">{k.category} · {k.publicUrl}</p>
            <p className="text-sm m-0 mt-2">{k.content}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
