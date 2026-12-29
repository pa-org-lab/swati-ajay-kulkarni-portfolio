"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { FiArrowUpRight, FiExternalLink, FiInbox } from "react-icons/fi";
import type { AnnouncementItemData } from "@/backend/actions/announcement.action";
import { cfImageUrl } from "@/frontend/utils/lib/cloudflareImage";
import AnnouncementDetailModal from "./AnnouncementDetailModal";

interface AnnouncementsSectionProps {
  initialAnnouncements: AnnouncementItemData[];
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

const FILTER_TABS = [
  { id: "latest", label: "LATEST" },
  { id: "all", label: "ALL" },
] as const;

const LATEST_LIMIT = 3;

const CATEGORY_LABELS: Record<string, string> = {
  "classes-workshops": "Workshop",
  exhibitions: "Exhibition",
  community: "Community",
  general: "News",
};

function getPlainTextExcerpt(markdown: string): string {
  if (!markdown) return "";
  return markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/(\*\*|__|\*|_|~~|`)/g, "")
    .replace(/^\s*[-*+>]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

function formatShortDate(dateValue: string | null): string | null {
  if (!dateValue) return null;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

interface SmoothCoverImageProps {
  src: string;
  alt: string;
  className?: string;
}

function SmoothCoverImage({ src, alt, className = "" }: SmoothCoverImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, []);

  return (
    <div className="relative w-full h-full bg-stone-100 overflow-hidden">
      {/* biome-ignore lint/performance/noImgElement: dynamic cloudflare image */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`w-full h-full object-cover select-none transition-[opacity,transform] duration-700 ease-out ${
          loaded ? "opacity-100" : "opacity-0"
        } ${className}`}
      />
    </div>
  );
}

export default function AnnouncementsSection({
  initialAnnouncements,
}: AnnouncementsSectionProps) {
  const [activeTab, setActiveTab] = useState<string>("latest");
  const [hasSwitchedTab, setHasSwitchedTab] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState<AnnouncementItemData | null>(null);

  // Support deep-link sharing via /announcements#slug
  useEffect(() => {
    const hashSlug = window.location.hash.replace(/^#/, "").trim();
    if (!hashSlug) return;
    const match = initialAnnouncements.find((item) => item.slug === hashSlug);
    if (match) {
      setSelectedAnnouncement(match);
    }
  }, [initialAnnouncements]);

  // Filter announcements by Latest (newest first, capped) or All
  const filteredAnnouncements = useMemo(() => {
    if (activeTab === "latest") {
      return [...initialAnnouncements]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, LATEST_LIMIT);
    }
    return initialAnnouncements;
  }, [initialAnnouncements, activeTab]);

  // Separate pinned announcement when viewing "all"
  const pinnedAnnouncement = useMemo(() => {
    if (activeTab !== "all") return null;
    return filteredAnnouncements.find((item) => item.isPinned) || null;
  }, [filteredAnnouncements, activeTab]);

  // Remaining grid announcements
  const listAnnouncements = useMemo(() => {
    if (pinnedAnnouncement) {
      return filteredAnnouncements.filter(
        (item) => item._id !== pinnedAnnouncement._id,
      );
    }
    return filteredAnnouncements;
  }, [filteredAnnouncements, pinnedAnnouncement]);

  const handleSelectTab = (tabId: string) => {
    if (tabId === activeTab) return;
    setHasSwitchedTab(true);
    setActiveTab(tabId);
  };

  const pinnedCategory = pinnedAnnouncement
    ? CATEGORY_LABELS[pinnedAnnouncement.type] || "News"
    : null;
  const pinnedDate = pinnedAnnouncement
    ? formatShortDate(pinnedAnnouncement.eventDate)
    : null;
  const pinnedExcerpt = pinnedAnnouncement
    ? pinnedAnnouncement.summary ||
      getPlainTextExcerpt(pinnedAnnouncement.content)
    : "";

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Announcements"
        className="relative w-full bg-[#FAF7F5] min-h-screen pt-20 sm:pt-30 lg:pt-30 pb-20 sm:pb-28 px-6 sm:px-10 lg:px-14 xl:px-20"
      >
        <div className="max-w-[1440px] mx-auto">
          {/* 1. Header — Matching GalleryHeader typography */}
          <header className="relative w-full mb-8 sm:mb-10">
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
              className="font-serif text-3xl sm:text-4xl md:text-[50px] font-normal text-stone-900 tracking-[-0.02em] leading-[1.08]"
            >
              Announcements
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: EASE_OUT_EXPO }}
              className="mt-2.5 sm:mt-3 text-stone-600 font-sans text-sm sm:text-base font-normal leading-relaxed"
            >
              Workshops, exhibitions, and studio gatherings.
            </motion.p>
          </header>

          {/* 2. Filter Bar — Matching GalleryFilterBar capsule pills & taupe indicator */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: EASE_OUT_EXPO }}
            className="w-full mb-8 sm:mb-12"
          >
            {/* Capsule Pill Category Filter */}
            <div className="overflow-x-auto no-scrollbar py-1">
              <div className="inline-flex items-center gap-1 sm:gap-2 p-1.5 rounded-full border border-stone-200/90 bg-white/75 backdrop-blur-md shadow-[0_2px_8px_-2px_rgba(0,0,0,0.03)] select-none">
                {FILTER_TABS.map((tab) => {
                  const isActive = activeTab === tab.id;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectTab(tab.id)}
                      className={`relative px-4 sm:px-5 py-2 rounded-full text-[10px] sm:text-[11px] uppercase tracking-[0.2em] font-medium transition-colors duration-200 whitespace-nowrap cursor-pointer z-10 ${
                        isActive
                          ? "text-white font-semibold"
                          : "text-stone-500 hover:text-stone-900 hover:bg-stone-200/30"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="activeAnnouncementFilterPill"
                          className="absolute inset-0 rounded-full bg-[#a48879] shadow-xs -z-10"
                          transition={{
                            type: "spring",
                            stiffness: 340,
                            damping: 30,
                          }}
                        />
                      )}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* 3. Main Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: hasSwitchedTab ? 6 : 0 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              className="space-y-10"
            >
              {/* Featured / Pinned Spotlight */}
              {pinnedAnnouncement && (
                <motion.section
                  aria-label="Featured announcement"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: hasSwitchedTab ? 0 : 0.12,
                    ease: EASE_OUT_EXPO,
                  }}
                >
                  <div className="flex items-center gap-4 mb-5 sm:mb-6 select-none">
                    <span className="text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.28em] uppercase text-stone-500">
                      Featured
                    </span>
                    <div className="flex-1 h-[1px] bg-stone-300/80" />
                  </div>

                  <article className="group relative rounded-2xl overflow-hidden bg-white border border-stone-200/80 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_28px_-6px_rgba(0,0,0,0.09)] transition-[border-color,box-shadow] duration-500">
                    <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                      {pinnedAnnouncement.coverImage && (
                        <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:min-h-[270px] w-full overflow-hidden">
                          <SmoothCoverImage
                            src={cfImageUrl(pinnedAnnouncement.coverImage, {
                              width: 1000,
                              quality: 84,
                            })}
                            alt={pinnedAnnouncement.title}
                            className="group-hover:scale-[1.04]"
                          />
                        </div>
                      )}

                      <div
                        className={`${
                          pinnedAnnouncement.coverImage
                            ? "lg:col-span-7"
                            : "lg:col-span-12"
                        } p-6 sm:p-8 flex flex-col justify-between gap-6`}
                      >
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.24em] uppercase">
                            <span className="text-[#c2654d]">
                              {pinnedCategory}
                            </span>
                            {pinnedDate && (
                              <>
                                <span
                                  className="text-stone-300"
                                  aria-hidden="true"
                                >
                                  ·
                                </span>
                                <span className="text-stone-400 font-medium">
                                  {pinnedDate}
                                </span>
                              </>
                            )}
                            {pinnedAnnouncement.location && (
                              <>
                                <span
                                  className="text-stone-300"
                                  aria-hidden="true"
                                >
                                  ·
                                </span>
                                <span className="text-stone-400 font-medium">
                                  {pinnedAnnouncement.location}
                                </span>
                              </>
                            )}
                          </div>

