type LayoutBlock = Record<string, unknown>

const sharedCampuses = [
  {
    name: 'Douala Campus',
    region: 'Littoral Region',
    address: 'Douala, Cameroon',
    description:
      'Located in Cameroon’s economic capital, the Douala campus provides practical halls, modern laboratories and clinical training facilities for healthcare programs.',
    phoneNumbers: [
      { number: '+237 233 32 64 82' },
      { number: '+237 677 85 64 82' },
      { number: '+237 699 85 64 82' },
    ],
    email: 'contact@sduinstitute.com',
  },
  {
    name: 'Buea Campus',
    region: 'Southwest Region',
    address: 'Buea, Cameroon',
    description:
      'The Buea campus benefits from a strong academic environment and close collaboration with the University of Buea.',
    phoneNumbers: [
      { number: '+237 233 32 25 11' },
      { number: '+237 677 85 25 11' },
      { number: '+237 699 85 25 11' },
    ],
    email: 'contact@sduinstitute.com',
  },
  {
    name: 'Bafoussam Campus',
    region: 'West Region',
    address: 'Bafoussam, Cameroon',
    description:
      'Our Bafoussam campus serves students from the highlands with accessible, career-focused healthcare education.',
    phoneNumbers: [],
    email: 'contact@sduinstitute.com',
  },
  {
    name: 'Maroua Campus',
    region: 'Far North Region',
    address: 'Maroua, Cameroon',
    description:
      'The Maroua campus extends practical healthcare education to communities across northern Cameroon.',
    phoneNumbers: [],
    email: 'contact@sduinstitute.com',
  },
]

const universityHighlights: LayoutBlock = {
  blockName: 'Why choose SDU Institute',
  blockType: 'highlights',
  eyebrow: 'The SDU difference',
  heading: 'Education designed for real healthcare careers.',
  intro:
    'From bilingual teaching to practical facilities, every part of the SDU experience is focused on confident, employable graduates.',
  columns: '3',
  tone: 'tinted',
  items: [
    {
      icon: 'briefcase',
      metric: '100%',
      title: 'Graduate employment opportunities',
      description:
        'Graduates receive support for employment opportunities in Cameroon and internationally, including licensing and visa guidance.',
    },
    {
      icon: 'languages',
      title: 'Bilingual education',
      description:
        'Programs are available in English and French, with flexible scheduling and evening classes for students across Cameroon.',
    },
    {
      icon: 'laboratory',
      metric: '4 campuses',
      title: 'Modern practical facilities',
      description:
        'Well-equipped laboratories, practical halls, student facilities and clinical learning environments support hands-on training.',
    },
  ],
}

const coreValues: LayoutBlock = {
  blockName: 'Core values',
  blockType: 'highlights',
  eyebrow: 'What we stand for',
  heading: 'Values that shape every learning experience.',
  intro:
    'Our standards guide how we teach, support students and contribute to the communities our graduates will serve.',
  columns: '3',
  tone: 'tinted',
  items: [
    {
      icon: 'award',
      title: 'Excellence',
      description: 'We pursue high standards in education, research and service delivery.',
    },
    {
      icon: 'shield',
      title: 'Integrity',
      description: 'We uphold honesty, transparency and ethical conduct in every interaction.',
    },
    {
      icon: 'innovation',
      title: 'Innovation',
      description:
        'We embrace new technologies and teaching methods that improve learning outcomes.',
    },
  ],
}

