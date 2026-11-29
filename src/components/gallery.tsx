"use client";

import { useCopy } from "@/i18n/locale";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import type { GalleryImage } from "@/data/types";

export function Gallery({
  images,
  className = "aspect-[4/3] rounded-[28px]",
  overlay,
}: {
  images: GalleryImage[];
  className?: string;
  overlay?: ReactNode;
}) {
  const copy = useCopy();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const current = images[index];

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "ArrowRight") setIndex((value) => (value + 1) % images.length);
      if (event.key === "ArrowLeft") setIndex((value) => (value - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, images.length]);

  if (!current) {
    return <div className={`${className} bg-ink`} />;
  }

  return (
    <div className={`relative overflow-hidden bg-ink ${className}`}>
      <div
        className="flex h-full snap-x snap-mandatory overflow-x-auto no-scrollbar"
        onScroll={(event) => {
          const width = event.currentTarget.clientWidth || 1;
          const next = Math.round(event.currentTarget.scrollLeft / width);
          if (next !== index) setIndex(next);
        }}
      >
        {images.map((image, position) => (
          <button
            key={image.src}
            type="button"
            className="relative h-full w-full shrink-0 snap-center"
            onClick={() => setOpen(true)}
            aria-label={copy.openPhoto(position + 1)}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority={position === 0}
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
            />
          </button>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/30" />
      {overlay}
      {images.length > 1 ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-12 flex justify-center gap-1.5">
          {images.map((image, dot) => (
            <span
              key={image.src}
              className={`h-1.5 rounded-full bg-white transition-all ${dot === index ? "w-5" : "w-1.5 opacity-50"}`}
            />
          ))}
        </div>
      ) : null}
      {open ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-black text-white" role="dialog" aria-modal="true">
          <div className="flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
            <p className="text-sm tabular-nums">
              {index + 1} / {images.length}
            </p>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-full bg-white/10"
              onClick={() => setOpen(false)}
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>
          <div className="relative flex-1">
            <Image src={current.src} alt={current.alt} fill className="object-contain" sizes="100vw" />
            {images.length > 1 ? (
              <>
                <button
                  type="button"
                  className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 backdrop-blur-md"
                  onClick={() => setIndex((value) => (value - 1 + images.length) % images.length)}
                  aria-label="Previous photo"
                >
                  <ChevronLeft />
                </button>
                <button
                  type="button"
                  className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 backdrop-blur-md"
                  onClick={() => setIndex((value) => (value + 1) % images.length)}
                  aria-label="Next photo"
                >
                  <ChevronRight />
                </button>
              </>
            ) : null}
          </div>
          <div className="space-y-1 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <p className="text-sm">{current.alt}</p>
            <p className="text-xs text-white/60">{current.credit}</p>
            <a className="text-xs underline" href={current.sourceUrl} target="_blank" rel="noreferrer">
              Source
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function Filmstrip({ images }: { images: GalleryImage[] }) {
  if (images.length === 0) return null;
  return (
    <div className="-mx-5 flex gap-2 overflow-x-auto px-5 no-scrollbar md:mx-0 md:px-0">
      {images.map((image) => (
        <div key={image.src} className="relative h-24 w-32 shrink-0 overflow-hidden rounded-2xl">
          <Image src={image.src} alt={image.alt} fill className="object-cover" sizes="128px" />
        </div>
      ))}
    </div>
  );
}
