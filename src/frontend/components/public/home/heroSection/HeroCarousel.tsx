"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { cfImageUrl } from "@/frontend/utils/lib/cloudflareImage";
import type { HeroSlideItem } from "./HeroThumbnail";

export function getHeroSlideKey(item: HeroSlideItem, index: number): string {
  return `${index}-${item.position}-${item.url}`;
}

type SlideImageProps = {
  slide: HeroSlideItem;
  slideKey: string;
  isFirst: boolean;
  onReady?: (slideKey: string) => void;
};

function HeroSlideImage({
  slide,
  slideKey,
  isFirst,
  onReady,
}: SlideImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);

  const markDecoded = useCallback(
    (img: HTMLImageElement) => {
      const done = () => onReady?.(slideKey);
      if (typeof img.decode === "function") {
        img.decode().then(done, done);
      } else {
        done();
      }
    },
    [onReady, slideKey],
  );

  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) {
      markDecoded(img);
    }
  }, [markDecoded]);

  return (
    <Image
      ref={imgRef}
      src={cfImageUrl(slide.url, { width: 1600, quality: 85 })}
      alt={slide.title}
      fill
      preload={isFirst}
      loading={isFirst ? undefined : "eager"}
      decoding="async"
      sizes="(max-width: 1024px) 100vw, 60vw"
      className="h-full w-full object-cover object-center"
      onLoad={(e) => markDecoded(e.currentTarget)}
      onError={() => onReady?.(slideKey)}
    />
  );
}

type Props = {
  slides: HeroSlideItem[];
  activeItem: HeroSlideItem;
  activeIndex: number;
  prevIndex: number | null;
  totalSlides: number;
  onSelectIndex: (index: number) => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSlideReady?: (slideKey: string) => void;
};

export default function HeroCarousel({
  slides,
  activeItem,
  activeIndex,
  prevIndex,
  totalSlides,
  onSelectIndex,
  onPrev,
  onNext,
  onSlideReady,
}: Props) {
  const currentNumStr = (activeIndex + 1).toString().padStart(2, "0");
  const totalNumStr = totalSlides.toString().padStart(2, "0");
  const nextIndex = totalSlides > 1 ? (activeIndex + 1) % totalSlides : 0;

  const [visitedIndices, setVisitedIndices] = useState<number[]>([]);

  useEffect(() => {
    setVisitedIndices((prev) => {
      const additions: number[] = [];
      if (!prev.includes(activeIndex)) additions.push(activeIndex);
      if (totalSlides > 1 && !prev.includes(nextIndex)) {
        additions.push(nextIndex);
      }
      return additions.length > 0 ? [...prev, ...additions] : prev;
    });
  }, [activeIndex, nextIndex, totalSlides]);

  return (
    <div className="relative h-full w-full overflow-hidden select-none bg-stone-900">
      {/* Persistent, pre-decoded slide layers to eliminate mount/decode jitter */}
      {slides.map((slide, idx) => {
        const shouldRender =
          idx === activeIndex ||
          idx === prevIndex ||
          idx === nextIndex ||
          visitedIndices.includes(idx);

        if (!shouldRender) return null;

        const slideKey = getHeroSlideKey(slide, idx);
        const isActive = idx === activeIndex;
        const isPrev =
          prevIndex !== null && idx === prevIndex && prevIndex !== activeIndex;
        const isEntering = isActive && prevIndex !== null;

        const layerClass = isEntering
          ? "z-20 animate-hero-slide-enter"
          : isActive
            ? "z-20 opacity-100 scale-100"
            : isPrev
              ? "z-10 opacity-100 scale-100"
              : "z-0 opacity-0 pointer-events-none";

        return (
          <div
            key={slideKey}
            aria-hidden={!isActive}
            className={`absolute inset-0 h-full w-full transform-gpu backface-hidden ${layerClass}`}
          >
            <HeroSlideImage
              slide={slide}
              slideKey={slideKey}
              isFirst={idx === 0}
              onReady={onSlideReady}
            />
          </div>
        );
      })}

      {/* Top subtle vignette for header contrast */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-28 bg-gradient-to-b from-black/40 via-black/10 to-transparent" />

      {/* Bottom ambient gradient for text contrast */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-56 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

      {/* Left/Right Desktop Navigation Buttons */}
      {onPrev && onNext && (
        <div className="absolute inset-y-0 inset-x-0 hidden sm:flex items-center justify-between px-4 pointer-events-none z-30">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous slide"
            className="pointer-events-auto w-10 h-10 rounded-full bg-black/20 hover:bg-black/50 text-white/80 hover:text-white backdrop-blur-xs flex items-center justify-center transition-all opacity-0 hover:opacity-100 group-hover:opacity-80 focus:opacity-100 cursor-pointer"
          >
            <FiChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Next slide"
            className="pointer-events-auto w-10 h-10 rounded-full bg-black/20 hover:bg-black/50 text-white/80 hover:text-white backdrop-blur-xs flex items-center justify-center transition-all opacity-0 hover:opacity-100 group-hover:opacity-80 focus:opacity-100 cursor-pointer"
          >
            <FiChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Bottom Left Artwork Caption & Pagination Overlay */}
      <div className="absolute bottom-6 left-5 sm:bottom-10 sm:left-10 md:bottom-12 md:left-12 z-30 flex flex-col gap-1 pointer-events-auto max-w-[85%] sm:max-w-md">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={getHeroSlideKey(activeItem, activeIndex)}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <h2 className="font-serif italic text-xl sm:text-3xl lg:text-4xl text-white tracking-wide drop-shadow-md">
              {activeItem.title}
            </h2>
            {activeItem.description && (
              <p className="text-xs sm:text-sm font-sans font-light text-white/80 line-clamp-2 mt-1 drop-shadow">
                {activeItem.description}
              </p>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Pagination Dots and 01 / 08 Counter */}
        <div className="flex items-center gap-3 pt-2">
          <div className="flex items-center gap-1.5">
            {slides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={getHeroSlideKey(slide, idx)}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className="p-1 -m-1 focus:outline-none cursor-pointer"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? "w-5 sm:w-6 bg-white shadow-sm"
                        : "w-1.5 bg-white/40 hover:bg-white/70"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <span className="font-sans text-xs tracking-widest text-white/80 font-light pl-1">
            {currentNumStr} / {totalNumStr}
          </span>
        </div>
      </div>
    </div>
  );
}
