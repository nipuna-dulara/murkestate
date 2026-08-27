"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"

interface Slide {
  type: "video" | "image"
  src: string
  poster?: string
}

interface VideoCarouselProps {
  slides: Slide[]
  interval?: number
  children?: React.ReactNode
}

export function VideoCarousel({ slides, interval = 8000, children }: VideoCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([])
  const fallbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slides.length)
  }, [slides.length])

  // Clear fallback timer whenever index changes
  useEffect(() => {
    if (fallbackTimer.current) clearTimeout(fallbackTimer.current)

    const currentSlide = slides[currentIndex]

    // For image slides use the interval directly
    if (currentSlide.type === "image") {
      fallbackTimer.current = setTimeout(goToNext, interval)
      return () => { if (fallbackTimer.current) clearTimeout(fallbackTimer.current) }
    }

    // For video slides: play and advance on ended; fallback timer in case video fails
    const video = videoRefs.current[currentIndex]
    if (video) {
      video.currentTime = 0
      video.loop = false
      video.play().catch(() => {})
      // Fallback: advance after 60s if ended event never fires
      fallbackTimer.current = setTimeout(goToNext, 60000)
    }

    return () => { if (fallbackTimer.current) clearTimeout(fallbackTimer.current) }
  }, [currentIndex, slides, interval, goToNext])

  // Pause all non-active videos
  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (video && index !== currentIndex) {
        video.pause()
        video.currentTime = 0
      }
    })
  }, [currentIndex])

  return (
    <section className="relative h-screen w-full overflow-hidden">
      {/* Slides */}
      <AnimatePresence>
        {slides.map((slide, index) => (
          index === currentIndex && (
            <motion.div
              key={index}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
            >
              {slide.type === "video" ? (
                <video
                  ref={(el) => { videoRefs.current[index] = el }}
                  src={slide.src}
                  poster={slide.poster}
                  muted
                  playsInline
                  autoPlay
                  onEnded={goToNext}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <Image
                  src={slide.src}
                  alt=""
                  fill
                  priority={index === 0}
                  className="object-cover"
                />
              )}
              <div className="absolute inset-0 bg-black/20" />
            </motion.div>
          )
        ))}
      </AnimatePresence>

      {/* Content overlay */}
      <div className="relative h-full flex flex-col items-center justify-end pb-24 text-center px-6 text-white">
        {children}
      </div>

      {/* Progress indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              index === currentIndex 
                ? "bg-white w-8" 
                : "bg-white/50 hover:bg-white/70"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  )
}
