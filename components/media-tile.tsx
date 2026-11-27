"use client"

import { Play } from "lucide-react"

import { AutoVideo } from "@/components/auto-video"
import type { MediaItem } from "@/lib/media"
import { cn } from "@/lib/utils"

interface MediaTileProps {
  item: MediaItem
  onOpen: () => void
  /** Fill the parent box instead of keeping the photo's own shape. */
  fill?: boolean
  className?: string
  /** First things on the page load straight away rather than lazily. */
  eager?: boolean
  /** Hide the caption that slides in on hover. */
  noCaption?: boolean
}

/** A clickable photo or silent clip that opens the lightbox. */
export function MediaTile({ item, onOpen, fill, className, eager, noCaption }: MediaTileProps) {
  const media = "absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open: ${item.caption}`}
      className={cn(
        "group relative block w-full overflow-hidden bg-navy/10 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy",
        fill && "h-full",
        className,
      )}
      style={fill ? undefined : { aspectRatio: `${item.width} / ${item.height}` }}
    >
      {item.kind === "video" ? (
        <AutoVideo src={item.src} poster={item.thumb} label={item.alt} className={media} />
      ) : (
        <img
          src={item.thumb}
          alt={item.alt}
          width={item.width}
          height={item.height}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className={media}
        />
      )}

      {item.kind === "video" && (
        <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/35 backdrop-blur-sm">
          <Play className="h-3.5 w-3.5 translate-x-px fill-white text-white" />
        </span>
      )}

      {!noCaption && <span className="pointer-events-none absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-black/65 via-black/25 to-transparent px-4 pt-14 pb-4 text-sm text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 md:block">
        {item.caption}
      </span>}
    </button>
  )
}
