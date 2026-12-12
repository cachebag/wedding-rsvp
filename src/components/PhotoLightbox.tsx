import { useCallback, useEffect, useRef } from "react";
import { fullSrc, people, photos, thumbSrc } from "@/lib/wedding";

type Props = {
  list: number[];
  at: number;
  onMove: (at: number) => void;
  onPerson: (person: number) => void;
  onClose: () => void;
};

export default function PhotoLightbox({ list, at, onMove, onPerson, onClose }: Props) {
  const touchStartX = useRef<number | null>(null);
  const count = list.length;
  const photo = photos[list[at]];

  const go = useCallback(
    (delta: number) => onMove((at + delta + count) % count),
    [at, count, onMove]
  );

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  useEffect(() => {
    for (const delta of [1, -1]) {
      new Image().src = fullSrc(photos[list[(at + delta + count) % count]]);
    }
  }, [at, count, list]);

  const btn = "border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20";

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-black/95 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      onClick={onClose}
    >
      <div
        className="relative flex min-h-0 flex-1 flex-col"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const diff = e.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(diff) > 48) go(diff > 0 ? -1 : 1);
          touchStartX.current = null;
        }}
      >
        <div className="flex items-center justify-between px-4 pb-2 pt-4">
          <p className="text-xs uppercase tabular-nums tracking-[0.25em] text-white/70">
            {at + 1} / {count}
          </p>
          <div className="flex items-center gap-2">
            <a
              href={fullSrc(photo)}
              download={`sofia-akrm-wedding-${photo.id}.jpg`}
              className={`rounded-full px-3 py-1.5 text-xs uppercase tracking-widest ${btn}`}
            >
              Download
            </a>
            <button
              type="button"
              onClick={onClose}
              className={`rounded-full px-3 py-1.5 text-xs uppercase tracking-widest ${btn}`}
            >
              Close
            </button>
          </div>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center [--pad:1rem] md:[--pad:8rem]">
          <button
            type="button"
            onClick={() => go(-1)}
            className={`absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full md:left-6 ${btn}`}
            aria-label="Previous photo"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {/* Sized up front so the cached thumbnail can stand in until the full image arrives. */}
          <img
            key={photo.id}
            src={fullSrc(photo)}
            alt=""
            style={{
              backgroundImage: `url(${thumbSrc(photo)})`,
              aspectRatio: `${photo.w} / ${photo.h}`,
              height: `min(100dvh - 8.5rem, (100vw - var(--pad)) * ${photo.h / photo.w}, ${photo.h}px)`,
            }}
            className="animate-[fadeIn_0.3s_ease-out] bg-cover"
            draggable={false}
          />

          <button
            type="button"
            onClick={() => go(1)}
            className={`absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full md:right-6 ${btn}`}
            aria-label="Next photo"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div className="scrollbar-hide h-[3.75rem] overflow-x-auto px-4 pt-3">
          <div className="mx-auto flex w-max gap-2">
            {photo.people.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onPerson(p)}
                className={`whitespace-nowrap rounded-full px-3 py-1 text-sm ${btn}`}
              >
                {people[p].name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
