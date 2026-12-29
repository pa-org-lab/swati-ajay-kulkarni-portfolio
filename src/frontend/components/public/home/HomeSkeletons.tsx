export function HeroSectionSkeleton() {
  return (
    <section
      aria-label="Loading featured works"
      className="relative w-full min-h-screen flex flex-col lg:flex-row overflow-hidden bg-[#F6F2F5]"
    >
      {/* Left canvas skeleton */}
      <div className="w-full lg:w-[58%] xl:w-[60%] h-[55vh] sm:h-[60vh] lg:h-screen min-h-[380px] lg:min-h-[720px] relative bg-[#e6dde2] animate-pulse">
        <div className="absolute bottom-6 left-5 sm:bottom-10 sm:left-10 md:bottom-12 md:left-12 space-y-3 max-w-xs w-full pr-10">
          <div className="h-7 sm:h-9 w-3/4 rounded-lg bg-stone-300/75" />
          <div className="h-3.5 w-full rounded bg-stone-300/55" />
          <div className="flex items-center gap-2 pt-2">
            <div className="h-1.5 w-6 rounded-full bg-stone-300/80" />
            <div className="h-1.5 w-1.5 rounded-full bg-stone-300/60" />
            <div className="h-1.5 w-1.5 rounded-full bg-stone-300/60" />
            <div className="h-1.5 w-1.5 rounded-full bg-stone-300/60" />
          </div>
        </div>
      </div>

      {/* Right editorial skeleton */}
      <div className="w-full lg:w-[42%] xl:w-[40%] flex-1 lg:h-screen min-h-[440px] lg:min-h-[720px] bg-[#F6F2F5] relative flex flex-col justify-between px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:pt-24 lg:pb-10 xl:px-16 xl:pt-28 xl:pb-12">
        <div className="my-auto pt-10 sm:pt-14 lg:pt-8 xl:pt-12 space-y-5 animate-pulse">
          <div className="h-3 w-40 rounded bg-[#e2d5dc]" />
          <div className="space-y-3">
            <div className="h-9 sm:h-12 w-3/5 rounded-lg bg-[#e6dde2]" />
            <div className="h-9 sm:h-12 w-4/5 rounded-lg bg-[#e6dde2]" />
            <div className="h-9 sm:h-12 w-2/5 rounded-lg bg-[#e6dde2]" />
          </div>
          <div className="border-l border-stone-300 pl-4 sm:pl-5 space-y-2 max-w-sm">
            <div className="h-3.5 w-full rounded bg-[#e6dde2]" />
            <div className="h-3.5 w-5/6 rounded bg-[#e6dde2]" />
          </div>
          <div className="h-3.5 w-36 rounded bg-[#e2d5dc]" />
        </div>

        <div className="pt-8 lg:pt-4 flex items-center gap-3 sm:gap-4 animate-pulse">
          <div className="h-16 w-24 sm:h-20 sm:w-32 md:h-22 md:w-36 lg:h-24 lg:w-40 rounded-xl bg-[#e6dde2]" />
          <div className="h-16 w-24 sm:h-20 sm:w-32 md:h-22 md:w-36 lg:h-24 lg:w-40 rounded-xl bg-[#e6dde2]" />
        </div>
      </div>
    </section>
  );
}

