"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { Compass, Flame, Heart, Users } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { VideoCarousel } from "@/components/video-carousel"
import { SettingsProvider, useRates } from "@/components/settings-provider"
import { CONTACT, formatMoney } from "@/lib/booking-config"
import { plural } from "@/lib/bookings"
import { BUNGALOW_AT_NIGHT, DORMITORY, GROUNDS, GARDEN_ROOM, MOUNTAIN_VIEW_ROOM, SHARED_SPACES, STORY } from "@/lib/media"

const images = {
  hero: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_1196_SnapseedCopy-C7v278byqMRwJ3pXvIDEwqJ25sH9d9.jpg",
  pool: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_9917%202.JPG-SuFTBvzuFQLm1tx94LnMt0vJPQMhdI.jpeg",
  sunset: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_0770-8tzaMiTXBWhiOW7Xg6YndsosFa9b4N.jpg",
  bbq: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_7058-EIMmCbIwriLVLH8vMQ76qN966vyCgS.jpg",
  tea: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_0656.MOV-9aXo2n7l8qjLh3sH8Zt9mN7r0uQpXo.jpg",
}

/** A taste of the gallery, drifting past. */
const strip = [
  MOUNTAIN_VIEW_ROOM.items[0],
  SHARED_SPACES.items[1],
  DORMITORY.items[1],
  GARDEN_ROOM.items[1],
  SHARED_SPACES.items[0],
  GROUNDS.items[1],
  MOUNTAIN_VIEW_ROOM.items[2],
  DORMITORY.items[0],
  SHARED_SPACES.items[2],
  GARDEN_ROOM.items[0],
]

const perfectFor = [
  { icon: Heart, title: "Families", desc: "Room for everyone, and the whole place to yourselves" },
  { icon: Users, title: "Groups of friends", desc: "Two bedrooms, a dormitory, a BBQ and a campfire" },
  { icon: Flame, title: "Nature & camping lovers", desc: "Birdsong, fresh air and nights around the fire" },
  { icon: Compass, title: "Privacy & adventure", desc: "A secluded bungalow at the end of a mountain trail" },
]

const comeExperience = [
  "Breathe in the fresh mountain air.",
  "Enjoy a refreshing dip in the natural spring-water pool.",
  "Take in the breathtaking mountain views.",
  "Listen to the birds and enjoy the tranquillity of nature.",
  "Gather around the campfire and create unforgettable memories.",
]

