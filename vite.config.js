import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createServer, defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const SITE = 'https://www.rashmin.tech'
const BUILD_DATE = new Date().toISOString().slice(0, 10)

// replace exactly one known string, and fail the build loudly if index.html drifted
const swap = (html, from, to) => {
  if (!html.includes(from)) throw new Error(`prerender: "${from.slice(0, 60)}" not found in index.html`)
  return html.replace(from, to)
}

const HOME_TITLE = 'Rashmin Chaudhari · Growth and product, ex-eigi.ai'
const ME = { '@type': 'Person', name: 'Rashmin Chaudhari', url: `${SITE}/` }

// a search-snippet-sized description: the first paragraph, cut at a word near 155 characters
const describe = (text, max = 155) =>
  text.length <= max ? text : `${text.slice(0, text.lastIndexOf(' ', max - 1))}…`

const escapeAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// turn the home page's <head> into another page's: title, description, canonical, og tags, JSON-LD
const retarget = (html, { title, desc, path, ogType, jsonLd }) => {
  const url = `${SITE}${path}`
  html = swap(html, `<title>${HOME_TITLE}</title>`, `<title>${escapeAttr(title)}</title>`)
  html = swap(html, `<meta property="og:title" content="${HOME_TITLE}" />`, `<meta property="og:title" content="${escapeAttr(title)}" />`)
  html = html.replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*"/g, `$1${escapeAttr(desc)}"`)
  html = swap(html, `<link rel="canonical" href="${SITE}/" />`, `<link rel="canonical" href="${url}" />`)
  html = swap(html, `<meta property="og:url" content="${SITE}/" />`, `<meta property="og:url" content="${url}" />`)
  html = swap(html, '<meta property="og:type" content="profile" />', `<meta property="og:type" content="${ogType}" />`)
  // the home page's Person JSON-LD only belongs on the home page
  html = html.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
  return swap(html, '</head>', `  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n  </head>`)
}

const authorOf = (n) => (n.author ? { '@type': 'Person', name: n.author } : ME)

const notesIndexPage = (html, notes) =>
  retarget(html, {
    title: 'Notes · Rashmin Chaudhari',
    desc: 'Rashmin Chaudhari’s notes on AI agents, forward-deployed engineers (FDEs), AI-native businesses, and building in the foothills of the singularity.',
    path: '/notes',
    ogType: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'Notes · Rashmin Chaudhari',
      url: `${SITE}/notes`,
      author: ME,
      blogPost: notes.map((n) => ({
        '@type': 'BlogPosting',
        headline: n.title,
        datePublished: n.date,
        url: `${SITE}/notes/${n.id}`,
        author: authorOf(n),
      })),
    },
  })

const notePage = (html, n) =>
  retarget(html, {
    title: `${n.title} · ${n.author ?? 'Rashmin Chaudhari'}`,
    desc: describe(n.body[0]),
    path: `/notes/${n.id}`,
    ogType: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: n.title,
      description: describe(n.body[0]),
      articleBody: n.body.join('\n\n'),
      datePublished: n.date,
      dateModified: n.date,
      url: `${SITE}/notes/${n.id}`,
      mainEntityOfPage: `${SITE}/notes/${n.id}`,
      author: authorOf(n),
      publisher: ME,
      isPartOf: { '@type': 'Blog', name: 'Notes · Rashmin Chaudhari', url: `${SITE}/notes` },
    },
  })

// every page with the date it last changed; notes use their own date
const sitemap = (notes, today) => {
  const latest = notes.map((n) => n.date).sort().at(-1)
  const urls = [
    [`${SITE}/`, today],
    [`${SITE}/notes`, latest],
    ...notes.map((n) => [`${SITE}/notes/${n.id}`, n.date]),
  ]
  const body = urls.map(([loc, lastmod]) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}

// After the client build, render each page to HTML and put it inside #root,
// so crawlers that don't run JavaScript (most AI bots) still see all the text.
// dist/index.html is the tabbed home page, dist/notes.html is /notes, and
// Each deploy renames the stylesheet and the old file 404s, so a tab saved
// before a deploy (phones restore these) would reload as bare HTML. The CSS is
// small, so it goes inside each page and there is no separate file to lose.
async function inlineCss(html) {
  const links = [...html.matchAll(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/g)]
  for (const [tag, href] of links) {
    const css = await readFile(`dist${href}`, 'utf8')
    html = html.replace(tag, () => `<style>${css}</style>`)
  }
  return html
}

// dist/notes/<id>.html is each note (Vercel's cleanUrls serves them without .html).
function prerender() {
  return {
    name: 'prerender',
    apply: 'build',
    async closeBundle() {
      const server = await createServer({
        server: { middlewareMode: true },
        appType: 'custom',
        logLevel: 'error',
        // only used for SSR renders; skip the browser dep scan it would otherwise start
        optimizeDeps: { noDiscovery: true, include: [] },
      })
      try {
        const { render, notes } = await server.ssrLoadModule('/src/entry-server.jsx')
        const template = await inlineCss(await readFile('dist/index.html', 'utf8'))
        const root = (page) => `<div id="root">${render(page)}</div>`
        const empty = '<div id="root"></div>'
        await writeFile('dist/index.html', swap(template, empty, root('home')))
        await writeFile('dist/notes.html', swap(notesIndexPage(template, notes), empty, root('notes')))
        await mkdir('dist/notes', { recursive: true })
        for (const n of notes) {
          await writeFile(`dist/notes/${n.id}.html`, swap(notePage(template, n), empty, root(`notes/${n.id}`)))
        }
        await writeFile('dist/sitemap.xml', sitemap(notes, BUILD_DATE))
      } finally {
        await server.close()
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), prerender()],
  define: {
    'import.meta.env.BUILD_DATE': JSON.stringify(BUILD_DATE),
  },
})