export function CategorySectionSkeleton() {
  const desktopWidths = [
    "flex-[4.3_1_0]",
    "flex-[1_1_0]",
    "flex-[1_1_0]",
    "flex-[1_1_0]",
    "flex-[1_1_0]",
  ];

  return (
    <section
      id="collections"
      aria-label="Loading featured collections"
      className="relative w-full bg-[#F6F2F5] px-6 py-16 sm:px-10 sm:py-20 lg:px-14 lg:py-24 xl:px-20 xl:py-28 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="flex items-center gap-4 sm:gap-6 text-xs font-sans tracking-[0.28em] text-stone-500 mb-8 sm:mb-12 select-none">
          <span className="font-semibold text-[#c2654d] text-sm sm:text-base tracking-[0.24em]">
            02
          </span>
          <div className="flex-1 h-[1px] bg-stone-300/85" />
          <span className="font-medium text-[10px] sm:text-xs text-stone-500/90 tracking-[0.3em] uppercase">
            COLLECTIONS
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 mb-8 sm:mb-12">
          <h2 className="font-serif italic font-normal text-3xl sm:text-4xl md:text-5xl lg:text-[54px] text-stone-900 tracking-tight leading-[1.1]">
            Featured Work
          </h2>
          <div className="h-3.5 w-24 rounded bg-[#e6dde2] animate-pulse" />
        </div>

        {/* Desktop horizontal accordion skeleton */}
        <div className="hidden md:flex flex-row gap-[14px] h-[520px] w-full">
          {desktopWidths.map((flexClass, idx) => (
            <div
              key={flexClass + String(idx)}
              className={`${flexClass} relative h-full rounded-[20px] bg-[#e6dde2] border border-stone-300/50 overflow-hidden animate-pulse`}
            >
              {idx === 0 ? (
                <div className="absolute inset-x-8 bottom-8 space-y-3">
                  <div className="h-3 w-20 rounded bg-stone-300/80" />
                  <div className="h-10 w-56 rounded-lg bg-stone-300/90" />
                  <div className="h-3.5 w-72 rounded bg-stone-300/65" />
                  <div className="h-3 w-36 rounded bg-stone-300/75 pt-2" />
                </div>
              ) : (
                <div className="absolute inset-x-0 bottom-8 flex justify-center">
                  <div className="h-24 w-4 rounded-full bg-stone-300/70" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Mobile vertical accordion skeleton */}
        <div className="flex md:hidden flex-col gap-[14px] h-[560px] w-full">
          <div className="flex-[2.4_1_0] relative rounded-[20px] bg-[#e6dde2] border border-stone-300/50 overflow-hidden animate-pulse">
            <div className="absolute inset-x-6 bottom-6 space-y-2.5">
              <div className="h-2.5 w-16 rounded bg-stone-300/80" />
              <div className="h-8 w-44 rounded-lg bg-stone-300/90" />
            </div>
          </div>
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="flex-[1_1_0] relative rounded-[20px] bg-[#e6dde2] border border-stone-300/50 px-5 flex items-center justify-between animate-pulse"
            >
              <div className="h-4 w-32 rounded bg-stone-300/80" />
              <div className="h-3 w-16 rounded bg-stone-300/65" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function GalleryGlimpseCanvasSkeleton() {
  const cards = [
    {
      id: "far-left",
      wrapper: "hidden lg:flex translate-y-8 -rotate-6 opacity-55",
      size: "w-44 h-40 xl:w-52 xl:h-44",
    },
    {
      id: "left",
      wrapper: "hidden sm:flex translate-y-3 -rotate-3 opacity-80",
      size: "w-52 h-44 md:w-64 md:h-52 lg:w-72 lg:h-56",
    },
    {
      id: "center",
      wrapper: "flex translate-y-0 opacity-100",
      size: "w-64 h-52 sm:w-72 sm:h-56 md:w-80 md:h-64 lg:w-96 lg:h-72",
    },
    {
      id: "right",
      wrapper: "hidden sm:flex translate-y-3 rotate-3 opacity-80",
      size: "w-52 h-44 md:w-64 md:h-52 lg:w-72 lg:h-56",
    },
    {
      id: "far-right",
      wrapper: "hidden lg:flex translate-y-8 rotate-6 opacity-55",
      size: "w-44 h-40 xl:w-52 xl:h-44",
    },
  ];

  return (
    <div className="w-full h-full flex items-center justify-center gap-4 sm:gap-6 lg:gap-8 px-4 select-none">
      {cards.map((card) => (
        <div
          key={card.id}
          className={`${card.wrapper} flex-col items-center gap-4 shrink-0`}
        >
          <div
            className={`${card.size} rounded-2xl bg-[#e6dde2] border border-stone-300/50 shadow-sm animate-pulse`}
          />
          <div className="h-4 w-28 sm:w-32 rounded-md bg-[#e2d5dc] animate-pulse" />
        </div>
      ))}
    </div>
  );
}

export function GalleryGlimpseSkeleton() {
  return (
    <section
      id="gallery-glimpse"
      aria-label="Loading gallery glimpse"
      className="relative w-full bg-[#F6F2F5] px-6 py-16 sm:px-10 sm:py-20 lg:px-14 lg:py-24 xl:px-20 xl:py-28 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="flex items-center gap-4 sm:gap-6 text-xs font-sans tracking-[0.28em] text-stone-500 mb-8 sm:mb-12 select-none">
          <span className="font-semibold text-[#c2654d] text-sm sm:text-base tracking-[0.24em]">
            03
          </span>
          <div className="flex-1 h-[1px] bg-stone-300/85" />
          <span className="font-medium text-[10px] sm:text-xs text-stone-500/90 tracking-[0.3em] uppercase">
            GALLERY ARCHIVE
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 mb-8 sm:mb-10">
          <h2 className="font-serif italic font-normal text-3xl sm:text-4xl md:text-5xl lg:text-[54px] text-stone-900 tracking-tight leading-[1.1]">
            Gallery Glimpse
          </h2>
          <div className="h-3.5 w-32 rounded bg-[#e6dde2] animate-pulse" />
        </div>

        <div className="relative w-full h-[520px] sm:h-[580px] lg:h-[620px] rounded-2xl sm:rounded-3xl overflow-hidden">
          <GalleryGlimpseCanvasSkeleton />
        </div>
      </div>
    </section>
  );
}
