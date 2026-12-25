import type { AdmissionsGuideBlock as AdmissionsGuideBlockProps } from '@/payload-types'

import { ArrowRight, Check, FileCheck2, GraduationCap } from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'

export const AdmissionsGuideBlock = ({
  documents,
  eyebrow,
  heading,
  intro,
  requirementGroups,
  steps,
}: AdmissionsGuideBlockProps) => {
  return (
    <section className="bg-primary/[0.045]">
      <div className="container py-16 md:py-24">
        <div className="max-w-3xl">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 className="section-heading mt-3">{heading}</h2>
          {intro && <p className="mt-5 text-lg leading-8 text-muted-foreground">{intro}</p>}
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="rounded-[2rem] bg-primary p-7 text-primary-foreground shadow-xl shadow-primary/15 md:p-9">
            <GraduationCap className="h-9 w-9 text-emerald-300" aria-hidden="true" />
            <h3 className="mt-6 text-2xl font-semibold">Entry requirements</h3>
            <div className="mt-7 space-y-7">
              {requirementGroups?.map((group, groupIndex) => (
                <div key={group.id || `${group.title}-${groupIndex}`}>
                  <h4 className="font-semibold text-emerald-200">{group.title}</h4>
                  <ul className="mt-3 space-y-2.5">
                    {group.requirements?.map((requirement, index) => (
                      <li
                        className="flex gap-3 text-sm leading-6 text-white/75"
                        key={requirement.id || `${requirement.item}-${index}`}
                      >
                        <Check
                          className="mt-1 h-4 w-4 shrink-0 text-emerald-300"
                          aria-hidden="true"
                        />
                        {requirement.item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-border/70 bg-card p-7 shadow-sm md:p-9">
            <p className="eyebrow">Your route to enrolment</p>
            <h3 className="mt-3 text-2xl font-semibold">How to apply</h3>
            <ol className="mt-7 space-y-5">
              {steps?.map((step, index) => (
                <li className="grid grid-cols-[2.5rem_1fr] gap-4" key={step.id || step.title}>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="pt-1">
                    <h4 className="font-semibold">{step.title}</h4>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <Button asChild className="mt-8">
              <Link href="/apply">
                Start your application <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="mt-6 rounded-[2rem] border border-border/70 bg-background p-7 md:p-9">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-700">
              <FileCheck2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="eyebrow">Application checklist</p>
              <h3 className="mt-1 text-xl font-semibold">Documents to prepare</h3>
            </div>
          </div>
          <ul className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {documents?.map((document, index) => (
              <li
                className="flex gap-3 rounded-2xl bg-muted/70 px-4 py-3 text-sm leading-6"
                key={document.id || `${document.item}-${index}`}
              >
                <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                {document.item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
