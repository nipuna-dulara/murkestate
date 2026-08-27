"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"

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
    description: "Our natural pool, carved into the hillside, catches the first light of day. Fed by mountain springs, the water is cool and refreshing. Swim with panoramic views of the valley stretching to distant peaks.",
    image: images.pool,
  },
  {
    title: "Garden Walks",
    subtitle: "Connect with the land",
    description: "Wander through acres of cultivated gardens where spices, tropical fruits, and medicinal herbs grow. Our gardener shares knowledge passed down through generations about traditional Sri Lankan agriculture.",
    image: images.sunset,
  },
  {
    title: "Outdoor Feasts",
    subtitle: "Gather around fire",
    description: "As evening approaches, we prepare meals over open flames using produce from our gardens and locally sourced ingredients. Each dish tells a story of this land and its people.",
    image: images.bbq,
  },
  {
    title: "Starlit Nights",
    subtitle: "Embrace the silence",
    description: "Far from city lights, the night sky reveals itself in full glory. Sit by the pond as the estate glows softly in the darkness, listening to the symphony of nocturnal creatures.",
    image: images.hero,
  },
]

export default function ExperiencePage() {
  return (
    <main className="bg-cream text-navy">
      <Navigation />

      {/* Hero */}
      <section className="relative h-[70vh] overflow-hidden">
        <Image
          src={images.pool}
          alt="Natural swimming pool at Murk Estate"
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
            At Murk Estate, we don&apos;t offer a list of amenities. We offer moments. 
            The cool embrace of mountain-fed water at dawn. The scent of spices drifting 
            from the garden. The crackling warmth of an evening fire. Here, each day 
            unfolds as a journey through the rhythms of nature and the traditions of this land.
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
              Seasonal
            </motion.p>
            <motion.h2
              className="font-serif italic text-3xl md:text-5xl text-navy"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              Every season has its gifts
            </motion.h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { title: "Tea Plantation Tours", desc: "Visit nearby estates to learn the art of Ceylon tea production" },
              { title: "Bird Watching", desc: "Over 200 species of birds call this region home" },
              { title: "Village Walks", desc: "Explore traditional villages and meet local artisans" },
              { title: "Waterfall Treks", desc: "Discover hidden cascades in the surrounding hills" },
              { title: "Cooking Classes", desc: "Learn to prepare authentic Sri Lankan cuisine" },
              { title: "Meditation & Yoga", desc: "Begin your day with guided practice in nature" },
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
          alt="Murk Estate at night"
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
            <h2 className="font-serif italic text-3xl md:text-5xl mb-6">Ready to experience Murk Estate?</h2>
            <a 
              href="/reserve"
              className="inline-block px-10 py-4 bg-white text-navy text-sm tracking-widest uppercase hover:bg-cream transition-colors"
            >
              Reserve Your Stay
            </a>
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
