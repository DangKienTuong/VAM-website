'use client';

import { Bookmark, BookmarkCheck } from 'lucide-react';
import { BriefItem, useBrief } from './BriefProvider';

export function SaveBriefButton({
  item,
  dark = false,
  label = 'Lưu vào brief',
}: {
  item: BriefItem;
  dark?: boolean;
  label?: string;
}) {
  const { hasItem, toggleItem } = useBrief();
  const saved = hasItem(item.type, item.slug);

  return (
    <button
      type="button"
      onClick={() => toggleItem(item)}
      aria-pressed={saved}
      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
        saved
          ? 'border-[#c45230] bg-[#f6e6dd] text-[#c45230]'
          : dark
            ? 'border-white/30 bg-transparent text-white hover:bg-white/10'
            : 'border-[#ccd6dc] bg-white text-[#172431] hover:border-[#172431]'
      }`}
    >
      {saved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
      <span>{saved ? 'Đã lưu' : label}</span>
    </button>
  );
}
