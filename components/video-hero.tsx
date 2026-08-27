"use client"

import { useRef, useEffect, useState } from "react"
import { motion } from "framer-motion"

interface VideoHeroProps {
  videoSrc?: string
  posterSrc: string
  children: React.ReactNode
}

export function VideoHero({ videoSrc, posterSrc, children }: VideoHeroProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video || !videoSrc) return

    // Low quality video settings for instant playback
    video.preload = "auto"
    video.muted = true
    video.playsInline = true
    video.loop = true

    const handleCanPlay = () => {
      setIsLoaded(true)
      video.play().catch(() => {
        // Autoplay was prevented, that's okay - we have the poster
      })
    }

    video.addEventListener("canplay", handleCanPlay)
    
    return () => {
      video.removeEventListener("canplay", handleCanPlay)
    }
  }, [videoSrc])

  return (
    <section className="relative h-screen overflow-hidden">
      {/* Poster Image (always shown initially, fades when video loads) */}
      <motion.div
        className="absolute inset-0"
        animate={{ opacity: isLoaded ? 0 : 1 }}
        transition={{ duration: 1 }}
      >
        <img
          src={posterSrc}
          alt=""
          className="w-full h-full object-cover"
        />
      </motion.div>

      {/* Video Background */}
      {videoSrc && (
        <motion.video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          animate={{ opacity: isLoaded ? 1 : 0 }}
          transition={{ duration: 1 }}
          muted
          playsInline
          loop
          aria-hidden="true"
        >
          {/* 
            For instant playback, use:
            - Low resolution (720p or lower)
            - High compression (CRF 28-32)
            - No audio track
            - Short duration (10-30 seconds loop)
            
            Example ffmpeg command:
            ffmpeg -i input.mp4 -vf "scale=1280:-2" -c:v libx264 -crf 30 -preset fast -an -movflags +faststart output.mp4
          */}
          <source src={videoSrc} type="video/mp4" />
        </motion.video>
      )}

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/30" />

      {/* Content */}
      <div className="relative h-full flex flex-col items-center justify-center text-center px-6">
        {children}
      </div>
    </section>
  )
}

// Usage example with placeholder for when you add your video:
// <VideoHero 
//   videoSrc="/videos/murk-estate-hero.mp4"  // Add your low-res video here
//   posterSrc={images.hero}
// >
//   <YourHeroContent />
// </VideoHero>