const programTracks: LayoutBlock = {
  blockName: 'Bilingual program pathways',
  blockType: 'programTracks',
  eyebrow: 'Choose your language pathway',
  heading: 'Study in English or French.',
  intro:
    'Explore the principal pathways available in each language, then use the complete program directory for detailed curricula, entry requirements and current tuition.',
  tracks: [
    {
      label: 'English-taught programs',
      language: 'english',
      description:
        'Programs aligned with international healthcare standards and designed to support local and global career opportunities.',
      groups: [
        {
          title: 'Higher National Diploma (HND)',
          duration: '3 years',
          programs: [
            {
              title: 'Nursing',
              registrationFee: '25,000 FCFA',
              tuition: '325,000 FCFA per year',
              applicationSlug: 'hnd-nursing',
            },
            {
              title: 'Laboratory Technology',
              registrationFee: '25,000 FCFA',
              tuition: '325,000 FCFA per year',
              applicationSlug: 'hnd-laboratory-technology',
            },
            {
              title: 'Biomedical Sciences',
              registrationFee: '25,000 FCFA',
              tuition: '260,000 FCFA per year',
            },
            {
              title: 'Medical Secretarial Studies',
              registrationFee: '30,000 FCFA',
              tuition: '320,000 FCFA per year',
            },
          ],
        },
        {
          title: 'Bachelor’s degree top-up',
          duration: '2 years',
          programs: [
            {
              title: 'BSc Nursing',
              registrationFee: '25,000 FCFA',
              tuition: '300,000 FCFA per year',
              applicationSlug: 'bsc-nursing-top-up',
            },
            {
              title: 'BSc Laboratory Technology',
              registrationFee: '25,000 FCFA',
              tuition: '350,000 FCFA per year',
              applicationSlug: 'bsc-laboratory-technology-top-up',
            },
          ],
        },
      ],
    },
    {
      label: 'Programmes en français',
      language: 'french',
      description:
        'Des formations adaptées au système éducatif camerounais pour préparer les étudiants aux opportunités locales et régionales.',
      groups: [
        {
          title: 'Cycle BTS',
          duration: '2 ans',
          programs: [
            {
              title: 'Soins infirmiers',
              registrationFee: '25 000 FCFA',
              tuition: '260 000 FCFA par an',
              applicationSlug: 'hnd-nursing',
            },
            {
              title: 'Analyses biomédicales',
              registrationFee: '25 000 FCFA',
              tuition: '300 000 FCFA par an',
              applicationSlug: 'hnd-laboratory-technology',
            },
            {
              title: 'Secrétariat médical',
              registrationFee: '30 000 FCFA',
              tuition: '320 000 FCFA par an',
            },
          ],
        },
        {
          title: 'Licence professionnelle',
          programs: [
            {
              title: 'Soins infirmiers',
              registrationFee: '30 000 FCFA',
              tuition: '400 000 FCFA par an',
              applicationSlug: 'bsc-nursing-top-up',
            },
          ],
        },
      ],
    },
  ],
}

const programHighlights: LayoutBlock = {
  blockName: 'Program highlights',
  blockType: 'highlights',
  eyebrow: 'Designed around your future',
  heading: 'A practical learning experience that works around real life.',
  columns: '3',
  tone: 'dark',
  items: [
    {
      icon: 'graduation',
      title: 'Flexible scheduling',
      description: 'Evening classes make professional training accessible to more students.',
    },
    {
      icon: 'laboratory',
      title: 'Hands-on facilities',
      description: 'Modern laboratories and practical halls turn classroom knowledge into skill.',
    },
    {
      icon: 'users',
      title: 'Experienced faculty',
      description: 'Learn from lecturers connected to state universities and regional hospitals.',
    },
    {
      icon: 'briefcase',
      title: 'Career-focused outcomes',
      description: 'Programs are designed around the knowledge and confidence employers need.',
    },
    {
      icon: 'building',
      metric: '4',
      title: 'Campus locations',
      description: 'Study closer to home in Douala, Buea, Bafoussam or Maroua.',
    },
  ],
}

const admissionsGuide: LayoutBlock = {
  blockName: 'Admissions guide',
  blockType: 'admissionsGuide',
  eyebrow: 'Admissions made clear',
  heading: 'Everything you need to begin your application.',
  intro:
    'We welcome students from diverse academic backgrounds. Review the typical entry requirements, prepare your documents and apply online when you are ready.',
  requirementGroups: [
    {
      title: 'HND programs',
      requirements: [
        { item: 'GCE Advanced Level with at least two passes' },
        { item: 'Baccalauréat or an equivalent qualification' },
        { item: 'Minimum age of 18 years' },
      ],
    },
    {
      title: 'Bachelor’s programs',
      requirements: [
        { item: 'GCE Advanced Level with at least two passes' },
        { item: 'Baccalauréat or an equivalent qualification' },
        { item: 'A related HND for applicable top-up programs' },
      ],
    },
  ],
  steps: [
    {
      title: 'Choose your program',
      description: 'Explore the program directory and select the course that matches your goals.',
    },
    {
      title: 'Complete the application',
      description: 'Submit the online form with accurate personal and academic information.',
    },
    {
      title: 'Share your documents',
      description: 'Provide the required certified academic and identification documents.',
    },
    {
      title: 'Complete admission',
      description: 'Attend an interview if requested, receive a decision and finalise enrolment.',
    },
  ],
  documents: [
    { item: 'Completed application form' },
    { item: 'Certified academic transcripts' },
    { item: 'Birth certificate' },
    { item: 'National ID card or passport' },
    { item: 'Four passport-size photographs' },
    { item: 'Medical certificate' },
  ],
}

