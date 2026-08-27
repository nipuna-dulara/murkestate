"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import { X, ChevronLeft, ChevronRight } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"

const images = [
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_1196_SnapseedCopy-C7v278byqMRwJ3pXvIDEwqJ25sH9d9.jpg",
    alt: "Murk Estate colonial villa at night",
    caption: "The estate glows softly in the darkness",
    category: "estate",
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_9917%202.JPG-SuFTBvzuFQLm1tx94LnMt0vJPQMhdI.jpeg",
    alt: "Natural swimming pool with mountain views",
    caption: "Mountain-fed waters, endless horizons",
    category: "grounds",
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_0770-8tzaMiTXBWhiOW7Xg6YndsosFa9b4N.jpg",
    alt: "Sunset over the mountains",
    caption: "Each sunset paints a new masterpiece",
    category: "views",
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_7058-EIMmCbIwriLVLH8vMQ76qN966vyCgS.jpg",
    alt: "Evening BBQ",
    caption: "Feasts prepared over open flame",
    category: "dining",
  },
]

const categories = ["all", "estate", "grounds", "views", "dining"]

export default function GalleryPage() {
  const [selectedImage, setSelectedImage] = useState<number | null>(null)
  const [filter, setFilter] = useState("all")

  const filteredImages = filter === "all" 
    ? images 
    : images.filter(img => img.category === filter)

  const nextImage = () => {
    if (selectedImage !== null) {
      setSelectedImage((selectedImage + 1) % filteredImages.length)
    }
  }

  const prevImage = () => {
    if (selectedImage !== null) {
      setSelectedImage((selectedImage - 1 + filteredImages.length) % filteredImages.length)
    }
  }

  return (
    <main className="bg-cream text-navy min-h-screen">
      <Navigation />

      {/* Hero */}
      <section className="pt-32 pb-16 px-6 md:px-12 lg:px-20">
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
            A glimpse into life at Murk Estate
          </motion.p>
        </div>
      </section>

      {/* Filter */}
      <section className="px-6 md:px-12 lg:px-20 pb-12">
        <div className="flex items-center justify-center gap-6 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`text-sm tracking-widest uppercase transition-colors ${
                filter === cat 
                  ? "text-navy border-b border-navy" 
                  : "text-navy/50 hover:text-navy"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="px-6 md:px-12 lg:px-20 pb-24">
        <motion.div 
          className="grid md:grid-cols-2 gap-4"
          layout
        >
          {filteredImages.map((img, index) => (
            <motion.div
              key={img.src}
              className="relative aspect-[4/3] cursor-pointer overflow-hidden group"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => setSelectedImage(index)}
              layout
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                <p className="text-foreground text-sm">{img.caption}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImage !== null && (
          <motion.div
            className="fixed inset-0 z-50 bg-navy/95 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
          >
            <button
              className="absolute top-6 right-6 text-white hover:text-cream transition-colors"
              onClick={() => setSelectedImage(null)}
              aria-label="Close"
            >
              <X className="w-8 h-8" />
            </button>
            
            <button
              className="absolute left-6 top-1/2 -translate-y-1/2 text-white hover:text-cream transition-colors"
              onClick={(e) => { e.stopPropagation(); prevImage() }}
              aria-label="Previous image"
            >
              <ChevronLeft className="w-10 h-10" />
            </button>
            
            <button
              className="absolute right-6 top-1/2 -translate-y-1/2 text-white hover:text-cream transition-colors"
              onClick={(e) => { e.stopPropagation(); nextImage() }}
              aria-label="Next image"
            >
              <ChevronRight className="w-10 h-10" />
            </button>

            <motion.div
              key={selectedImage}
              className="relative w-full h-full max-w-5xl max-h-[80vh] mx-12"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={filteredImages[selectedImage].src}
                alt={filteredImages[selectedImage].alt}
                fill
                className="object-contain"
              />
              <p className="absolute bottom-0 left-0 right-0 text-center py-4 text-white/80">
                {filteredImages[selectedImage].caption}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </main>
  )
}
