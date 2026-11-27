"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import Link from "next/link"

import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { MediaTile } from "@/components/media-tile"
import { MediaLightbox } from "@/components/media-lightbox"
import { BUNGALOW_AT_NIGHT, STORY } from "@/lib/media"

// The viewer steps through the build, then ends on the bungalow today.
const photos = [...STORY.items, BUNGALOW_AT_NIGHT]
const finished = STORY.items[STORY.items.length - 1]
const NOW = photos.length - 1

/** The build in four parts; `from`/`to` index into STORY.items. */
const chapters = [
  { title: "The land", from: 0, to: 1 },
  { title: "Earthworks", from: 1, to: 3 },
  { title: "The water", from: 3, to: 6 },
  { title: "Coming together", from: 6, to: 10 },
]

/** Columns per chapter, so every row is full. */
const GRID: Record<number, string> = {
  1: "max-w-3xl",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-2",
}

export default function StoryPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <main className="bg-cream text-navy">
      <Navigation />

      {/* Hero — how it ended up */}
      <section className="relative h-[75vh] min-h-[480px] overflow-hidden">
        <img src={finished.src} alt={finished.alt} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 px-6 md:px-12 lg:px-20 pb-14 md:pb-20">
          <motion.div
            className="max-w-6xl mx-auto text-white"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            <p className="text-sm tracking-[0.3em] uppercase mb-4 opacity-80">Our story</p>
            <h1 className="font-serif italic text-4xl md:text-6xl lg:text-7xl text-balance max-w-3xl">
              How Murk was built
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Introduction */}
      <section className="py-20 md:py-28 px-6 md:px-12 lg:px-20">
        <motion.p
          className="max-w-3xl mx-auto text-center text-lg md:text-xl text-navy/70 leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Murk did not arrive finished. Every terrace, bank and path you see today was shaped by hand
          and machine on a bare hillside. These photographs follow it from the first clearing to the
          bungalow by the water.
        </motion.p>
      </section>

      {/* Chapters — a title, then the photos */}
      {chapters.map((chapter, c) => {
        const items = photos.slice(chapter.from, chapter.to)
        return (
          <section
            key={chapter.title}
            className={`px-6 md:px-12 lg:px-20 py-16 md:py-24 ${c % 2 === 0 ? "bg-cream-dark" : "bg-cream"}`}
          >
            <div className="max-w-6xl mx-auto">
              <motion.header
                className="flex items-baseline gap-5 border-b border-navy/15 pb-5 mb-8 md:mb-10"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <span className="font-serif italic text-4xl md:text-5xl text-navy/20 leading-none">
                  {String(c + 1).padStart(2, "0")}
                </span>
                <h2 className="font-serif italic text-3xl md:text-4xl text-navy">{chapter.title}</h2>
              </motion.header>

              <div className={`grid gap-4 md:gap-6 ${GRID[items.length]}`}>
                {items.map((item, i) => (
                  <motion.div
                    key={item.src}
                    className="aspect-[4/3]"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.6, delay: i * 0.08 }}
                  >
                    <MediaTile item={item} fill noCaption onOpen={() => setOpenIndex(chapter.from + i)} />
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )
      })}

      {/* Then and now */}
      <section className="bg-navy text-white py-20 md:py-28 px-6 md:px-12 lg:px-20">
        <div className="max-w-6xl mx-auto">
          <motion.h2
            className="font-serif italic text-3xl md:text-5xl text-center mb-12 md:mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Then, and now
          </motion.h2>
          <div className="grid md:grid-cols-2 gap-4 md:gap-6">
            {[
              { label: "Then", index: 0 },
              { label: "Now", index: NOW },
            ].map(({ label, index }, i) => (
              <motion.figure
                key={label}
                className="relative aspect-[4/3]"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
              >
                <MediaTile item={photos[index]} fill noCaption onOpen={() => setOpenIndex(index)} />
                <span className="pointer-events-none absolute top-4 left-4 bg-navy/80 px-3 py-1.5 text-xs tracking-[0.3em] uppercase">
                  {label}
                </span>
              </motion.figure>
            ))}
          </div>
          <div className="mt-14 flex flex-wrap justify-center gap-4">
            <Link
              href="/accommodation"
              className="inline-block px-8 py-3 border border-white text-sm tracking-widest uppercase hover:bg-white hover:text-navy transition-colors"
            >
              See it today
            </Link>
            <Link
              href="/reserve"
              className="inline-block px-8 py-3 bg-white text-navy text-sm tracking-widest uppercase hover:bg-cream transition-colors"
            >
              Reserve your stay
            </Link>
          </div>
        </div>
      </section>

      <MediaLightbox items={photos} index={openIndex} onIndexChange={setOpenIndex} />

      <Footer />
    </main>
  )
}