/** Live from the rate card, so the home page never quotes a stale price. */
function PackagePrice() {
  const rates = useRates()
  return (
    <div className="inline-block border-y border-navy/20 px-8 py-6 mb-10">
      <p className="text-xs tracking-[0.3em] uppercase text-navy/50 mb-2">Special package price</p>
      <p className="font-serif text-4xl md:text-5xl text-navy">{formatMoney(rates.perNight)}</p>
      <p className="text-navy/70 mt-1">per night, for up to {plural(rates.includedGuests, "guest")}</p>
    </div>
  )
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
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="absolute bottom-20 md:bottom-24 left-6 md:left-12 lg:left-20 text-left font-serif italic text-xl md:text-2xl max-w-[16rem] md:max-w-none leading-snug [text-shadow:0_1px_12px_rgba(0,0,0,0.5)]"
        >
          Your private mountain-top escape
        </motion.h1>
      </VideoCarousel>

      {/* Split Section - Wild within reach style */}
      <section className="relative min-h-[80vh] flex flex-col lg:flex-row">
        {/* Left Image */}
        <div className="lg:w-1/2 h-[50vh] lg:h-auto relative">
          <Image
            src={images.hero}
            alt="Murk Nature Resort bungalow at night, reflected in the pond"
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
              Located approximately 2 hours&apos; drive from Colombo, Murk Nature Resort is the perfect
              destination for a relaxing escape from city life.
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

      {/* Cream Section - Your private getaway */}
      <section className="bg-cream py-20 md:py-32 px-6 text-center">
        <motion.div 
          className="max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="font-serif italic text-navy text-3xl md:text-4xl lg:text-5xl mb-6">
            Your private getaway
          </h2>
          <p className="text-navy/70 text-base md:text-lg leading-relaxed mb-10">
            Escape the crowds and enjoy a peaceful getaway surrounded by breathtaking mountain views,
            fresh air, lush greenery and the beautiful sounds of nature. Two bedrooms with attached
            bathrooms, a dormitory, a natural spring-water pool, a fully equipped kitchen, BBQ and a
            campfire — a secluded bungalow that is yours alone.
          </p>
          <SettingsProvider>
            <PackagePrice />
          </SettingsProvider>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/accommodation"
              className="inline-block px-6 py-3 border border-navy text-navy hover:bg-navy hover:text-white transition-all text-sm tracking-wide"
            >
              See what&apos;s included
            </Link>
            <Link
              href="/reserve"
              className="inline-block px-6 py-3 bg-navy text-white hover:bg-navy/90 transition-colors text-sm tracking-wide"
            >
              Check availability
            </Link>
          </div>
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

      {/* Come experience nature */}
      <section className="bg-cream-dark py-20 md:py-32 px-6 text-center">
        <motion.div 
          className="max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="font-serif italic text-navy text-3xl md:text-4xl lg:text-5xl mb-6">
            Come experience nature
          </h2>
          <ul className="font-serif italic text-navy/75 text-lg md:text-xl leading-relaxed space-y-2 mb-10">
            {comeExperience.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <Link 
            href="/experience"
            className="inline-block px-6 py-3 border border-navy text-navy hover:bg-navy hover:text-white transition-all text-sm tracking-wide"
          >
            Explore experiences
          </Link>
        </motion.div>
      </section>

      {/* Horizontal Scrolling Gallery */}
      <section className="py-4 overflow-hidden">
        {/* The set is drawn twice and slid by half, so the loop has no seam */}
        <Link href="/gallery" aria-label="Open the gallery" className="flex w-max animate-scroll [animation-duration:70s]">
          {[...strip, ...strip].map((item, i) => (
            <div
              key={i}
              className="relative h-56 md:h-72 shrink-0 pr-4"
              style={{ aspectRatio: `${item.width} / ${item.height}` }}
            >
              <img
                src={item.thumb}
                alt={i < strip.length ? item.alt : ""}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </Link>
      </section>

      {/* Perfect for */}
      <section className="bg-cream py-20 md:py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <p className="text-sm tracking-widest uppercase mb-4 text-navy/50">Perfect for</p>
            <h2 className="font-serif italic text-navy text-3xl md:text-4xl lg:text-5xl">
              Whoever you bring along
            </h2>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-navy/10 border border-navy/10">
            {perfectFor.map(({ icon: Icon, title, desc }, index) => (
              <motion.div
                key={title}
                className="bg-cream p-8 text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.08 }}
              >
                <Icon className="w-6 h-6 mx-auto mb-5 text-navy/70" strokeWidth={1.5} />
                <h3 className="font-serif italic text-xl text-navy mb-2">{title}</h3>
                <p className="text-sm text-navy/60 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Our story — then and now */}
      <section className="bg-cream-dark py-20 md:py-28 px-6 md:px-12 lg:px-20">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <p className="text-sm tracking-widest uppercase mb-4 text-navy/50">Our story</p>
            <h2 className="font-serif italic text-navy text-3xl md:text-4xl lg:text-5xl mb-6">
              Built from a bare hillside
            </h2>
            <p className="text-navy/70 text-base md:text-lg leading-relaxed mb-8">
              Murk began as open grassland on the ridge. Terraces were cut, the pond was dug and
              filled, and the bungalow rose beside the water. See how it came together.
            </p>
            <Link
              href="/story"
              className="inline-block px-6 py-3 border border-navy text-navy hover:bg-navy hover:text-white transition-all text-sm tracking-wide"
            >
              Read our story
            </Link>
          </motion.div>
          <Link href="/story" aria-label="Read our story" className="grid grid-cols-2 gap-3 md:gap-4 group">
            {[
              { label: "Then", item: STORY.items[0], focus: "50% 50%" },
              // The house sits left of centre in this wide night shot.
              { label: "Now", item: BUNGALOW_AT_NIGHT, focus: "43% 50%" },
            ].map(({ label, item, focus }, i) => (
              <motion.div
                key={label}
                className={`relative aspect-[3/4] overflow-hidden ${i === 1 ? "mt-10 md:mt-16" : ""}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.15 }}
              >
                <img
                  src={item.thumb}
                  alt={item.alt}
                  loading="lazy"
                  style={{ objectPosition: focus }}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-[1.04]"
                />
                <span className="absolute top-3 left-3 bg-navy/80 text-white px-3 py-1.5 text-xs tracking-[0.3em] uppercase">
                  {label}
                </span>
              </motion.div>
            ))}
          </Link>
        </div>
      </section>

      {/* A Day at Murk Nature Resort - Storytelling */}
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
              A Day at the Resort
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
            {[
              {
                time: "Dawn",
                title: "Morning Mist",
                description: "Wake to birdsong and misty mountain views, and enjoy your morning coffee overlooking the mountains."
              },
              {
                time: "Morning",
                title: "Explore",
                description: "Set out on a nature walk through lush greenery, with birds calling all around."
              },
              {
                time: "Afternoon",
                title: "Refresh",
                description: "Take a refreshing dip in the natural spring-water pool, with endless views of the valleys."
              },
              {
                time: "Evening",
                title: "Gather",
                description: "Watch the sunset paint the mountains gold, fire up the BBQ and gather around the campfire."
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
          alt="Sunset over the mountains at Murk Nature Resort"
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
          <p className="mt-4 text-sm opacity-90">
            Reservations &amp; inquiries:{" "}
            <a href={`tel:+${CONTACT.whatsapp}`} className="underline underline-offset-4">
              {CONTACT.phone}
            </a>
          </p>
        </motion.div>
      </section>

      <Footer />
    </main>
  )
}
