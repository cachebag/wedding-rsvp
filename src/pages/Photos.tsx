import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PhotoLightbox from "@/components/PhotoLightbox";
import {
  avatarSrc,
  people,
  photos,
  photosOf,
  searchPeople,
  sections,
  thumbSrc,
} from "@/lib/wedding";

const everyone = people.map((_, i) => i);

function PhotoGrid({ list, onOpen }: { list: number[]; onOpen: (at: number) => void }) {
  return (
    <div className="grid grid-flow-dense grid-cols-2 gap-[var(--gap)] [--gap:0.375rem] sm:grid-cols-3 md:[--gap:0.5rem] lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
      {list.map((n, at) => {
        const photo = photos[n];
        const wide = photo.w > photo.h;
        return (
          <button
            key={photo.id}
            type="button"
            onClick={() => onOpen(at)}
            aria-label={`Open photo ${at + 1}`}
            className={`group relative overflow-hidden bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 ${
              wide ? "col-span-2" : ""
            }`}
          >
            {/* A wide tile spans two columns and has to land on the same height as the tall ones beside it. */}
            <span
              className="block"
              style={{ paddingBottom: wide ? "calc(75% - 0.75 * var(--gap))" : "150%" }}
            />
            <img
              src={thumbSrc(photo)}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          </button>
        );
      })}
    </div>
  );
}

function BackToTop() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 1200);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!shown) return null;
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0 })}
      aria-label="Back to top"
      className="fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-black text-white shadow-lg transition-colors hover:bg-neutral-800"
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M6 15l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

export default function Photos() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [showEveryone, setShowEveryone] = useState(false);
  const [open, setOpen] = useState<{ list: number[]; at: number } | null>(null);

  const matches = useMemo(() => searchPeople(query), [query]);
  const selected = people.findIndex((p) => p.slug === params.get("who"));
  const searching = query.trim() !== "";
  const shownPeople = searching && matches.length > 0 ? matches : everyone;

  // Back, forward and shared links change ?who without touching the input.
  useEffect(() => {
    setQuery((q) => {
      const found = searchPeople(q);
      if (selected >= 0) return found.includes(selected) ? q : people[selected].name;
      return found.length === 1 ? "" : q;
    });
  }, [selected]);

  function type(value: string) {
    setQuery(value);
    const found = searchPeople(value);
    setParams(found.length === 1 ? { who: people[found[0]].slug } : {}, { replace: true });
  }

  function pick(person: number) {
    setOpen(null);
    setQuery(people[person].name);
    setParams({ who: people[person].slug });
    window.scrollTo({ top: 0 });
  }

  function clear() {
    setQuery("");
    setParams({});
  }

  return (
    <>
      <section className="mx-auto w-full max-w-[110rem] px-3 py-12 md:px-8 md:py-16">
        <header className="text-center">
          <h1 className="font-script text-5xl text-black md:text-7xl">The Wedding</h1>
          <p className="mt-4 text-xs uppercase tracking-[0.3em] text-neutral-500 md:text-sm">
            November 21, 2026 · Auburn Hills, Michigan
          </p>
        </header>

        <div className="mx-auto mt-10 max-w-md">
          <label className="relative block">
            <span className="sr-only">Find your photos by name</span>
            <svg
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => type(e.target.value)}
              placeholder="Find your photos by name"
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-full border border-neutral-300 bg-white py-3 pl-12 pr-5 text-lg text-black outline-none transition-colors placeholder:text-neutral-400 focus:border-black"
            />
          </label>
        </div>

        <div
          className={`mx-auto mt-6 flex max-w-5xl flex-wrap justify-center gap-x-2 gap-y-4 overflow-hidden p-1 ${
            searching || showEveryone ? "" : "max-h-[14.75rem]"
          }`}
        >
          {shownPeople.map((i) => (
            <button
              key={people[i].slug}
              type="button"
              onClick={() => pick(i)}
              aria-pressed={i === selected}
              className="group flex h-[6.75rem] w-20 flex-col items-center gap-2 focus:outline-none"
            >
              <img
                src={avatarSrc(people[i])}
                alt=""
                loading="lazy"
                className={`h-16 w-16 rounded-full object-cover ring-offset-2 transition-shadow group-focus-visible:ring-2 group-focus-visible:ring-black ${
                  i === selected ? "ring-2 ring-black" : "ring-1 ring-neutral-200 group-hover:ring-neutral-500"
                }`}
              />
              <span
                className={`line-clamp-2 text-center text-sm leading-tight ${
                  i === selected ? "font-medium text-black" : "text-neutral-600"
                }`}
              >
                {people[i].name}
              </span>
            </button>
          ))}
        </div>

        {!searching && (
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => setShowEveryone((v) => !v)}
              className="text-sm uppercase tracking-widest text-neutral-500 underline-offset-4 hover:text-black hover:underline"
            >
              {showEveryone ? "Show fewer" : `Show everyone (${people.length})`}
            </button>
          </div>
        )}

        {(!searching || matches.length === 0) && (
          <p className="mx-auto mt-5 max-w-md text-center text-base leading-snug text-neutral-500">
            Don't see your name? The matching tool couldn't find you as a main part of any photo,
            so have a look through the sections below.
          </p>
        )}

        {selected >= 0 ? (
          <div className="mt-14">
            <div className="mb-8 flex flex-col items-center gap-3 text-center">
              <h2 className="font-script text-4xl text-black md:text-5xl">{people[selected].name}</h2>
              <p className="text-xs uppercase tracking-[0.3em] text-neutral-500 md:text-sm">
                {photosOf[selected].length} photos
              </p>
              <button
                type="button"
                onClick={clear}
                className="mt-1 rounded-sm border border-black px-6 py-2 text-xs uppercase tracking-widest text-black transition-colors hover:bg-black hover:text-white"
              >
                Back to all photos
              </button>
            </div>
            <PhotoGrid
              list={photosOf[selected]}
              onOpen={(at) => setOpen({ list: photosOf[selected], at })}
            />
          </div>
        ) : searching && matches.length > 1 ? (
          <p className="mt-6 text-center text-lg text-neutral-600">Pick your name to see your photos.</p>
        ) : (
          <>
            <nav className="mx-auto mt-12 flex max-w-4xl flex-wrap justify-center gap-2">
              {sections.map((s) => (
                <a
                  key={s.slug}
                  href={`#${s.slug}`}
                  className="rounded-full border border-neutral-300 px-4 py-1.5 text-sm text-neutral-700 transition-colors hover:border-black hover:text-black"
                >
                  {s.title}
                </a>
              ))}
            </nav>

            {sections.map((s) => (
              <div key={s.slug} className="mt-16 md:mt-20">
                <div className="mb-8 text-center">
                  <h2
                    id={s.slug}
                    className="scroll-mt-28 font-script text-4xl text-black md:scroll-mt-48 md:text-5xl"
                  >
                    {s.title}
                  </h2>
                  <p className="mt-3 text-xs uppercase tracking-[0.3em] text-neutral-500">
                    {s.photos.length} photos
                  </p>
                </div>
                <PhotoGrid list={s.photos} onOpen={(at) => setOpen({ list: s.photos, at })} />
              </div>
            ))}
          </>
        )}
      </section>

      <BackToTop />

      {open && (
        <PhotoLightbox
          list={open.list}
          at={open.at}
          onMove={(at) => setOpen({ list: open.list, at })}
          onPerson={pick}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
