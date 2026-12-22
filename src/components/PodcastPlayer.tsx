'use client';

import { useRef, useState } from 'react';

interface Chapter {
  time: string;
  seconds: number;
  title: string;
}

export function PodcastPlayer({
  mediaUrl,
  chapters,
  transcript,
}: {
  mediaUrl: string;
  chapters: Chapter[];
  transcript: string | null;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [speed, setSpeed] = useState(1);

  function seekTo(sec: number) {
    if (audioRef.current) {
      audioRef.current.currentTime = sec;
      audioRef.current.play().catch(() => {});
    }
  }

  function changeSpeed(s: number) {
    setSpeed(s);
    if (audioRef.current) audioRef.current.playbackRate = s;
  }

  return (
    <div className="rounded-xl bg-[#111b25] text-white p-6 space-y-5">
      <div>
        <span className="eyebrow !text-[#efb68d] !mb-2">Trình phát âm thanh (không tự động phát)</span>
        <audio ref={audioRef} controls preload="metadata" src={mediaUrl} className="w-full" />
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[#c3ccd4]">Tốc độ:</span>
        {[0.75, 1, 1.25, 1.5, 2].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => changeSpeed(s)}
            className={`rounded px-2.5 py-1 border cursor-pointer ${
              speed === s ? 'bg-[#c45230] border-[#c45230] text-white' : 'border-white/25 text-[#d1dbe3]'
            }`}
          >
            {s}x
          </button>
        ))}
      </div>

      {chapters.length > 0 && (
        <div>
          <h3 className="text-white text-base mb-2">Mục lục theo thời gian</h3>
          <div className="space-y-1.5">
            {chapters.map((c) => (
              <button
                key={`${c.seconds}-${c.title}`}
                type="button"
                onClick={() => seekTo(c.seconds)}
                className="w-full text-left flex items-center gap-3 rounded px-3 py-2 text-sm bg-white/5 hover:bg-white/10 cursor-pointer"
              >
                <span className="font-mono text-[#efb68d] text-xs">{c.time}</span>
                <span>{c.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {transcript && (
        <details className="border-t border-white/15 pt-3">
          <summary className="text-sm font-semibold cursor-pointer">Xem bản chép lời (transcript)</summary>
          <p className="text-[#dce8ec] text-sm mt-2 whitespace-pre-wrap">{transcript}</p>
        </details>
      )}
    </div>
  );
}
