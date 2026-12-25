declare global {
  namespace NodeJS {
    interface ProcessEnv {
      PAYLOAD_SECRET: string
      DATABASE_URI: string
      NEXT_PUBLIC_SERVER_URL: string
      VERCEL_PROJECT_PRODUCTION_URL: string
      SMTP_HOST: string
      SMTP_PORT: string
      SMTP_SECURE: string
      SMTP_USER: string
      SMTP_PASS: string
      SMTP_FROM_ADDRESS: string
      SMTP_FROM_NAME: string
      R2_SUBDOMAIN: string
      R2_PUBLIC_PATH_PREFIX: string
    }
  }
}

// If this file has no import/export statements (i.e. is a script)
// convert it into a module by adding an empty export statement.
export {}