                          <h2 className="font-serif text-2xl sm:text-[28px] text-stone-900 font-normal leading-snug tracking-tight group-hover:text-[#c2654d] transition-colors duration-300">
                            {pinnedAnnouncement.title}
                          </h2>

                          {pinnedExcerpt && (
                            <div className="border-l border-stone-300 pl-4 max-w-2xl">
                              <p className="font-sans font-light text-stone-600 text-xs sm:text-sm leading-relaxed line-clamp-2">
                                {pinnedExcerpt}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-4 pt-2">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedAnnouncement(pinnedAnnouncement)
                            }
                            className="after:absolute after:inset-0 inline-flex items-center gap-3 text-stone-900 group-hover:text-[#c2654d] transition-colors duration-300 cursor-pointer focus-visible:outline-none"
                          >
                            <span className="h-[1px] w-6 bg-stone-900 transition-all duration-300 group-hover:w-9 group-hover:bg-[#c2654d]" />
                            <span className="text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.24em] uppercase">
                              READ MORE
                            </span>
                          </button>

                          {pinnedAnnouncement.link && (
                            <a
                              href={pinnedAnnouncement.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="relative z-10 inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.2em] uppercase text-stone-500 hover:text-[#c2654d] transition-colors"
                            >
                              <span>
                                {pinnedAnnouncement.linkText || "RSVP"}
                              </span>
                              <FiExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                </motion.section>
              )}

              {/* Grid Section */}
              {listAnnouncements.length === 0 && !pinnedAnnouncement ? (
                <div className="w-full py-20 px-6 text-center rounded-3xl border border-stone-200/80 bg-white/50 backdrop-blur-sm space-y-3">
                  <div className="w-11 h-11 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
                    <FiInbox className="w-5 h-5" />
                  </div>
                  <p className="font-serif italic text-2xl text-stone-700">
                    No announcements found
                  </p>
                  <p className="font-sans text-xs text-stone-500 tracking-[0.18em] uppercase">
                    Check back soon for upcoming gatherings.
                  </p>
                </div>
              ) : (
                listAnnouncements.length > 0 && (
                  <section aria-label="All announcements">
                    {pinnedAnnouncement && (
                      <div className="flex items-center gap-4 mb-5 sm:mb-6 select-none">
                        <span className="text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.28em] uppercase text-stone-500">
                          All
                        </span>
                        <div className="flex-1 h-[1px] bg-stone-300/80" />
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
                      {listAnnouncements.map((item, idx) => {
                        const categoryLabel =
                          CATEGORY_LABELS[item.type] || "News";
                        const formattedDate = formatShortDate(item.eventDate);
                        const excerpt =
                          item.summary || getPlainTextExcerpt(item.content);

                        return (
                          <motion.div
                            key={item._id}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.44,
                              delay: hasSwitchedTab
                                ? Math.min(idx, 5) * 0.03
                                : 0.12 + Math.min(idx, 5) * 0.04,
                              ease: EASE_OUT_EXPO,
                            }}
                            className="h-full"
                          >
                            <article className="group relative h-full flex flex-col rounded-2xl overflow-hidden bg-white border border-stone-200/80 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_28px_-6px_rgba(0,0,0,0.09)] transition-[border-color,box-shadow] duration-500">
                              {/* Cover Image matching AlbumFolderGrid aspect & frosted pill */}
                              {item.coverImage && (
                                <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
                                  <SmoothCoverImage
                                    src={cfImageUrl(item.coverImage, {
                                      width: 800,
                                      quality: 80,
                                    })}
                                    alt={item.title}
                                    className="group-hover:scale-[1.04]"
                                  />
                                  <span className="absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[9px] sm:text-[10px] font-sans font-semibold tracking-[0.2em] uppercase text-stone-700 border border-stone-200/80">
                                    {categoryLabel}
                                  </span>
                                </div>
                              )}

                              {/* Card Body matching AlbumFolderGrid typography */}
                              <div className="px-5 py-4 flex-1 flex flex-col justify-between gap-3">
                                <div className="space-y-1.5">
                                  {!item.coverImage && (
                                    <span className="block text-[9.5px] sm:text-[10px] font-sans font-semibold tracking-[0.22em] uppercase text-[#c2654d]">
                                      {categoryLabel}
                                    </span>
                                  )}

                                  <div className="flex items-start justify-between gap-3">
                                    <h3 className="font-serif text-lg sm:text-[19px] text-stone-900 font-normal leading-snug group-hover:text-[#c2654d] transition-colors duration-300 line-clamp-2">
                                      {item.title}
                                    </h3>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setSelectedAnnouncement(item)
                                      }
                                      aria-label={`View ${item.title}`}
                                      className="after:absolute after:inset-0 shrink-0 mt-1 text-stone-400 group-hover:text-[#c2654d] transition-colors duration-300 cursor-pointer focus-visible:outline-none"
                                    >
                                      <FiArrowUpRight className="w-4 h-4" />
                                    </button>
                                  </div>

                                  {excerpt && (
                                    <p className="font-sans font-light text-xs text-stone-500 leading-relaxed line-clamp-2">
                                      {excerpt}
                                    </p>
                                  )}
                                </div>

                                {(formattedDate ||
                                  item.location ||
                                  item.link) && (
                                  <div className="pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
                                    <p className="text-[9.5px] sm:text-[10px] font-sans font-medium tracking-[0.18em] uppercase text-stone-400 truncate">
                                      {[formattedDate, item.location]
                                        .filter(Boolean)
                                        .join(" · ")}
                                    </p>

                                    {item.link && (
                                      <a
                                        href={item.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={item.linkText || "RSVP"}
                                        className="relative z-10 inline-flex items-center gap-1 text-[9.5px] font-sans font-semibold tracking-[0.18em] uppercase text-stone-500 hover:text-[#c2654d] transition-colors shrink-0"
                                      >
                                        <span>{item.linkText || "RSVP"}</span>
                                        <FiExternalLink className="w-2.5 h-2.5" />
                                      </a>
                                    )}
                                  </div>
                                )}
                              </div>
                            </article>
                          </motion.div>
                        );
                      })}
                    </div>
                  </section>
                )
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Detail Modal */}
        <AnnouncementDetailModal
          isOpen={Boolean(selectedAnnouncement)}
          onClose={() => setSelectedAnnouncement(null)}
          announcement={selectedAnnouncement}
        />
      </section>
    </MotionConfig>
  );
}
