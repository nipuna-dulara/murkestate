"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Menu, X } from "lucide-react"
import Link from "next/link"

/**
 * Only routes that exist belong here. Next prefetches every <Link> in view,
 * so a link to a page that isn't built yet throws a console error on every
 * page that renders the nav.
 */
const NAV_ITEMS = [
  { href: "/accommodation", label: "Accommodation" },
  { href: "/experience", label: "Experiences" },
  { href: "/gallery", label: "Gallery" },
  { href: "/story", label: "Our Story" },
]

export function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <>
      <motion.nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled ? "bg-navy shadow-lg" : "bg-navy"
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="flex items-center justify-between px-6 py-4 md:px-8 lg:px-12 text-white">
          <Link href="/" className="flex items-center gap-3" aria-label="Murk Nature Resort — home">
            <img src="/brand/murk-emblem.webp" alt="" width={163} height={160} className="h-9 w-auto md:h-10" />
            <span className="font-serif text-lg md:text-xl tracking-wide">Murk Nature Resort</span>
          </Link>

          {/* Desktop */}
          <div className="hidden lg:flex items-center gap-8 text-sm">
            {NAV_ITEMS.map((item) => (
              <Link key={item.href} href={item.href} className="hover:opacity-70 transition-opacity">
                {item.label}
              </Link>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-6 text-sm">
            <Link
              href="/reserve"
              className="px-5 py-2 border border-white hover:bg-white hover:text-navy transition-all"
            >
              Reserve
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(true)}
            className="lg:hidden text-white"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-50 bg-navy text-white flex flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <span className="font-serif text-lg tracking-wide">Murk Nature Resort</span>
              <button onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center gap-6 font-serif text-2xl">
              <img src="/brand/murk-logo.webp" alt="Murk" width={392} height={480} className="w-28 h-auto mb-4 opacity-90" />
              <Link href="/" onClick={() => setMenuOpen(false)}>
                Home
              </Link>
              {NAV_ITEMS.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
                  {item.label}
                </Link>
              ))}
              <Link
                href="/reserve"
                onClick={() => setMenuOpen(false)}
                className="mt-4 px-8 py-3 border border-white hover:bg-white hover:text-navy transition-all"
              >
                Reserve
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
