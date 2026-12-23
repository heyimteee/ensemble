#!/usr/bin/env node
/**
 * Landing page and Pages-root artifacts.
 *
 * VitePress builds the documentation into `<pages>/docs/` (served at
 * /ensemble/docs/). This script runs after it and owns the Pages root:
 *
 * - copies the hand-built landing page from docs/.vitepress/landing/;
 * - writes a meta-refresh stub at every pre-move docs URL (/ensemble/<route>)
 *   so old links, search results, and bookmarks land on /ensemble/docs/<route>;
 * - writes the root 404, sitemap, robots.txt, llms.txt copies, and .nojekyll;
 * - asserts the landing has no external requests or analytics and that every
 *   local link it makes resolves inside the built artifact.
 *
 * Usage: node scripts/docs-landing.mjs
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import {
  BASE,
  DOCS_ROOT,
  LANDING_DIR,
  OUT_DIR,
  PAGES_BASE,
  PAGES_DIR,
  PAGES_ORIGIN,
  SITE_ORIGIN,
  markdownPages,
  redirects,
  sourceToRoute,
} from "../docs/.vitepress/site-data.mjs"

const pkg = JSON.parse(readFileSync(join(DOCS_ROOT, "..", "package.json"), "utf8"))
const VERSION = pkg.version
const LANDING_FILES = ["index.html", "404.html", "landing.css", "landing.js"]
const BUDGET_BYTES = { "index.html": 40_000, "landing.css": 56_000, "landing.js": 20_000 }
const EXTERNAL_ALLOWED = [/^https:\/\/github\.com\/heyimteee\/ensemble/, /^https:\/\/www\.npmjs\.com\/package\/@heyimteee\/ensemble/, /^https:\/\/heyimteee\.github\.io\/ensemble\//, /^http:\/\/www\.w3\.org\//]

function routeToOutFile(route) {
  if (route === "/") return "index.html"
  if (route.endsWith("/")) return `${route.slice(1)}index.html`
  return `${route.slice(1)}.html`
}

function stub(target, canonical) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved to the Ensemble docs</title>
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${target}">
<link rel="canonical" href="${canonical}">
<script>location.replace(${JSON.stringify(target)} + location.search + location.hash)</script>
</head>
<body>
<p>The Ensemble documentation moved to <a href="${target}">${canonical}</a>.</p>
</body>
</html>
`
}

function isStub(path) {
  return readFileSync(path, "utf8").includes("<title>Moved to the Ensemble docs</title>")
}

function write(path, contents) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, contents)
}

function copyLanding() {
  for (const file of LANDING_FILES) {
    const source = join(LANDING_DIR, file)
    const text = readFileSync(source, "utf8").replaceAll("__VERSION__", VERSION)
    write(join(PAGES_DIR, file), text)
  }
  copyFileSync(join(DOCS_ROOT, "public", "favicon.svg"), join(PAGES_DIR, "favicon.svg"))
  writeFileSync(join(PAGES_DIR, ".nojekyll"), "")
}

/** Every docs route that used to live at /ensemble/<route>. */
function legacyStubs() {
  let count = 0
  const docsRoutes = markdownPages().map(sourceToRoute)
  for (const route of docsRoutes) {
    if (route === "/") continue // the landing page owns /ensemble/
    const target = `${BASE}${route.replace(/^\/+/, "")}`
    write(join(PAGES_DIR, routeToOutFile(route)), stub(target, `${SITE_ORIGIN}${route.replace(/^\/+/, "")}`))
    count += 1
  }
  for (const [source, route] of Object.entries(redirects)) {
    // Repository-style keys such as `docs/index.html` land inside the built
    // docs tree. A redirect stub must never replace a page VitePress built.
    const output = join(PAGES_DIR, source.replace(/\.md$/, ".html"))
    if (output.startsWith(`${OUT_DIR}/`) && existsSync(output) && !isStub(output)) continue
    const target = `${BASE}${route.replace(/^\/+/, "")}`
    write(output, stub(target, `${SITE_ORIGIN}${route.replace(/^\/+/, "")}`))
    count += 1
  }
  return count
}

