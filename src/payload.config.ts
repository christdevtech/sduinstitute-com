import { publicHtmlInvalidation } from './plugins/publicHtmlInvalidation'
import fs from 'node:fs'
import { connect as connectTLS, type TLSSocket } from 'node:tls'
import { sqliteD1Adapter } from '@payloadcms/db-d1-sqlite'
import { getCloudflareContext } from '@opennextjs/cloudflare'
import { r2Storage } from '@payloadcms/storage-r2'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'

import path from 'path'
import { buildConfig, type PayloadLogger, type PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { AcademicPrograms } from './collections/AcademicPrograms'
import { Categories } from './collections/Categories'
import { Departments } from './collections/Departments'
import { Events } from './collections/Events'
import { Media } from './collections/Media'
import { MentorUniversities } from './collections/MentorUniversities'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { SchoolCalendar } from './collections/SchoolCalendar'
import { Staff } from './collections/Staff'
import { Users } from './collections/Users'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
import { SiteSettings } from './SiteSettings/config'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'
import { runContentRepairs } from './hooks/runContentRepairs'
import { createCloudflareImageProcessor } from './media/cloudflareImages'
import { runScheduledPublishing } from './jobs/runScheduledPublishing'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const isBuild = process.env.SDU_NEXT_BUILD === '1'
const rehearsalState = process.env.SDU_REHEARSAL_STATE
const isCLI = process.argv.some((argument) => {
  try {
    return fs.realpathSync(argument).endsWith(path.join('payload', 'bin.js'))
  } catch {
    return false
  }
})
const cloudflare =
  isCLI || isBuild || process.env.NODE_ENV !== 'production'
    ? await import(/* webpackIgnore: true */ `${'__wrangler'.replaceAll('_', '')}`).then(
        ({ getPlatformProxy }) =>
          getPlatformProxy({
            environment: process.env.CLOUDFLARE_ENV,
            remoteBindings: false,
            persist: isBuild ? false : rehearsalState ? { path: path.join(rehearsalState, 'v3') } : undefined,
          }),
      )
    : await getCloudflareContext({ async: true })

const smtpPort = Number.parseInt(process.env.SMTP_PORT || '587', 10)
const smtpHost = process.env.SMTP_HOST
const smtpSecure = process.env.SMTP_SECURE === 'true'

function getSecureSMTPSocket(host: string, port: number) {
  return (
    _options: unknown,
    callback: (error: Error | null, socket?: { connection: TLSSocket; secured: true }) => void,
  ) => {
    // Give Workers the DNS hostname for both socket lookup and certificate verification.
    const connection = connectTLS({ host, port, servername: host, rejectUnauthorized: true })
    const timer = setTimeout(() => finish(new Error('SMTP TLS connection timed out')), 10_000)
    const ready = () => finish(connection.authorized ? undefined : new Error('SMTP certificate was not authorized'))

    function finish(error?: Error) {
      clearTimeout(timer)
      connection.off('error', finish)
      connection.off('secureConnect', ready)
      if (error) {
        connection.destroy()
        callback(error)
      } else {
        callback(null, { connection, secured: true })
      }
    }

    connection.once('error', finish)
    connection.once('secureConnect', ready)
  }
}

const createLog =
  (level: string, write: typeof console.log) => (value: object | string, message?: string) => {
    const details = typeof value === 'string' ? { msg: value } : value
    write(JSON.stringify({ level, ...details, ...(message && { msg: message }) }))
  }

const workerLogger = {
  level: process.env.PAYLOAD_LOG_LEVEL || 'info',
  trace: createLog('trace', console.debug),
  debug: createLog('debug', console.debug),
  info: createLog('info', console.log),
  warn: createLog('warn', console.warn),
  error: createLog('error', console.error),
  fatal: createLog('fatal', console.error),
  silent: () => {},
} as unknown as PayloadLogger

export default buildConfig({
  onInit: process.env.SDU_RUN_CONTENT_REPAIRS === 'true' ? runContentRepairs : undefined,
  admin: {
    components: {
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeLogin: ['@/components/BeforeLogin'],
      // The `BeforeDashboard` component renders the 'welcome' block that you see after logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeDashboard: ['@/components/BeforeDashboard'],
      graphics: {
        Logo: '@/components/Logo/Logo#Logo',
        Icon: '@/components/Logo/Logo#Logo',
      },
    },
    meta: {
      title: 'St. David University Institute',
      titleSuffix: ' | SDU Institute',
      icons: [
        {
          url: '/favicon.png',
        },
      ],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  email: !isBuild && smtpHost
    ? nodemailerAdapter({
        defaultFromAddress: process.env.SMTP_FROM_ADDRESS || 'contact@sduinstitute.com',
        defaultFromName: process.env.SMTP_FROM_NAME || 'St. David University Institute',
        skipVerify: true,
        transportOptions: {
          host: smtpHost,
          port: Number.isNaN(smtpPort) ? 587 : smtpPort,
          secure: smtpSecure,
          requireTLS: !smtpSecure,
          ...(process.env.NODE_ENV === 'production' && smtpSecure && {
            getSocket: getSecureSMTPSocket(smtpHost, smtpPort),
          }),
          auth: process.env.SMTP_USER
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
            : undefined,
          connectionTimeout: 10_000,
          greetingTimeout: 10_000,
          socketTimeout: 15_000,
        },
      })
    : undefined,
  db: sqliteD1Adapter({
    binding: cloudflare.env.D1,
    idType: 'uuid',
    allowIDOnCreate: true,
    blocksAsJSON: true,
    push: false,
  }),
  collections: [
    Pages,
    Posts,
    Media,
    Categories,
    Users,
    Departments,
    Staff,
    MentorUniversities,
    AcademicPrograms,
    Events,
    SchoolCalendar,
  ],
  cors: [getServerSideURL()].filter(Boolean),
  globals: [Header, Footer, SiteSettings],
  endpoints: [runScheduledPublishing],
  logger: process.env.NODE_ENV === 'production' ? workerLogger : undefined,
  plugins: [
    publicHtmlInvalidation,
    ...plugins,
    r2Storage({
      bucket: cloudflare.env.R2,
      useCompositePrefixes: true,
      collections: { media: { prefix: 'payload-cms' } },
    }),
  ],
  secret: cloudflare.env.PAYLOAD_SECRET || process.env.PAYLOAD_SECRET || '',
  auth: { passwordHashIterations: 100_000 },
  sharp: createCloudflareImageProcessor(() => cloudflare.env.IMAGES),
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        if (process.env.SDU_REHEARSAL === '1' || process.env.SDU_PROTECTED_CANDIDATE === '1') return false

        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return Boolean(process.env.CRON_SECRET) && authHeader === `Bearer ${process.env.CRON_SECRET}`
      },
    },
    tasks: [],
  },
})
