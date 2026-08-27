import Link from "next/link"

import { CONTACT } from "@/lib/booking-config"

export function Footer() {
  return (
    <footer className="bg-navy text-white py-16 px-6 md:px-12 lg:px-20">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          <div className="md:col-span-1">
            <Link href="/" className="font-serif italic text-2xl">
              murk estate
            </Link>
            <p className="text-sm text-white/70 leading-relaxed mt-4">
              A sanctuary in the Sri Lankan highlands, where nature, heritage, and tranquility converge.
            </p>
          </div>
          <div>
            <h4 className="text-sm tracking-widest uppercase mb-4 text-white/50">Explore</h4>
            <div className="flex flex-col gap-2 text-sm text-white/80">
              <Link href="/accommodation" className="hover:text-white transition-colors">Accommodation</Link>
              <Link href="/experience" className="hover:text-white transition-colors">Experiences</Link>
              <Link href="/gallery" className="hover:text-white transition-colors">Gallery</Link>
              <Link href="/reserve" className="hover:text-white transition-colors">Reserve</Link>
              <Link href="/booking" className="hover:text-white transition-colors">Find your booking</Link>
            </div>
          </div>
          <div>
            <h4 className="text-sm tracking-widest uppercase mb-4 text-white/50">Contact</h4>
            <div className="text-sm text-white/80 space-y-2">
              <p>
                <a href={`mailto:${CONTACT.email}`} className="hover:text-white transition-colors">
                  {CONTACT.email}
                </a>
              </p>
              <p>
                <a
                  href={`https://wa.me/${CONTACT.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {CONTACT.phone}
                </a>
              </p>
              <p className="pt-2">Dehiowita<br />Sri Lanka</p>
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
          <p>&copy; {new Date().getFullYear()} Murk Estate. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/terms#privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
