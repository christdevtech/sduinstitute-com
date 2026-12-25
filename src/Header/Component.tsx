import { HeaderClient } from './Component.client'
import { getCachedGlobal } from '@/utilities/getGlobals'
import React from 'react'

import type { Header } from '@/payload-types'
import { DEFAULT_WHATSAPP_NUMBER } from '@/utilities/whatsapp'

export async function Header() {
  const [headerData, siteSettings] = await Promise.all([
    getCachedGlobal('header', 1)() as Promise<Header>,
    getCachedGlobal('site-settings', 0)(),
  ])

  return (
    <HeaderClient
      data={headerData}
      contactEmail={siteSettings.contactEmail || 'contact@sduinstitute.com'}
      whatsappNumber={siteSettings.whatsappNumber || DEFAULT_WHATSAPP_NUMBER}
    />
  )
}
