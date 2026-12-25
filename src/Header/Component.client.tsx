'use client'
import { useHeaderTheme } from '@/providers/HeaderTheme'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useState, useRef } from 'react'
import { Mail, Menu, MessageCircle, SearchIcon, X } from 'lucide-react'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import type { Header } from '@/payload-types'

import { Logo } from '@/components/Logo/Logo'
import { HeaderNav } from './Nav'
import { CMSLink } from '@/components/Link'
import { cn } from '@/utilities/ui'
import { getWhatsAppURL } from '@/utilities/whatsapp'

interface HeaderClientProps {
  contactEmail: string
  data: Header
  whatsappNumber: string
}

const hasUsableLink = ({ link }: NonNullable<Header['buttons']>[number]) =>
  link.type === 'custom'
    ? Boolean(link.url)
    : typeof link.reference?.value === 'object' && Boolean(link.reference.value?.slug)

export const HeaderClient: React.FC<HeaderClientProps> = ({
  contactEmail,
  data,
  whatsappNumber,
}) => {
  /* Storing the value in a useState to avoid hydration errors */
  const [theme, setTheme] = useState<string | null>(null)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)
  const { headerTheme, setHeaderTheme } = useHeaderTheme()
  const pathname = usePathname()
  const mobileMenuRef = useRef<HTMLDivElement>(null)

  const navItems = data?.navItems || []
  const buttons = (data?.buttons || []).filter(hasUsableLink)
  const whatsappURL = getWhatsAppURL({
    number: whatsappNumber,
    message:
      'Hello St. David University Institute. I would like more information about admissions.',
  })

  useEffect(() => {
    setHeaderTheme(null)
    // Close mobile menu on route change
    closeMobileMenu()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => {
    if (headerTheme && headerTheme !== theme) setTheme(headerTheme)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [headerTheme])

  // Handle click outside to close mobile menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        closeMobileMenu()
      }
    }

    if (isMobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      // Prevent body scroll when menu is open
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.body.style.overflow = 'unset'
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobileMenuOpen])

  const toggleMobileMenu = () => {
    if (isMobileMenuOpen) {
      // Start closing animation
      setIsAnimating(true)
      setTimeout(() => {
        setIsMobileMenuOpen(false)
        setIsAnimating(false)
      }, 500) // Match transition duration
    } else {
      // Open menu - start with animation state
      setIsMobileMenuOpen(true)
      setIsAnimating(true)
      // Allow a frame for the DOM to update, then start animation
      requestAnimationFrame(() => {
        setIsAnimating(false)
      })
    }
  }

  const closeMobileMenu = () => {
    if (isMobileMenuOpen) {
      setIsAnimating(true)
      setTimeout(() => {
        setIsMobileMenuOpen(false)
        setIsAnimating(false)
      }, 500)
    }
  }

  return (
    <>
      <div className="relative z-40 hidden bg-slate-950 text-white md:block">
        <div className="container flex h-9 items-center justify-between text-xs text-white/70">
          <span className="font-medium tracking-wide">
            Career-ready healthcare education in Cameroon
          </span>
          <div className="flex items-center gap-5">
            <a
              className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
              href={`mailto:${contactEmail}`}
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {contactEmail}
            </a>
            <a
              className="inline-flex items-center gap-1.5 transition-colors hover:text-emerald-300"
              href={whatsappURL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              WhatsApp admissions
            </a>
          </div>
        </div>
      </div>
      <header
        className="sticky top-0 z-40 border-b border-border/70 bg-background/90 text-foreground shadow-sm shadow-slate-950/5 backdrop-blur-xl"
        {...(theme ? { 'data-theme': theme } : {})}
      >
        <div className="container flex min-h-[4.75rem] items-center justify-between gap-6 py-2">
          <Link href="/" aria-label="St. David University Institute home">
            <Logo loading="eager" priority="high" className="" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:block">
            <HeaderNav data={data} />
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={toggleMobileMenu}
            className="rounded-xl border border-border bg-card p-2.5 text-foreground transition-colors hover:bg-accent lg:hidden"
            aria-label="Toggle mobile menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {(isMobileMenuOpen || isAnimating) && (
        <div className="fixed inset-0 z-50 lg:hidden" {...(theme ? { 'data-theme': theme } : {})}>
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close navigation"
            className={`fixed inset-0 bg-black/50 transition-opacity duration-500 ease-in-out ${
              isMobileMenuOpen && !isAnimating ? 'opacity-100' : 'opacity-0'
            }`}
            onClick={closeMobileMenu}
          />

          {/* Mobile Menu */}
          <div
            ref={mobileMenuRef}
            className={`fixed top-0 right-0 h-full bg-background border-l border-border shadow-2xl transition-transform duration-500 ease-in-out ${
              isMobileMenuOpen && !isAnimating ? 'translate-x-0' : 'translate-x-full'
            }`}
            style={{
              width: 'min(80vw, 350px)',
            }}
          >
            {/* Menu Header */}
            <div className="flex items-center justify-between border-b border-border p-5">
              <Link href="/" onClick={closeMobileMenu}>
                <Logo loading="eager" priority="high" />
              </Link>
              <div className="flex items-center gap-2">
                <ThemeSelector />
                <button
                  onClick={toggleMobileMenu}
                  className="p-2 rounded-md dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  aria-label="Close mobile menu"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Menu Content */}
            <div className="flex flex-col h-full">
              <nav className="flex-1 px-4 py-6">
                {/* Navigation Items */}
                <div className="space-y-4 mb-8">
                  {navItems.map(({ link }, i) => (
                    <div
                      key={i}
                      onClick={closeMobileMenu}
                      className={`transform transition-all duration-500 ease-in-out ${
                        isMobileMenuOpen && !isAnimating
                          ? 'translate-x-0 opacity-100'
                          : 'translate-x-4 opacity-0'
                      }`}
                      style={{ transitionDelay: `${i * 50}ms` }}
                    >
                      <CMSLink
                        {...link}
                        appearance="link"
                        className="block py-2 text-lg font-medium hover:text-primary transition-colors"
                      />
                    </div>
                  ))}
                </div>

                {/* Buttons */}
                <div className="mb-8 space-y-3">
                  {buttons.map(({ link }, i) => (
                    <div
                      key={i}
                      onClick={closeMobileMenu}
                      className={`transform transition-all duration-500 ease-in-out ${
                        isMobileMenuOpen && !isAnimating
                          ? 'translate-x-0 opacity-100'
                          : 'translate-x-4 opacity-0'
                      }`}
                      style={{ transitionDelay: `${(navItems.length + i) * 50}ms` }}
                    >
                      <CMSLink {...link} className={cn('block w-full text-center')} />
                    </div>
                  ))}
                  {buttons.length === 0 && (
                    <div onClick={closeMobileMenu}>
                      <CMSLink
                        type="custom"
                        url="/apply"
                        label="Apply now"
                        appearance="default"
                        className="block w-full text-center"
                      />
                    </div>
                  )}
                </div>

                {/* Search Link */}
                <Link
                  href="/search"
                  onClick={closeMobileMenu}
                  className={`flex items-center gap-3 py-2 text-lg font-medium hover:text-primary transition-all duration-500 ease-in-out dark:text-white ${
                    isMobileMenuOpen && !isAnimating
                      ? 'translate-x-0 opacity-100'
                      : 'translate-x-4 opacity-0'
                  }`}
                  style={{
                    transitionDelay: `${(navItems.length + buttons.length) * 50}ms`,
                  }}
                >
                  <SearchIcon className="w-5 h-5" />
                  <span>Search</span>
                </Link>

                <a
                  href={whatsappURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 flex items-center gap-3 rounded-2xl bg-emerald-500/10 p-4 font-medium text-emerald-700 dark:text-emerald-300"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  Chat with admissions
                </a>

                {/* <div className="flex gap-1 items-center mt-16 dark:text-white">
                  <span className="font-semibold">Theme</span>
                  <ThemeSelector />
                </div> */}
              </nav>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
