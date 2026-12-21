"use client";

import { useCopy } from "@/i18n/locale";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import type { Photo } from "@/data/types";

export function Gallery({
  images,
  className = "aspect-[4/3] rounded-[28px]",
  overlay,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 768px",
}: {
  images: Photo[];
  className?: string;
  overlay?: ReactNode;
  priority?: boolean;
  sizes?: string;
}) {
  const copy = useCopy();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);

  if (images.length === 0) {
    return <div className={`${className} bg-ink`} />;
  }

  return (
    <div className={`relative overflow-hidden bg-ink ${className}`}>
      <div
        className="flex h-full snap-x snap-mandatory overflow-x-auto no-scrollbar"
        onScroll={(event) => {
          const width = event.currentTarget.clientWidth || 1;
          const next = Math.abs(Math.round(event.currentTarget.scrollLeft / width));
          if (next !== index) setIndex(next);
        }}
      >
        {images.map((image, position) => (
          <button
            key={image.src}
            type="button"
            className="relative h-full w-full shrink-0 snap-center"
            onClick={() => {
              setIndex(position);
              setOpen(true);
            }}
            aria-label={copy.openPhoto(position + 1)}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority={priority && position === 0}
              className="object-cover"
              sizes={sizes}
            />
          </button>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/40" />
      {overlay}
      {images.length > 6 ? (
        <div className="pointer-events-none absolute bottom-3 end-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold tabular-nums text-white">
          {index + 1} / {images.length}
        </div>
      ) : images.length > 1 ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
          {images.map((image, dot) => (
            <span
              key={image.src}
              className={`h-1.5 rounded-full bg-white transition-all ${dot === index ? "w-5" : "w-1.5 opacity-50"}`}
            />
          ))}
        </div>
      ) : null}
      {open ? <Lightbox images={images} start={index} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}

export function Lightbox({ images, start, onClose }: { images: Photo[]; start: number; onClose: () => void }) {
  const copy = useCopy();
  const [index, setIndex] = useState(start);
  const current = images[index] ?? images[0];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") setIndex((value) => (value + 1) % images.length);
      if (event.key === "ArrowLeft") setIndex((value) => (value - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [images.length, onClose]);

  if (!current) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black text-white" role="dialog" aria-modal="true">
      <div className="flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
        <p className="text-sm tabular-nums">
          {index + 1} / {images.length}
        </p>
        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-full bg-white/10"
          onClick={onClose}
          aria-label={copy.close}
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
              aria-label={copy.previousPhoto}
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 backdrop-blur-md"
              onClick={() => setIndex((value) => (value + 1) % images.length)}
              aria-label={copy.nextPhoto}
            >
              <ChevronRight />
            </button>
          </>
        ) : null}
      </div>
      <div className="space-y-1 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]" dir="ltr">
        <p className="text-sm">{current.alt}</p>
        <p className="text-xs text-white/60">{current.credit}</p>
        <a className="text-xs underline" href={current.sourceUrl} target="_blank" rel="noreferrer">
          {copy.photoSource}
        </a>
      </div>
    </div>
  );
}

/** A labelled photo tile that opens the full photo when tapped. */
export function PhotoTile({
  photo,
  label,
  className = "aspect-[4/3] rounded-[22px]",
  sizes = "(max-width: 768px) 50vw, 360px",
}: {
  photo: Photo;
  label?: string;
  className?: string;
  sizes?: string;
}) {
  const copy = useCopy();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label ?? copy.openPhoto(1)}
        className={`group relative block w-full overflow-hidden bg-ink text-start ${className}`}
      >
        <Image src={photo.src} alt={photo.alt} fill className="object-cover transition duration-500 group-hover:scale-[1.04]" sizes={sizes} />
        {label ? (
          <>
            <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 p-2.5 text-[13px] font-semibold leading-tight text-white">{label}</span>
          </>
        ) : null}
      </button>
      {open ? <Lightbox images={[photo]} start={0} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
