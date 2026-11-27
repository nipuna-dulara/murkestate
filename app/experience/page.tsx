"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { MediaTile } from "@/components/media-tile"
import { MediaLightbox } from "@/components/media-lightbox"
import { FOOD } from "@/lib/media"

const foodClips = FOOD.items.filter((item) => item.kind === "video")

const images = {
  hero: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_1196_SnapseedCopy-C7v278byqMRwJ3pXvIDEwqJ25sH9d9.jpg",
  sunset: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_0770-8tzaMiTXBWhiOW7Xg6YndsosFa9b4N.jpg",
  pool: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_9917%202.JPG-SuFTBvzuFQLm1tx94LnMt0vJPQMhdI.jpeg",
  bbq: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_7058-EIMmCbIwriLVLH8vMQ76qN966vyCgS.jpg",
}

const experiences = [
  {
    title: "Morning Swim",
    subtitle: "Begin with water",
    description: "Our natural swimming pool catches the first light of day. It is filled with fresh spring water, cool and refreshing, and you swim with panoramic views of the valley stretching to distant peaks.",
    image: images.pool,
  },
  {
    title: "Nature Walks",
    subtitle: "Breathe in the mountain air",
    description: "Lush greenery, beautiful natural landscapes and fresh mountain air on every side. Set out on a walk through the scenic surroundings and listen for the many birds that call these hills home.",
    image: images.sunset,
  },
  {
    title: "BBQ & Campfire",
    subtitle: "Gather around fire",
    description: "As evening comes, light the BBQ with your group and cook what you brought up the mountain. Then settle in around the campfire — the camping part of the stay, with a real bed waiting afterwards.",
    image: images.bbq,
  },
  {
    title: "Starlit Nights",
    subtitle: "Embrace the silence",
    description: "Far from city lights, the night sky reveals itself in full glory. Sit by the pond as the bungalow glows softly in the darkness, listening to the symphony of nocturnal creatures.",
    image: images.hero,
  },
]

export default function ExperiencePage() {
  const [openClip, setOpenClip] = useState<number | null>(null)

  return (
    <main className="bg-cream text-navy">
      <Navigation />

      {/* Hero */}
      <section className="relative h-[70vh] overflow-hidden">
        <Image
          src={images.pool}
          alt="Natural swimming pool at Murk Nature Resort"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center text-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="text-white"
          >
            <p className="text-sm tracking-[0.3em] uppercase mb-4 opacity-80">Experience</p>
            <h1 className="font-serif italic text-4xl md:text-6xl lg:text-7xl tracking-wide text-balance">
              A day at the estate
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Introduction */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-20">
        <div className="max-w-4xl mx-auto text-center">
          <motion.p
            className="text-lg md:text-xl text-navy/70 leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Escape the crowds for breathtaking mountain views, fresh air, lush greenery and the
            beautiful sounds of nature. Whether you&apos;re enjoying your morning coffee overlooking
            the mountains or spending an evening around the campfire, every moment is an
            opportunity to unwind.
          </motion.p>
        </div>
      </section>

      {/* Experiences */}
      {experiences.map((exp, index) => (
        <section key={exp.title} className="grid md:grid-cols-2 gap-0">
          <motion.div 
            className={`relative h-[60vh] md:h-[80vh] ${index % 2 === 1 ? "md:order-2" : ""}`}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <Image
              src={exp.image}
              alt={exp.title}
              fill
              className="object-cover"
            />
          </motion.div>
          <div className={`flex items-center px-6 md:px-12 lg:px-20 py-16 md:py-0 ${
            index % 2 === 0 ? "bg-cream" : "bg-cream-dark"
          } ${index % 2 === 1 ? "md:order-1" : ""}`}>
            <motion.div
              initial={{ opacity: 0, x: index % 2 === 0 ? 30 : -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="max-w-lg"
            >
              <p className="text-sm tracking-[0.3em] uppercase text-navy/50 mb-4">{exp.subtitle}</p>
              <h2 className="font-serif italic text-3xl md:text-4xl mb-6 text-navy">{exp.title}</h2>
              <p className="text-navy/70 leading-relaxed text-lg">{exp.description}</p>
            </motion.div>
          </div>
        </section>
      ))}

      {/* Food & fire — the table, filmed */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-20 bg-navy text-white overflow-hidden">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.25fr] gap-12 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="text-sm tracking-[0.3em] uppercase text-white/50 mb-6">Food &amp; cooking</p>
            <h2 className="font-serif italic text-3xl md:text-5xl mb-6">{FOOD.title}</h2>
            <p className="text-white/70 leading-relaxed mb-4">
              Guests are welcome to bring their own food — food is not included in the package.
              Prepare your favourite meals in our fully equipped kitchen, with gas and cooking
              facilities, enjoy a BBQ with your group, and spend a relaxing evening around the
              campfire.
            </p>
            <p className="text-white/70 leading-relaxed mb-8">
              Rather not cook? A chef is available on request — let us know when you book.
            </p>
            <Link
              href="/gallery#food"
              className="inline-block px-8 py-3 border border-white text-sm tracking-widest uppercase hover:bg-white hover:text-navy transition-colors"
            >
              More in the gallery
            </Link>
          </motion.div>

          <motion.div
            className="-mx-6 md:-mx-12 lg:mx-0"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-6 md:px-12 lg:px-0 pb-2 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {foodClips.map((clip, i) => (
                <figure
                  key={clip.src}
                  className={`w-[62%] sm:w-[40%] shrink-0 snap-center lg:w-auto ${i === 1 ? "lg:translate-y-10" : ""}`}
                >
                  <MediaTile item={clip} onOpen={() => setOpenClip(i)} />
                  <figcaption className="text-xs text-white/50 mt-3">{clip.caption}</figcaption>
                </figure>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Seasonal Activities */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <motion.p
              className="text-sm tracking-[0.3em] uppercase text-navy/50 mb-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              Experience the beauty of nature
            </motion.p>
            <motion.h2
              className="font-serif italic text-3xl md:text-5xl text-navy"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              A unique mountain-top experience
            </motion.h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { title: "Mountain Views", desc: "Breathtaking views of the surrounding mountain ranges" },
              { title: "Lush Greenery", desc: "Beautiful natural landscapes on every side" },
              { title: "Birdsong", desc: "A variety of birds and the peaceful sounds of nature" },
              { title: "Nature Walks", desc: "Scenic surroundings and opportunities to explore on foot" },
              { title: "Fresh Air", desc: "Fresh mountain air and a relaxing atmosphere" },
              { title: "Campfire Nights", desc: "A camping experience around the fire, under the stars" },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                className="p-8 bg-white border border-navy/10"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <h3 className="font-serif italic text-xl mb-3 text-navy">{item.title}</h3>
                <p className="text-navy/60 text-sm">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative h-[50vh] overflow-hidden">
        <Image
          src={images.hero}
          alt="Murk Nature Resort at night"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/60" />
        <div className="absolute inset-0 flex items-center justify-center text-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-white"
          >
            <h2 className="font-serif italic text-3xl md:text-5xl mb-6">Ready to experience Murk Nature Resort?</h2>
            <a 
              href="/reserve"
              className="inline-block px-10 py-4 bg-white text-navy text-sm tracking-widest uppercase hover:bg-cream transition-colors"
            >
              Reserve Your Stay
            </a>
          </motion.div>
        </div>
      </section>

      <MediaLightbox items={foodClips} index={openClip} onIndexChange={setOpenClip} />

      <Footer />
    </main>
  )
}
