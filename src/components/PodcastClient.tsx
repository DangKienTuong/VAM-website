'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Search } from 'lucide-react';

interface EpisodeItem {
  id: string;
  slug: string;
  title: string;
  topicLabel: string;
  summary: string;
  guestName: string | null;
  mediaStatus: string;
}

export function PodcastClient({ episodes }: { episodes: EpisodeItem[] }) {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('Tất cả');
  const topics = ['Tất cả', ...Array.from(new Set(episodes.map((e) => e.topicLabel)))];

  const filtered = episodes.filter(
    (e) =>
      (topic === 'Tất cả' || e.topicLabel === topic) &&
      `${e.title} ${e.guestName || ''} ${e.topicLabel} ${e.summary}`
        .toLocaleLowerCase('vi')
        .includes(query.toLocaleLowerCase('vi'))
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div className="flex flex-wrap gap-2">
          {topics.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTopic(t)}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold border cursor-pointer ${
                topic === t
                  ? 'bg-[#173b4d] text-white border-[#173b4d]'
                  : 'bg-white text-[#172431] border-[#e0e5e8]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <label className="relative w-full sm:w-72">
          <span className="sr-only">Tìm tập Podcast</span>
          <Search size={16} className="absolute left-3 top-3 text-[#5b6b79]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm tiêu đề hoặc khách mời…"
            className="vam-input !pl-9 !min-h-[42px] !text-sm"
          />
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#cbd5de] p-12 text-center">
          <p className="m-0">Không tìm thấy tập phù hợp với bộ lọc hiện tại.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((ep) => (
            <article key={ep.id} className="border-t-2 border-[#c45230] pt-5 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-semibold tracking-wider text-[#c45230]">
                  {ep.topicLabel}
                </span>
                <span className={`badge text-[10px] ${ep.mediaStatus === 'ready' ? 'badge-success' : 'badge-warn'}`}>
                  {ep.mediaStatus === 'ready' ? 'Sẵn sàng nghe' : 'Đang chuẩn bị'}
                </span>
              </div>
              <h2 className="text-2xl mb-2">{ep.title}</h2>
              <p className="text-sm flex-1">{ep.summary}</p>
              <Link href={`/podcast/${ep.slug}`} className="vam-link self-start mt-3">
                {ep.mediaStatus === 'ready' ? 'Nghe tập này' : 'Xem khung nội dung tập'}
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
