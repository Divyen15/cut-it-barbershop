'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Scissors } from 'lucide-react'

type NavLink = {
  label: string
  href: string
}

const navLinks: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'Book Now', href: '/book' },
  { label: 'Contact', href: '/contact' },
]

export function Navbar() {
  const pathname = usePathname()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }

    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div
        className={`border-b border-[rgba(201,168,76,0.35)] transition-all duration-300 ${
          isScrolled ? 'bg-black/70 backdrop-blur-md' : 'bg-[#0a0a0a]'
        }`}
      >
        <nav className="px-4 sm:px-6 lg:px-12 xl:px-20 2xl:px-40">
          <div className="max-w-6xl mx-auto flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(201,168,76,0.7)] bg-black/60 shadow-[0_0_20px_rgba(201,168,76,0.45)]">
                <Scissors className="h-5 w-5 text-[#c9a84c] group-hover:rotate-[-10deg] transition-transform duration-200" />
              </div>
              <span className="text-2xl tracking-[0.18em] text-[#c9a84c] leading-none">
                CUT IT
              </span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden items-center gap-8 md:flex">
              {navLinks.map((link) => {
                const isActive =
                  link.href === '/'
                    ? pathname === '/'
                    : pathname?.startsWith(link.href)

                if (link.label === 'Book Now') {
                  return (
                    <Link key={link.href} href={link.href}>
                      <button
                        className="inline-flex items-center justify-center px-5 py-2.5 rounded-full text-xs font-medium uppercase tracking-[0.2em] bg-[#c9a84c] text-black shadow-[0_0_20px_rgba(201,168,76,0.35)] hover:shadow-[0_0_30px_rgba(201,168,76,0.55)] hover:-translate-y-0.5 transition-all duration-200"
                        type="button"
                      >
                        Book Now
                      </button>
                    </Link>
                  )
                }

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-xs uppercase tracking-[0.24em] transition-colors ${
                      isActive
                        ? 'text-[#c9a84c]'
                        : 'text-[#a0a0a0] hover:text-white'
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </div>

            {/* Mobile menu button */}
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white md:hidden"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.25 }}
            className="fixed inset-y-0 right-0 z-50 w-72 bg-black/95 border-l border-[rgba(201,168,76,0.35)] backdrop-blur-xl md:hidden"
          >
            <div className="flex h-16 items-center justify-between px-6 border-b border-white/10">
              <span className="text-lg tracking-[0.16em] text-[#c9a84c]">
                CUT IT
              </span>
              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10"
                onClick={() => setIsOpen(false)}
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col gap-6 px-6 py-8">
              {navLinks.map((link) => {
                const isActive =
                  link.href === '/'
                    ? pathname === '/'
                    : pathname?.startsWith(link.href)

                if (link.label === 'Book Now') {
                  return (
                    <Link key={link.href} href={link.href}>
                      <button
                        className="inline-flex w-full items-center justify-center px-5 py-2.5 rounded-full text-xs font-medium uppercase tracking-[0.2em] bg-[#c9a84c] text-black shadow-[0_0_20px_rgba(201,168,76,0.35)] hover:shadow-[0_0_30px_rgba(201,168,76,0.55)] hover:-translate-y-0.5 transition-all duration-200"
                        type="button"
                      >
                        Book Now
                      </button>
                    </Link>
                  )
                }

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-sm uppercase tracking-[0.22em] ${
                      isActive
                        ? 'text-[#c9a84c]'
                        : 'text-[#a0a0a0] hover:text-white'
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

