export default function AnnouncementsSkeleton() {
  const cardPlaceholders = ["card-1", "card-2", "card-3"];

  return (
    <section
      aria-label="Loading announcements"
      className="relative w-full bg-[#FAF7F5] min-h-screen pt-20 sm:pt-30 lg:pt-30 pb-20 sm:pb-28 px-6 sm:px-10 lg:px-14 xl:px-20"
    >
      <div className="max-w-[1440px] mx-auto">
        {/* Header Skeleton */}
        <div className="mb-8 sm:mb-10 animate-pulse">
          <div className="h-9 sm:h-11 w-56 rounded-lg bg-[#e6dde2]" />
          <div className="mt-3 h-4 w-72 rounded bg-stone-200/75" />
        </div>

        {/* Filter Bar Skeleton */}
        <div className="mb-8 sm:mb-12 animate-pulse">
          <div className="h-11 w-48 rounded-full bg-white/75 border border-stone-200/90 p-1.5 flex items-center gap-2">
            <div className="h-8 w-24 rounded-full bg-[#a48879]/35" />
            <div className="h-8 w-16 rounded-full bg-stone-100" />
          </div>
        </div>

        {/* Cards Grid Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7 animate-pulse">
          {cardPlaceholders.map((key) => (
            <div
              key={key}
              className="rounded-2xl overflow-hidden bg-white border border-stone-200/80 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)]"
            >
              <div className="aspect-[4/3] w-full bg-[#e6dde2]" />
              <div className="px-5 py-4 space-y-3">
                <div className="h-6 w-5/6 rounded bg-[#e6dde2]" />
                <div className="space-y-1.5">
                  <div className="h-3 w-full rounded bg-stone-200/70" />
                  <div className="h-3 w-3/4 rounded bg-stone-200/60" />
                </div>
                <div className="pt-2.5 border-t border-stone-100">
                  <div className="h-2.5 w-32 rounded bg-stone-200/75" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
