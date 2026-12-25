import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import type { AcademicProgram, Config, Footer, FormSubmission, Media, Page, SchoolCalendar, User } from '../../src/payload-types'

const origin = 'http://127.0.0.1:8791'
const suffix = randomUUID().slice(0, 8)
const richText = (text: string) => ({
  root: {
    type: 'root',
    children: [
      {
        type: 'paragraph',
        children: [{ type: 'text', text, version: 1, detail: 0, format: 0, mode: 'normal', style: '' }],
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
      },
    ],
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
  },
})

function request(path: string, init?: RequestInit) {
  const url = new URL(path, origin)
  assert.equal(url.origin, origin, 'Smoke tests must stay on the local Worker')
  return fetch(url, { ...init, redirect: 'manual', signal: AbortSignal.timeout(25_000) })
}

async function expectOK(response: Response) {
  if (!response.ok) {
    const payload = await response.text()
    throw new Error(`${new URL(response.url).pathname} returned ${response.status}: ${payload.slice(0, 450)}`)
  }
  return response
}

async function json<T>(response: Response): Promise<T> {
  return (await response.json()) as T
}

function relationID(relation: { id: string } | string) {
  return typeof relation === 'object' ? relation.id : relation
}

async function assertPage(path: string, text: string, headers?: HeadersInit) {
  const response = await expectOK(await request(path, { headers }))
  assert.ok((await response.text()).includes(text), `${path} is missing "${text}"`)
}

async function write(path: string, data: object, cookie?: string, method = 'POST') {
  const headers = new Headers({ 'Content-Type': 'application/json' })
  if (cookie) headers.set('Cookie', cookie)
  return expectOK(await request(path, { method, headers, body: JSON.stringify(data) }))
}

await assertPage('/', 'St. David University')
await assertPage('/admin', 'Create first user')
const init = await expectOK(await request('/api/users/init'))
assert.equal((await json<{ initialized: boolean }>(init)).initialized, false, 'Use a fresh local D1 database')
const credentials = { email: `local-${suffix}@example.invalid`, password: `Sm0ke-${randomUUID()}!` }
await write('/api/users/first-register', credentials)
const login = await write('/api/users/login', credentials)
const cookie = login.headers.get('set-cookie')?.split(';')[0]
assert.ok(cookie && cookie.startsWith('payload-token='))
const session = await expectOK(await request('/api/users/me', { headers: { Cookie: cookie } }))
assert.equal((await json<{ user: User }>(session)).user.email, credentials.email)
await assertPage('/admin', 'SDU Institute', { Cookie: cookie })
assert.equal((await request('/api/users')).status, 403)
assert.equal((await request('/api/form-submissions')).status, 403)
console.log('Home, CMS registration, login, session and access controls passed')

const create = async <C extends keyof Config['collections']>(slug: C, data: object) =>
  (await json<{ doc: Config['collections'][C] }>(await write(`/api/${slug}`, data, cookie))).doc

// Preserve an existing ObjectID-shaped value as a D1 text ID.
const department = await create('departments', {
  _status: 'published',
  id: '507f1f77bcf86cd799439011',
  title: `Smoke Health Sciences ${suffix}`,
  slug: `smoke-department-${suffix}`,
})
assert.equal(department.id, '507f1f77bcf86cd799439011')
const program = await create('academic-programs', {
  _status: 'published',
  title: `Smoke Nursing ${suffix}`,
  slug: `smoke-nursing-${suffix}`,
  programType: 'HND',
  duration: '3 years',
  department: department.id,
  specialties: [{ specialty: 'Clinical practice' }],
  entryRequirements: [{ requirement: 'Local fixture only' }],
})
const programResult = await expectOK(await request(`/api/academic-programs/${program.id}?depth=1`))
assert.equal(relationID((await json<AcademicProgram>(programResult)).department), department.id)
await assertPage(`/academic-programs/${program.slug}`, program.title)
await assertPage(`/departments/${department.slug}`, department.title)

