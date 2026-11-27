"use client"

import { useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, ChevronLeft, ChevronRight } from "lucide-react"

import type { MediaItem } from "@/lib/media"

interface MediaLightboxProps {
  items: MediaItem[]
  /** Open item, or null when closed. */
  index: number | null
  onIndexChange: (index: number | null) => void
}

/** Full-screen viewer for photos and clips: arrows, swipe, Escape to close. */
export function MediaLightbox({ items, index, onIndexChange }: MediaLightboxProps) {
  const open = index !== null && items.length > 0
  const item = open ? items[index] : null

  const step = (by: number) => {
    if (index !== null) onIndexChange((index + by + items.length) % items.length)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onIndexChange(null)
      if (e.key === "ArrowRight") step(1)
      if (e.key === "ArrowLeft") step(-1)
    }
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener("keydown", onKey)
    }
  })

  // Warm the neighbours so stepping through feels instant.
  useEffect(() => {
    if (index === null) return
    for (const n of [index + 1, index - 1]) {
      const next = items[(n + items.length) % items.length]
      if (next?.kind === "image") new Image().src = next.src
    }
  }, [index, items])

  return (
    <AnimatePresence>
      {item && index !== null && (
        <motion.div
          className="fixed inset-0 z-[60] flex flex-col bg-navy/[0.97] text-white"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => onIndexChange(null)}
        >
          <div className="flex items-center justify-between px-6 py-4 text-sm tracking-widest text-white/60">
            <span>
              {index + 1} / {items.length}
            </span>
            <button
              className="text-white transition-opacity hover:opacity-70"
              onClick={() => onIndexChange(null)}
              aria-label="Close"
            >
              <X className="h-7 w-7" />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 md:px-20">
            <motion.div
              key={item.src}
              className="relative flex h-full w-full items-center justify-center"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              drag={item.kind === "image" ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.4}
              onDragEnd={(_, info) => {
                if (info.offset.x < -80) step(1)
                else if (info.offset.x > 80) step(-1)
              }}
            >
              {item.kind === "video" ? (
                <video
                  src={item.src}
                  poster={item.thumb}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-full max-w-full shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <img
                  src={item.src}
                  alt={item.alt}
                  draggable={false}
                  className="max-h-full max-w-full object-contain shadow-2xl select-none"
                  style={{ backgroundImage: `url(${item.thumb})`, backgroundSize: "cover", aspectRatio: `${item.width} / ${item.height}` }}
                  onClick={(e) => e.stopPropagation()}
                />
              )}
            </motion.div>

            {items.length > 1 && (
              <>
                <button
                  className="absolute left-2 top-1/2 hidden -translate-y-1/2 p-2 text-white/80 transition-colors hover:text-white md:block"
                  onClick={(e) => { e.stopPropagation(); step(-1) }}
                  aria-label="Previous"
                >
                  <ChevronLeft className="h-10 w-10" />
                </button>
                <button
                  className="absolute right-2 top-1/2 hidden -translate-y-1/2 p-2 text-white/80 transition-colors hover:text-white md:block"
                  onClick={(e) => { e.stopPropagation(); step(1) }}
                  aria-label="Next"
                >
                  <ChevronRight className="h-10 w-10" />
                </button>
              </>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 px-6 py-5" onClick={(e) => e.stopPropagation()}>
            <button
              className="p-1 text-white/80 md:invisible"
              onClick={() => step(-1)}
              aria-label="Previous"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <p className="font-serif italic text-center text-base text-white/85 md:text-lg">{item.caption}</p>
            <button
              className="p-1 text-white/80 md:invisible"
              onClick={() => step(1)}
              aria-label="Next"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