function rootArtifacts() {
  const docsSitemap = readFileSync(join(OUT_DIR, "sitemap.xml"), "utf8")
  const landingEntry = `<url><loc>${PAGES_ORIGIN}</loc></url>`
  write(join(PAGES_DIR, "sitemap.xml"), docsSitemap.replace(/(<urlset[^>]*>)/, `$1${landingEntry}`))
  write(join(PAGES_DIR, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${PAGES_ORIGIN}sitemap.xml\n`)
  for (const file of ["llms.txt", "llms-full.txt"]) {
    copyFileSync(join(OUT_DIR, file), join(PAGES_DIR, file))
  }
}

function localTarget(href) {
  const path = href.split("#")[0].split("?")[0]
  if (!path.startsWith(PAGES_BASE)) return undefined
  const rel = path.slice(PAGES_BASE.length)
  const candidates = rel === "" || rel.endsWith("/")
    ? [join(PAGES_DIR, rel, "index.html")]
    : [join(PAGES_DIR, rel), join(PAGES_DIR, `${rel}.html`), join(PAGES_DIR, rel, "index.html")]
  return candidates.find((candidate) => existsSync(candidate)) ?? candidates[0]
}

function verify() {
  const failures = []
  for (const file of LANDING_FILES) {
    const path = join(PAGES_DIR, file)
    if (!existsSync(path)) {
      failures.push(`${file}: missing from the Pages root`)
      continue
    }
    const text = readFileSync(path, "utf8")
    if (text.includes("__VERSION__")) failures.push(`${file}: unreplaced __VERSION__ placeholder`)
    const budget = BUDGET_BYTES[file]
    if (budget && Buffer.byteLength(text) > budget) failures.push(`${file}: ${Buffer.byteLength(text)} bytes exceeds the ${budget}-byte budget`)
    if (/googletagmanager|google-analytics|plausible\.io|posthog|segment\.(?:io|com)|umami\.is/i.test(text)) {
      failures.push(`${file}: contains an analytics reference`)
    }
    if (/<link[^>]+href="https?:\/\/(?!heyimteee\.github\.io)/i.test(text) || /<script[^>]+src="https?:/i.test(text) || /@import\s+url\(\s*["']?https?:/i.test(text)) {
      failures.push(`${file}: loads an external resource`)
    }
    if (!file.endsWith(".html")) continue
    for (const match of text.matchAll(/\bhref="([^"]+)"/g)) {
      const href = match[1]
      if (href.startsWith("#")) {
        const id = href.slice(1)
        if (id && !new RegExp(`id="${id}"`).test(text)) failures.push(`${file}: in-page link ${href} has no target`)
        continue
      }
      if (/^https?:/.test(href)) {
        if (!EXTERNAL_ALLOWED.some((pattern) => pattern.test(href))) failures.push(`${file}: unexpected external link ${href}`)
        continue
      }
      const target = localTarget(href)
      if (!target) failures.push(`${file}: link ${href} is outside ${PAGES_BASE}`)
      else if (!existsSync(target)) failures.push(`${file}: link ${href} does not resolve in the built site`)
    }
  }
  for (const file of ["favicon.svg", ".nojekyll", "sitemap.xml", "robots.txt", "llms.txt", "docs/index.html", "getting-started/quickstart.html"]) {
    if (!existsSync(join(PAGES_DIR, file))) failures.push(`${file}: missing from the Pages root`)
  }
  for (const route of markdownPages().map(sourceToRoute)) {
    const built = join(OUT_DIR, routeToOutFile(route))
    if (!existsSync(built) || isStub(built)) failures.push(`docs${route}: built page is missing or was replaced by a redirect stub`)
  }
  const index = readFileSync(join(PAGES_DIR, "index.html"), "utf8")
  if (!index.includes(`<link rel="canonical" href="${PAGES_ORIGIN}">`)) failures.push("index.html: canonical must be the Pages origin")
  return failures
}

if (!existsSync(join(OUT_DIR, "index.html"))) {
  console.error(`docs:landing: run vitepress build first; ${OUT_DIR} has no index.html`)
  process.exit(1)
}
copyLanding()
const stubs = legacyStubs()
rootArtifacts()
const failures = verify()
if (failures.length > 0) {
  for (const failure of failures) console.error(`docs:landing: ${failure}`)
  console.error(`docs:landing: ${failures.length} failure(s)`)
  process.exitCode = 1
} else {
  console.log(`docs:landing: ok (landing ${VERSION}, ${stubs} legacy redirect(s) into ${BASE})`)
}