const event = await create('events', {
  _status: 'published',
  title: `Smoke Orientation ${suffix}`,
  slug: `smoke-orientation-${suffix}`,
  eventType: 'orientation',
  description: richText('Local orientation fixture'),
  startDate: '2030-09-01T08:00:00.000Z',
  location: 'Local fixture campus',
  targetAudience: 'students',
  department: department.id,
})
await assertPage(`/events/${event.slug}`, event.title)
const calendar = await create('school-calendar', {
  title: `Smoke Calendar ${suffix}`,
  academicYear: '2030-2031',
  calendarType: 'academic',
  startDate: '2030-09-01T08:00:00.000Z',
  endDate: '2030-09-01T17:00:00.000Z',
  affectedPrograms: [program.id],
  departments: [department.id],
})
const calendarResult = await expectOK(await request(`/api/school-calendar/${calendar.id}?depth=1`))
const savedCalendar = await json<SchoolCalendar>(calendarResult)
assert.equal(relationID(savedCalendar.affectedPrograms![0]), program.id)
assert.equal(relationID(savedCalendar.departments![0]), department.id)
console.log('Program, department, event and school calendar relationships passed')

const upload = async (filename: string, file: Blob) => {
  const form = new FormData()
  form.set('_payload', JSON.stringify({ alt: 'SDU local smoke fixture' }))
  form.set('file', file, filename)
  const response = await expectOK(
    await request('/api/media', { method: 'POST', headers: { Cookie: cookie }, body: form }),
  )
  return (await json<{ doc: Media }>(response)).doc
}
const fixture = 'SDU local R2 fixture\n'
const textMedia = await upload(`sdu-${suffix}.txt`, new Blob([fixture], { type: 'text/plain' }))
assert.equal(textMedia.prefix, 'sdu-media')
assert.ok(textMedia.url)
const file = await expectOK(await request(textMedia.url))
assert.equal(await file.text(), fixture)

