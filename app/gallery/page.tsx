"use client"

import { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { MediaTile } from "@/components/media-tile"
import { MediaLightbox } from "@/components/media-lightbox"
import { GALLERY } from "@/lib/media"

const ALL = "all"
const allItems = GALLERY.flatMap((group) => group.items)
const photoCount = allItems.filter((item) => item.kind === "image").length
const filmCount = allItems.length - photoCount

export default function GalleryPage() {
  const [filter, setFilter] = useState(ALL)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const galleryTop = useRef<HTMLDivElement>(null)

  // Links like /gallery#food open on that section.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (GALLERY.some((group) => group.id === id)) setFilter(id)
  }, [])

  const groups = filter === ALL ? GALLERY : GALLERY.filter((group) => group.id === filter)

  // The lightbox steps through everything currently shown, across sections.
  const visibleItems = groups.flatMap((group) => group.items)
  const offsets = groups.map((_, g) => groups.slice(0, g).reduce((n, group) => n + group.items.length, 0))

  const choose = (id: string) => {
    setFilter(id)
    const top = galleryTop.current
    if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <main className="bg-cream text-navy min-h-screen">
      <Navigation />

      {/* Hero */}
      <section className="pt-32 pb-12 md:pb-16 px-6 md:px-12 lg:px-20">
        <div className="max-w-4xl mx-auto text-center">
          <motion.p
            className="text-sm tracking-[0.3em] uppercase text-navy/50 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Gallery
          </motion.p>
          <motion.h1
            className="font-serif italic text-4xl md:text-6xl mb-6 text-navy"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            Moments captured
          </motion.h1>
          <motion.p
            className="text-lg text-navy/70"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            The rooms, the table and the road up — a glimpse into life at Murk Nature Resort
          </motion.p>
          <motion.p
            className="mt-4 text-xs tracking-[0.25em] uppercase text-navy/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
          >
            {photoCount} photographs · {filmCount} films
          </motion.p>
        </div>
      </section>

      {/* Filter — sticks under the nav, scrolls sideways on phones */}
      <div ref={galleryTop} className="scroll-mt-[60px] md:scroll-mt-16" />
      <nav
        aria-label="Gallery sections"
        className="sticky top-[60px] md:top-16 z-30 bg-cream/90 backdrop-blur-md border-y border-navy/10"
      >
        <div className="flex gap-7 overflow-x-auto px-6 md:px-12 lg:px-20 md:justify-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[{ id: ALL, label: "All" }, ...GALLERY].map((option) => (
            <button
              key={option.id}
              onClick={() => choose(option.id)}
              aria-pressed={filter === option.id}
              className={`shrink-0 py-4 text-xs md:text-sm tracking-widest uppercase whitespace-nowrap border-b transition-colors ${
                filter === option.id
                  ? "text-navy border-navy"
                  : "text-navy/50 border-transparent hover:text-navy"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Sections */}
      <div className="pb-16">
        {groups.map((group, groupIndex) => (
          <section
            key={group.id}
            id={group.id}
            className="px-4 md:px-12 lg:px-20 pt-14 md:pt-20 pb-6"
          >
            <div className="max-w-7xl mx-auto">
              <motion.header
                className="grid md:grid-cols-[1fr_1.4fr] gap-3 md:gap-16 items-end mb-8 md:mb-12 px-2 md:px-0"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
              >
                <div>
                  <p className="text-xs tracking-[0.3em] uppercase text-navy/50 mb-3">{group.eyebrow}</p>
                  <h2 className="font-serif italic text-3xl md:text-5xl text-navy">{group.title}</h2>
                </div>
                <p className="text-navy/70 leading-relaxed md:text-lg md:pb-1">{group.blurb}</p>
              </motion.header>

              <div className="columns-2 lg:columns-3 gap-3 md:gap-5">
                {group.items.map((item, i) => (
                  <motion.div
                    key={item.src}
                    className="mb-3 md:mb-5 break-inside-avoid"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.6, delay: (i % 3) * 0.08 }}
                  >
                    <MediaTile
                      item={item}
                      eager={groupIndex === 0 && i < 3}
                      onOpen={() => setOpenIndex(offsets[groupIndex] + i)}
                    />
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>

      <MediaLightbox items={visibleItems} index={openIndex} onIndexChange={setOpenIndex} />

      <Footer />
    </main>
  )
}
