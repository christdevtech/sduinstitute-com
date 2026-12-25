import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import Link from 'next/link'
import { MessageCircle, ShieldCheck } from 'lucide-react'

import { FormBlock } from '@/blocks/Form/Component'
import { Button } from '@/components/ui/button'
import type { Form } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'
import { DEFAULT_WHATSAPP_NUMBER, getWhatsAppURL } from '@/utilities/whatsapp'

type Args = {
  searchParams: Promise<{ program?: string }>
}

export const dynamic = 'force-dynamic'

export default async function ApplyPage({ searchParams }: Args) {
  const { program: requestedProgram } = await searchParams
  const payload = await getPayload({ config: configPromise })

  const [programsResult, formsResult, settings] = await Promise.all([
    payload.find({
      collection: 'academic-programs',
      depth: 0,
      limit: 1000,
      overrideAccess: false,
      pagination: false,
      sort: 'title',
      select: { slug: true, title: true },
    }),
    payload.find({
      collection: 'forms',
      depth: 0,
      limit: 1,
      pagination: false,
      where: { title: { equals: 'Online Application Form' } },
    }),
    payload.findGlobal({ slug: 'site-settings', depth: 0 }),
  ])

  const selectedProgram = programsResult.docs.find((program) => program.slug === requestedProgram)
  const form = formsResult.docs[0]
  const whatsappNumber = settings.whatsappNumber || DEFAULT_WHATSAPP_NUMBER
  const programLabel = selectedProgram?.title || 'an academic program'
  const whatsappURL = getWhatsAppURL({
    number: whatsappNumber,
    message: `Hello St. David University Institute. I would like to apply for ${programLabel}. Please help me with the application process.`,
  })

  const applicationForm = form
    ? ({
        ...form,
        fields: form.fields?.map((field) =>
          field.blockType === 'select' && field.name === 'program'
            ? {
                ...field,
                defaultValue: selectedProgram?.slug || field.defaultValue,
                options: programsResult.docs.map((program) => ({
                  label: program.title,
                  value: program.slug || String(program.id),
                })),
              }
            : field,
        ),
      } as Form)
    : null

  return (
    <main className="pb-24">
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_20%,white_0,transparent_32%),radial-gradient(circle_at_80%_0%,#63d391_0,transparent_28%)]" />
        <div className="container relative py-20 md:py-28">
          <p className="eyebrow text-white/75">Admissions</p>
          <h1 className="max-w-4xl text-4xl font-semibold tracking-tight md:text-6xl">
            Take the next step toward a career in healthcare.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/80">
            {selectedProgram
              ? `You are applying for ${selectedProgram.title}. We have preselected it in the form below.`
              : 'Choose your preferred program in the form or speak directly with our admissions team.'}
          </p>
        </div>
      </section>

      <section className="container -mt-8 relative z-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          {applicationForm ? (
            <FormBlock
              enableIntro={false}
              form={applicationForm}
              initialValues={selectedProgram?.slug ? { program: selectedProgram.slug } : undefined}
            />
          ) : (
            <div className="p-8 md:p-12">
              <h2 className="text-2xl font-semibold">
                Online application is temporarily unavailable
              </h2>
              <p className="mt-3 text-muted-foreground">
                Please contact admissions on WhatsApp and we will help you apply.
              </p>
            </div>
          )}
        </div>

        <aside className="h-fit rounded-3xl bg-slate-950 p-7 text-white shadow-xl lg:sticky lg:top-28">
          <MessageCircle className="h-10 w-10 text-emerald-400" aria-hidden="true" />
          <h2 className="mt-6 text-2xl font-semibold">Prefer WhatsApp?</h2>
          <p className="mt-3 text-sm leading-6 text-white/70">
            Chat directly with the admissions team. Your selected program will be included in the
            opening message.
          </p>
          <Button
            asChild
            className="mt-6 w-full bg-emerald-500 text-slate-950 hover:bg-emerald-400"
          >
            <Link href={whatsappURL} target="_blank" rel="noopener noreferrer">
              Continue on WhatsApp
            </Link>
          </Button>
          <div className="mt-6 flex items-start gap-3 border-t border-white/10 pt-5 text-xs leading-5 text-white/60">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Your application details are sent securely to the institute.</span>
          </div>
        </aside>
      </section>
    </main>
  )
}

export const metadata: Metadata = {
  title: 'Apply to SDU Institute',
  description:
    'Apply online to St. David University Institute or contact the admissions team directly on WhatsApp.',
  alternates: { canonical: '/apply' },
  openGraph: {
    title: 'Apply to St. David University Institute',
    description: 'Start your application for an SDU Institute healthcare program.',
    url: `${getServerSideURL()}/apply`,
  },
}
