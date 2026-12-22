'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';

interface DocItem {
  id: string;
  title: string;
  groupName: string;
  description: string;
  fileUrl: string;
  version: string;
}

export function LibraryClient({ docs }: { docs: DocItem[] }) {
  const [filter, setFilter] = useState('Tất cả');
  const [query, setQuery] = useState('');

  const filtered = docs.filter(
    (d) =>
      (filter === 'Tất cả' || d.groupName === filter) &&
      `${d.title} ${d.description}`.toLocaleLowerCase('vi').includes(query.toLocaleLowerCase('vi'))
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div className="flex flex-wrap gap-2">
          {['Tất cả', 'Giới thiệu', 'Giải pháp'].map((x) => (
            <button
              key={x}
              type="button"
              aria-pressed={filter === x}
              onClick={() => setFilter(x)}
              className={`rounded-md px-4 py-2 text-xs font-semibold border cursor-pointer ${
                filter === x
                  ? 'bg-[#173b4d] text-white border-[#173b4d]'
                  : 'bg-white text-[#172431] border-[#e0e5e8]'
              }`}
            >
              {x}
            </button>
          ))}
        </div>
        <label className="relative w-full sm:w-72">
          <span className="sr-only">Tìm tài liệu</span>
          <Search size={16} className="absolute left-3 top-3 text-[#5b6b79]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tên giải pháp…"
            className="vam-input !pl-9 !min-h-[42px] !text-sm"
          />
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center rounded-xl border border-dashed border-[#cbd5de]">
          <p className="m-0">Chưa có tài liệu phù hợp. Thử tìm theo tên giải pháp khác.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((d) => (
            <article key={d.id} className="rounded-xl border border-[#e0e5e8] bg-white p-6 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="eyebrow !text-[10px] !mb-0">PDF / {d.groupName}</span>
                <span className="badge text-[10px]">{d.version}</span>
              </div>
              <h2 className="text-xl mb-2">{d.title}</h2>
              <p className="text-sm flex-1">{d.description}</p>
              <a href={d.fileUrl} download className="vam-link self-start mt-3 text-sm">
                Tải tài liệu PDF
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
