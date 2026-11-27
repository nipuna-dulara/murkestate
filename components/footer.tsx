import Link from "next/link"

import { CONTACT } from "@/lib/booking-config"

export function Footer() {
  return (
    <footer className="bg-navy text-white py-16 px-6 md:px-12 lg:px-20">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          <div className="md:col-span-1">
            <Link href="/" aria-label="Murk Nature Resort — home" className="inline-block">
              <img src="/brand/murk-logo.webp" alt="Murk" width={392} height={480} className="w-28 h-auto" />
            </Link>
            <p className="font-serif italic text-lg mt-4">Murk Nature Resort</p>
            <p className="text-sm text-white/70 leading-relaxed mt-1">
              A peaceful escape into nature.
            </p>
          </div>
          <div>
            <h4 className="text-sm tracking-widest uppercase mb-4 text-white/50">Explore</h4>
            <div className="flex flex-col gap-2 text-sm text-white/80">
              <Link href="/accommodation" className="hover:text-white transition-colors">Accommodation</Link>
              <Link href="/experience" className="hover:text-white transition-colors">Experiences</Link>
              <Link href="/gallery" className="hover:text-white transition-colors">Gallery</Link>
              <Link href="/story" className="hover:text-white transition-colors">Our Story</Link>
              <Link href="/reserve" className="hover:text-white transition-colors">Reserve</Link>
              <Link href="/booking" className="hover:text-white transition-colors">Find your booking</Link>
            </div>
          </div>
          <div>
            <h4 className="text-sm tracking-widest uppercase mb-4 text-white/50">Reservations</h4>
            <div className="text-sm text-white/80 space-y-2">
              <p>
                <a href={`tel:+${CONTACT.whatsapp}`} className="font-serif text-lg text-white hover:opacity-80 transition-opacity">
                  {CONTACT.phone}
                </a>
              </p>
              <p>
                <a
                  href={`https://wa.me/${CONTACT.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  WhatsApp us
                </a>
              </p>
              <p>
                <a href={`mailto:${CONTACT.email}`} className="hover:text-white transition-colors">
                  {CONTACT.email}
                </a>
              </p>
              <p className="pt-2">Dehiowita, Sri Lanka<br />About 2 hours from Colombo</p>
            </div>
          </div>
          <div>
            <h4 className="text-sm tracking-widest uppercase mb-4 text-white/50">Connect</h4>
            <div className="flex flex-col gap-2 text-sm text-white/80">
              <a
                href={CONTACT.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Instagram {CONTACT.instagramHandle}
              </a>
            </div>
          </div>
        </div>
        <div className="pt-8 border-t border-white/20 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-white/50">
          <p>&copy; {new Date().getFullYear()} Murk Nature Resort. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/terms#privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
