import { getCachedGlobal } from '@/utilities/getGlobals'
import Link from 'next/link'
import React from 'react'

import type { Footer } from '@/payload-types'

import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { CMSLink } from '@/components/Link'
import { Logo } from '@/components/Logo/Logo'
import { DEFAULT_WHATSAPP_NUMBER, getWhatsAppURL } from '@/utilities/whatsapp'
import { Mail, MapPin, MessageCircle } from 'lucide-react'
import { footerDefaults } from './defaults'

export async function Footer() {
  const [footerData, siteSettings] = await Promise.all([
    getCachedGlobal('footer', 1)() as Promise<Footer>,
    getCachedGlobal('site-settings', 0)(),
  ])

  const navItems = footerData?.navItems || []
  const { brand, display, navigation, contact, bottom } = footerData ?? {}
  const brandLogo = brand?.logo && typeof brand.logo === 'object' ? brand.logo : undefined
  const brandTitle = brand?.title ?? footerDefaults.brand.title
  const brandURL = brand?.homeURL ?? footerDefaults.brand.homeURL
  const description = brand?.description ?? footerDefaults.brand.description
  const themeLabel = display?.themeLabel ?? footerDefaults.display.themeLabel
  const contactEmail = contact?.email || siteSettings.contactEmail || footerDefaults.contact.email
  const whatsappURL = getWhatsAppURL({
    number: contact?.whatsappNumber || siteSettings.whatsappNumber || DEFAULT_WHATSAPP_NUMBER,
    message: contact?.whatsappMessage ?? footerDefaults.contact.whatsappMessage,
  })
  const location = contact?.location ?? footerDefaults.contact.location
  const copyright = (bottom?.copyright ?? footerDefaults.bottom.copyright)
    .replaceAll('{year}', String(new Date().getFullYear()))
  const tagline = bottom?.tagline ?? footerDefaults.bottom.tagline
  const logo = (
    <Logo
      title={brandTitle}
      subtitle={brand?.subtitle ?? footerDefaults.brand.subtitle}
      imageSrc={brandLogo?.url ?? undefined}
      imageAlt={brandLogo?.alt ?? undefined}
      showImage={brand?.showLogo !== false}
    />
  )
  const brandClass = 'inline-flex [&_*]:text-white [&_.text-muted-foreground]:!text-white/55'

  return (
    <footer className="mt-auto overflow-hidden bg-slate-950 text-white">
      <div className="container grid gap-12 py-16 md:grid-cols-[1.2fr_0.8fr_1fr] lg:py-20">
        <div>
          {brandURL ? (
            <Link className={brandClass} href={brandURL} aria-label={brandTitle || footerDefaults.brand.title}>
              {logo}
            </Link>
          ) : (
            <span className={brandClass}>{logo}</span>
          )}
          {description && <p className="mt-5 max-w-md text-sm leading-7 text-white/60">{description}</p>}
          {display?.showThemeSelector !== false && (
            <div className="mt-6 flex items-center gap-3">
              <ThemeSelector />
              {themeLabel && <span className="text-xs text-white/45">{themeLabel}</span>}
            </div>
          )}
        </div>

        <div>
          <p className="eyebrow text-emerald-400">{navigation?.heading ?? footerDefaults.navigation.heading}</p>
          <nav className="mt-5 grid gap-3" aria-label={navigation?.ariaLabel || footerDefaults.navigation.ariaLabel}>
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
          <p className="eyebrow text-emerald-400">{contact?.heading ?? footerDefaults.contact.heading}</p>
          <div className="mt-5 space-y-4 text-sm text-white/70">
            {contact?.showEmail !== false && (
              <a className="flex items-start gap-3 hover:text-white" href={`mailto:${contactEmail}`}>
                <Mail className="mt-0.5 h-4 w-4 text-emerald-400" aria-hidden="true" />
                {contactEmail}
              </a>
            )}
            {contact?.showWhatsApp !== false && (
              <a
                className="flex items-start gap-3 hover:text-white"
                href={whatsappURL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="mt-0.5 h-4 w-4 text-emerald-400" aria-hidden="true" />
                {contact?.whatsappLabel || footerDefaults.contact.whatsappLabel}
              </a>
            )}
            {location && (
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-emerald-400" aria-hidden="true" />
                {location}
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-2 py-5 text-xs text-white/45 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          {copyright && <span>{copyright}</span>}
          {tagline && <span>{tagline}</span>}
          <a href="https://christdev.com/" className="text-white/60 hover:text-white">Built by ChristDev</a>
        </div>
      </div>
    </footer>
  )
}