const campusDirectory = (displayStyle: 'compact' | 'detailed'): LayoutBlock => ({
  blockName: displayStyle === 'compact' ? 'Campus contacts' : 'Our campuses',
  blockType: 'campusDirectory',
  eyebrow: displayStyle === 'compact' ? 'Find and contact us' : 'One institution, four locations',
  heading:
    displayStyle === 'compact'
      ? 'Speak with the campus closest to you.'
      : 'Healthcare education within reach.',
  intro:
    displayStyle === 'compact'
      ? 'Our main contact offices are in Douala and Buea, and we also serve students from Bafoussam and Maroua.'
      : 'Each SDU Institute campus brings practical, career-focused healthcare education closer to the communities it serves.',
  campuses: sharedCampuses,
  displayStyle,
})

const campusFacilities: LayoutBlock = {
  blockName: 'Campus facilities',
  blockType: 'highlights',
  eyebrow: 'Built for practice',
  heading: 'Facilities that make learning tangible.',
  intro:
    'Our campuses are equipped to support practical healthcare education in safe, focused learning environments.',
  columns: '2',
  tone: 'tinted',
  items: [
    {
      icon: 'laboratory',
      title: 'Laboratory equipment',
      description: 'Modern microscopy, clinical chemistry equipment and hematology analysers.',
    },
    {
      icon: 'care',
      title: 'Clinical training',
      description: 'Simulation laboratories, hospital partnerships and skills assessment centres.',
    },
  ],
}

const isContentBlock = (block: LayoutBlock, name?: string) =>
  block.blockType === 'content' && (name === undefined || block.blockName === name)

export const modernizePageLayout = (slug: string, layout: unknown[]): LayoutBlock[] => {
  const blocks = layout.filter((block): block is LayoutBlock =>
    Boolean(block && typeof block === 'object' && !Array.isArray(block)),
  )

  if (slug === 'home') {
    return blocks.map((block) =>
      isContentBlock(block, 'University Overview') ? universityHighlights : block,
    )
  }

  if (slug === 'about') {
    return blocks.map((block) => {
      if (isContentBlock(block, 'University History')) {
        return {
          blockName: 'University history',
          blockType: 'editorialStory',
          eyebrow: 'University history',
          heading: 'Our story',
          body: 'St. David’s University Institute was established to help address the shortage of qualified healthcare professionals in Cameroon and the wider Central African region. From humble beginnings, the institute has grown into a multi-campus learning community with locations in Douala, Buea, Bafoussam and Maroua, serving students from Cameroon and neighbouring countries.',
          marker: 'Our story',
          pullQuote: 'Four campuses. One practical mission.',
          layout: 'visualLeft',
          tone: 'light',
        }
      }
      if (isContentBlock(block, 'Core Values')) return coreValues
      if (isContentBlock(block, 'Leadership Team')) {
        return {
          blockName: 'Leadership and governance',
          blockType: 'editorialStory',
          eyebrow: 'Academic leadership',
          heading: 'Leadership & governance',
          body: 'Our institution is led by experienced healthcare professionals and educators with decades of combined experience in medical education, clinical practice and healthcare administration. Faculty members bring expertise from state universities and regional hospitals, connecting academic quality with practical training.',
          marker: 'People first',
          pullQuote: 'Experienced educators. Clinically grounded teaching.',
          layout: 'visualRight',
          tone: 'tinted',
        }
      }
      return block
    })
  }

  if (slug === 'programs') {
    const obsoleteProgramBlocks = new Set([
      'English Program List',
      'French Programs',
      'French Program List',
    ])

    return blocks.flatMap((block) => {
      if (isContentBlock(block, 'English Programs')) return [programTracks]
      if (
        block.blockType === 'content' &&
        typeof block.blockName === 'string' &&
        obsoleteProgramBlocks.has(block.blockName)
      ) {
        return []
      }
      if (isContentBlock(block, 'Program Features')) return [programHighlights]
      return [block]
    })
  }

  if (slug === 'admissions') {
    const obsoleteAdmissionsBlocks = new Set([
      'Requirements by Program',
      'Application Process',
      'Required Documents',
      'Academic Calendar',
    ])

    return blocks.flatMap((block) => {
      if (isContentBlock(block, 'Admission Requirements')) return [admissionsGuide]
      if (
        block.blockType === 'content' &&
        typeof block.blockName === 'string' &&
        obsoleteAdmissionsBlocks.has(block.blockName)
      ) {
        return []
      }
      return [block]
    })
  }

  if (slug === 'campuses') {
    return blocks.map((block) => {
      if (isContentBlock(block) && !block.blockName) return campusDirectory('detailed')
      if (isContentBlock(block, 'Campus Facilities')) return campusFacilities
      return block
    })
  }

  if (slug === 'contact') {
    return blocks.flatMap((block) => {
      if (isContentBlock(block, 'Campus Locations')) return [campusDirectory('compact')]
      if (isContentBlock(block, 'Campus Details')) return []
      return [block]
    })
  }

  return blocks
}
