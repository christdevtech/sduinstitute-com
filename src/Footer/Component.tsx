import { getCachedGlobal } from '@/utilities/getGlobals'
import Link from 'next/link'
import React from 'react'

import type { Footer } from '@/payload-types'

import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { CMSLink } from '@/components/Link'
import { Logo } from '@/components/Logo/Logo'
import { DEFAULT_WHATSAPP_NUMBER } from '@/utilities/whatsapp'
import { getWhatsAppURL } from '@/utilities/whatsapp'
import { Mail, MapPin, MessageCircle } from 'lucide-react'

export async function Footer() {
  const [footerData, siteSettings] = await Promise.all([
    getCachedGlobal('footer', 1)() as Promise<Footer>,
    getCachedGlobal('site-settings', 0)(),
  ])

  const navItems = footerData?.navItems || []
  const contactEmail = siteSettings.contactEmail || 'contact@sduinstitute.com'
  const whatsappURL = getWhatsAppURL({
    number: siteSettings.whatsappNumber || DEFAULT_WHATSAPP_NUMBER,
    message:
      'Hello St. David University Institute. I would like more information about admissions.',
  })

  return (
    <footer className="mt-auto overflow-hidden bg-slate-950 text-white">
      <div className="container grid gap-12 py-16 md:grid-cols-[1.2fr_0.8fr_1fr] lg:py-20">
        <div>
          <Link
            className="inline-flex [&_*]:text-white [&_.text-muted-foreground]:!text-white/55"
            href="/"
          >
            <Logo />
          </Link>
          <p className="mt-5 max-w-md text-sm leading-7 text-white/60">
            Practical, career-focused education for the next generation of healthcare professionals.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <ThemeSelector />
            <span className="text-xs text-white/45">Choose display theme</span>
          </div>
        </div>

        <div>
          <p className="eyebrow text-emerald-400">Explore</p>
          <nav className="mt-5 grid gap-3" aria-label="Footer navigation">
            {navItems.map(({ link }, i) => (
              <CMSLink
                className="w-fit text-sm text-white/70 transition-colors hover:text-white"
                key={i}
                {...link}
              />
            ))}
          </nav>
        </div>

        <div>
          <p className="eyebrow text-emerald-400">Talk to us</p>
          <div className="mt-5 space-y-4 text-sm text-white/70">
            <a className="flex items-start gap-3 hover:text-white" href={`mailto:${contactEmail}`}>
              <Mail className="mt-0.5 h-4 w-4 text-emerald-400" aria-hidden="true" />
              {contactEmail}
            </a>
            <a
              className="flex items-start gap-3 hover:text-white"
              href={whatsappURL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="mt-0.5 h-4 w-4 text-emerald-400" aria-hidden="true" />
              WhatsApp admissions
            </a>
            <p className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-emerald-400" aria-hidden="true" />
              Campuses in Douala, Buea, Bafoussam and Maroua
            </p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-2 py-5 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {new Date().getFullYear()} St. David University Institute. All rights reserved.
          </span>
          <span>Training healthcare professionals for a better future.</span>
        </div>
      </div>
    </footer>
  )
}
