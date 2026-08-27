"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { VideoCarousel } from "@/components/video-carousel"

const images = {
  hero: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_1196_SnapseedCopy-C7v278byqMRwJ3pXvIDEwqJ25sH9d9.jpg",
  pool: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_9917%202.JPG-SuFTBvzuFQLm1tx94LnMt0vJPQMhdI.jpeg",
  sunset: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_0770-8tzaMiTXBWhiOW7Xg6YndsosFa9b4N.jpg",
  bbq: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_7058-EIMmCbIwriLVLH8vMQ76qN966vyCgS.jpg",
  tea: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_0656.MOV-9aXo2n7l8qjLh3sH8Zt9mN7r0uQpXo.jpg",
}

const heroSlides = [
  { type: "video" as const, src: "/videos/IMG_0656.mp4" },

  // { type: "video" as const, src: "/videos/IMG_0051.mp4" },
  { type: "video" as const, src: "/videos/IMG_0086.mp4" },
  { type: "video" as const, src: "/videos/IMG_0087.mp4" },
  { type: "video" as const, src: "/videos/IMG_0698.mp4" },
]

export default function Home() {
  return (
    <main className="bg-cream text-navy">
      <Navigation />

      {/* Hero Video Carousel */}
      <VideoCarousel slides={heroSlides} interval={6000}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="text-left absolute bottom-24 left-6 md:left-12 lg:left-20"
        >
          <p className="text-sm tracking-widest uppercase mb-2 opacity-80">
            Plan Your Escape
          </p>
          <p className="text-sm md:text-base max-w-xs opacity-90">
            Discover the highlands in bloom
          </p>
        </motion.div>
      </VideoCarousel>

      {/* Split Section - Wild within reach style */}
      <section className="relative min-h-[80vh] flex flex-col lg:flex-row">
        {/* Left Image */}
        <div className="lg:w-1/2 h-[50vh] lg:h-auto relative">
          <Image
            src={images.hero}
            alt="Murk Estate villa at night with reflection"
            fill
            className="object-cover"
          />
        </div>
        
        {/* Right Content with sunset background */}
        <div className="lg:w-1/2 relative flex items-center justify-center p-8 lg:p-16 min-h-[50vh]">
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${images.sunset})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
          <motion.div 
            className="relative z-10 text-white max-w-md"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="font-serif italic text-3xl md:text-4xl lg:text-5xl mb-6 leading-tight">
              Wild within reach
            </h2>
            <p className="text-base md:text-lg leading-relaxed mb-8 opacity-90">
              In the highlands of Sri Lanka, far from your everyday, Murk Estate is closer than you think.
            </p>
            <Link 
              href="/accommodation#getting-here"
              className="inline-block px-6 py-3 bg-navy text-white hover:bg-navy/90 transition-colors text-sm tracking-wide"
            >
              Find Your Way Here
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Cream Section - All-Inclusive */}
      <section className="bg-cream py-20 md:py-32 px-6 text-center">
        <motion.div 
          className="max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="font-serif italic text-navy text-3xl md:text-4xl lg:text-5xl mb-6">
            All-Inclusive Hospitality
          </h2>
          <p className="text-navy/70 text-base md:text-lg leading-relaxed mb-8">
            Panoramic mountain views await in our heritage rooms, which include full-board services and curated experiences that connect you to the land.
          </p>
          <Link 
            href="/accommodation"
            className="inline-block px-6 py-3 border border-navy text-navy hover:bg-navy hover:text-white transition-all text-sm tracking-wide"
          >
            See rates & inclusions
          </Link>
        </motion.div>
      </section>

      {/* Two Column Images */}
      <section className="grid md:grid-cols-2">
        <div className="relative h-[60vh] md:h-[80vh]">
          <Image
            src={images.pool}
            alt="Natural swimming pool with mountain views"
            fill
            className="object-cover"
          />
        </div>
        <div className="relative h-[60vh] md:h-[80vh]">
          <Image
            src={images.bbq}
            alt="Evening BBQ under the trees"
            fill
            className="object-cover"
          />
        </div>
      </section>

      {/* Nature & Culture Section */}
      <section className="bg-cream-dark py-20 md:py-32 px-6 text-center">
        <motion.div 
          className="max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="font-serif italic text-navy text-3xl md:text-4xl lg:text-5xl mb-6">
            Where nature and culture meet
          </h2>
          <p className="text-navy/70 text-base md:text-lg leading-relaxed mb-8">
            Blending modern comforts with Sri Lankan traditions, every moment tells a story of the farmers, foragers, and artisans who share their heritage with us.
          </p>
          <Link 
            href="/experience"
            className="inline-block px-6 py-3 border border-navy text-navy hover:bg-navy hover:text-white transition-all text-sm tracking-wide"
          >
            Discover Food & Drink
          </Link>
        </motion.div>
      </section>

      {/* Horizontal Scrolling Gallery */}
      <section className="py-4 overflow-hidden">
        <div className="flex gap-4 animate-scroll">
          {[images.hero, images.pool, images.sunset, images.bbq, images.hero].map((src, i) => (
            <div key={i} className="relative w-72 h-48 flex-shrink-0">
              <Image
                src={src}
                alt=""
                fill
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </section>

      {/* A Day at Murk Estate - Storytelling */}
      <section className="bg-navy text-white py-20 md:py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <p className="text-sm tracking-widest uppercase mb-4 opacity-70">The Rhythm of the Day</p>
            <h2 className="font-serif italic text-3xl md:text-4xl lg:text-5xl">
              A Day at the Estate
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
            {[
              {
                time: "Dawn",
                title: "Morning Mist",
                description: "Wake to birdsong and misty mountain views. Fresh Ceylon tea awaits on your verandah."
              },
              {
                time: "Morning",
                title: "Explore",
                description: "Wander through spice gardens or take a guided nature walk through the surrounding forest."
              },
              {
                time: "Afternoon",
                title: "Refresh",
                description: "Cool off in our natural spring pool with endless views of the highland valleys."
              },
              {
                time: "Evening",
                title: "Gather",
                description: "Watch the sunset paint the mountains gold while local cuisine sizzles on the open fire."
              }
            ].map((item, index) => (
              <motion.div 
                key={item.time}
                className="text-center"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <p className="text-xs tracking-widest uppercase opacity-60 mb-2">{item.time}</p>
                <h3 className="font-serif italic text-xl md:text-2xl mb-3">{item.title}</h3>
                <p className="text-sm opacity-80 leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>

          <motion.div 
            className="text-center mt-16"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <Link 
              href="/experience"
              className="inline-block px-6 py-3 border border-white text-white hover:bg-white hover:text-navy transition-all text-sm tracking-wide"
            >
              Explore Experiences
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Full Width Image with CTA */}
      <section className="relative h-[70vh]">
        <Image
          src={images.sunset}
          alt="Sunset over the mountains at Murk Estate"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <motion.div 
          className="absolute bottom-12 left-6 md:left-12 lg:left-20 text-white"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <p className="text-sm tracking-widest uppercase mb-2 opacity-80">Begin Your Journey</p>
          <Link 
            href="/reserve"
            className="inline-block px-6 py-3 bg-white text-navy hover:bg-cream transition-colors text-sm tracking-wide"
          >
            Reserve Your Stay
          </Link>
        </motion.div>
      </section>

      <Footer />
    </main>
  )
}