const imageBytes = await readFile(new URL('../../src/endpoints/seed/image-hero1.webp', import.meta.url))
const image = await upload(`sdu-${suffix}.webp`, new Blob([imageBytes], { type: 'image/webp' }))
assert.ok(image.sizes?.thumbnail?.url, 'Expected an image thumbnail variant')
const thumbnail = await expectOK(await request(image.sizes.thumbnail.url))
assert.match(thumbnail.headers.get('content-type') ?? '', /^image\//)
assert.ok((await thumbnail.arrayBuffer()).byteLength > 0)
console.log('R2 upload bytes and Images-generated thumbnail passed')

await write('/api/globals/footer', {
  brand: { logo: image.id, title: 'Footer smoke brand', subtitle: 'Footer smoke subtitle', homeURL: '/apply', description: 'Footer smoke description' },
  display: { showThemeSelector: false },
  navigation: { heading: 'Footer smoke navigation', ariaLabel: 'Footer smoke links' },
  navItems: [{ link: { type: 'custom', url: '/departments', label: 'Footer smoke departments' } }],
  contact: {
    heading: 'Footer smoke contact',
    email: 'footer@example.invalid',
    whatsappNumber: '+237670503098',
    whatsappLabel: 'Footer smoke WhatsApp',
    whatsappMessage: 'Footer smoke greeting',
    location: 'Footer smoke campus',
  },
  bottom: { copyright: 'Footer smoke © {year}', tagline: 'Footer smoke tagline' },
}, cookie)
const savedFooter = await json<Footer>(await expectOK(await request('/api/globals/footer?depth=1')))
assert.ok(savedFooter.brand?.logo)
assert.equal(relationID(savedFooter.brand.logo), image.id)
const home = await expectOK(await request('/'))
const footer = (await home.text()).match(/<footer\b[\s\S]*?<\/footer>/)?.[0]
assert.ok(footer, 'The homepage renders the footer')
for (const text of [
  'Footer smoke brand', 'Footer smoke subtitle', 'Footer smoke description', 'Footer smoke navigation',
  'Footer smoke links', 'Footer smoke departments', 'Footer smoke contact', 'mailto:footer@example.invalid',
  'wa.me/237670503098?text=Footer%20smoke%20greeting', 'Footer smoke WhatsApp', 'Footer smoke campus',
  `Footer smoke © ${new Date().getFullYear()}`, 'Footer smoke tagline', 'Built by ChristDev',
]) {
  assert.ok(footer.includes(text), `The rendered footer is missing "${text}"`)
}
assert.match(footer, /href="https:\/\/christdev\.com\/"/)
assert.ok(!footer.includes('Choose display theme'))
console.log('Editable footer, media upload selection and fixed ChristDev credit passed')

const pageBody = {
  title: `Smoke Page ${suffix}`,
  slug: `smoke-page-${suffix}`,
  hero: { type: 'none' },
  layout: [
    {
      blockType: 'content',
      columns: [{ size: 'full', richText: richText('Local D1 layout fixture') }],
    },
    { blockType: 'mediaBlock', media: image.id },
  ],
}
const page = (await json<{ doc: Page }>(await write('/api/pages?draft=true', pageBody, cookie))).doc
assert.equal(page._status, 'draft')
assert.ok(page.slug)
assert.equal((await request(`/${page.slug}`)).status, 404)
await write(`/api/pages/${page.id}`, { ...pageBody, _status: 'published' }, cookie, 'PATCH')
const published = await expectOK(await request(`/api/pages/${page.id}?depth=1`))
const mediaBlock = (await json<Page>(published)).layout[1]
assert.ok(mediaBlock.blockType === 'mediaBlock' && typeof mediaBlock.media === 'object')
assert.equal(mediaBlock.media.id, image.id)
await assertPage(`/${page.slug}`, 'Local D1 layout fixture')
const renderedPage = await expectOK(await request(`/${page.slug}`))
const renderedImage = (await renderedPage.text())
  .match(/<img\b[^>]*>/g)
  ?.find((element) => element.includes('alt="SDU local smoke fixture"'))
const renderedSource = renderedImage?.match(/\ssrc="([^"]+)"/)?.[1].replaceAll('&amp;', '&')
assert.ok(renderedSource, 'The published page renders the included R2 image')
const renderedSourceURL = new URL(renderedSource, origin)
assert.ok([origin, 'https://sduinstitute.com'].includes(renderedSourceURL.origin))
assert.ok(renderedSourceURL.pathname.startsWith('/api/media/file/'))
assert.equal(renderedSourceURL.searchParams.get('prefix'), 'sdu-media')
assert.ok(renderedSourceURL.searchParams.has('v'), 'The cache tag preserves the prefix query')
const renderedFile = await expectOK(await request(renderedSourceURL.pathname + renderedSourceURL.search))
assert.match(renderedFile.headers.get('content-type') ?? '', /^image\//)
await assertPage('/pages-sitemap.xml', page.slug)
await assertPage('/sitemap.xml', '/pages-sitemap.xml')
await assertPage('/sitemap.xml', '/posts-sitemap.xml')
console.log('Draft access, block media, rendered R2 images, publishing and sitemap index passed')

const application = await create('forms', {
  title: 'Online Application Form',
  confirmationType: 'message',
  confirmationMessage: richText('Local submission received'),
  fields: [{ blockType: 'text', name: 'message', label: 'Local message', required: true }],
})
await assertPage(`/apply?program=${program.slug}`, 'We have preselected it')
const submission = await write('/api/form-submissions', {
  form: application.id,
  submissionData: [{ field: 'message', value: 'Local synthetic submission' }],
})
const submissionDoc = (await json<{ doc: FormSubmission }>(submission)).doc
const privateResult = await expectOK(
  await request(`/api/form-submissions/${submissionDoc.id}?depth=0`, { headers: { Cookie: cookie } }),
)
assert.equal((await json<FormSubmission>(privateResult)).submissionData?.[0].value, 'Local synthetic submission')
console.log('Application form rendering, submission storage and private access passed')
