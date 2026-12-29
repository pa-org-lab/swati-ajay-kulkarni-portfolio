"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import toast from "react-hot-toast";
import {
  FiCalendar,
  FiExternalLink,
  FiMapPin,
  FiShare2,
  FiX,
} from "react-icons/fi";
import type { AnnouncementItemData } from "@/backend/actions/announcement.action";
import MarkdownRenderer from "@/frontend/components/common/MarkdownRenderer";
import { cfImageUrl } from "@/frontend/utils/lib/cloudflareImage";

interface AnnouncementDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  announcement: AnnouncementItemData | null;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

const CATEGORY_LABELS: Record<string, string> = {
  "classes-workshops": "Workshop",
  exhibitions: "Exhibition",
  community: "Community",
  general: "News",
};

export default function AnnouncementDetailModal({
  isOpen,
  onClose,
  announcement,
}: AnnouncementDetailModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  const categoryLabel = announcement
    ? CATEGORY_LABELS[announcement.type] || "News"
    : "News";

  const formattedEventDate = announcement?.eventDate
    ? new Date(announcement.eventDate).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const handleShare = async () => {
    if (!announcement) return;
    const shareUrl = `${window.location.origin}/announcements#${announcement.slug}`;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Link copied");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && announcement && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-announcement-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          {/* Backdrop */}
          <motion.button
            type="button"
            aria-label="Close modal overlay"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs -z-10 cursor-default focus:outline-none"
          />

          {/* Modal Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.26, ease: EASE_OUT_EXPO }}
            className="relative w-full max-w-2xl my-auto bg-[#F6F2F5] rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header Bar matching Home info modal */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-white/80">
              <span className="text-[10px] font-sans font-semibold tracking-[0.25em] uppercase text-[#c2654d]">
                {categoryLabel}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleShare}
                  title="Copy link"
                  aria-label="Copy link to announcement"
                  className="p-1.5 rounded-full text-stone-400 hover:text-stone-900 transition-colors cursor-pointer"
                >
                  <FiShare2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="p-1.5 rounded-full text-stone-400 hover:text-stone-900 transition-colors cursor-pointer"
                >
                  <FiX className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-5">
              {announcement.coverImage && (
                <div className="relative w-full aspect-[16/9] max-h-72 rounded-xl overflow-hidden border border-stone-200/80 bg-stone-100">
                  {/* biome-ignore lint/performance/noImgElement: dynamic user-authored cover */}
                  <img
                    src={cfImageUrl(announcement.coverImage, {
                      width: 1200,
                      quality: 85,
                    })}
                    alt={announcement.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="space-y-2.5">
                <h1
                  id="modal-announcement-title"
                  className="font-serif text-2xl sm:text-3xl text-stone-900 font-normal tracking-tight leading-snug"
                >
                  {announcement.title}
                </h1>

                {(formattedEventDate || announcement.location) && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-sans tracking-[0.14em] uppercase text-stone-500">
                    {formattedEventDate && (
                      <span className="inline-flex items-center gap-1.5">
                        <FiCalendar className="w-3.5 h-3.5 text-[#c2654d]" />
                        <span>{formattedEventDate}</span>
                      </span>
                    )}
                    {announcement.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <FiMapPin className="w-3.5 h-3.5 text-[#c2654d]" />
                        <span>{announcement.location}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>

              {announcement.summary && (
                <p className="text-stone-600 font-sans font-light text-sm leading-relaxed border-l border-stone-300 pl-4">
                  {announcement.summary}
                </p>
              )}

              {announcement.content && (
                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200/80">
                  <MarkdownRenderer content={announcement.content} />
                </div>
              )}

              {announcement.link && (
                <div className="pt-1 flex justify-end">
                  <a
                    href={announcement.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-900 hover:bg-[#c2654d] text-white text-[10.5px] font-sans font-semibold tracking-[0.2em] uppercase transition-colors duration-200 cursor-pointer"
                  >
                    <span>{announcement.linkText || "Register"}</span>
                    <FiExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
