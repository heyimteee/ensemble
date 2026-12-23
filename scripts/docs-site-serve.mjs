#!/usr/bin/env node
/**
 * Serve the built Pages artifact the way GitHub Pages does: the landing page at
 * /ensemble/, the docs at /ensemble/docs/, clean URLs, and the root 404.
 *
 * Usage: node scripts/docs-site-serve.mjs [--port 4173]
 */
import { createReadStream, existsSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join, normalize } from "node:path"
import { PAGES_BASE, PAGES_DIR } from "../docs/.vitepress/site-data.mjs"

const portIndex = process.argv.indexOf("--port")
const port = Number(portIndex >= 0 ? process.argv[portIndex + 1] : 4173)
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".cast": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
}

function resolveFile(pathname) {
  const rel = normalize(decodeURIComponent(pathname.slice(PAGES_BASE.length))).replace(/^(\.\.[/\\])+/, "")
  const base = join(PAGES_DIR, rel)
  for (const candidate of [base, `${base}.html`, join(base, "index.html")]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate
  }
  return undefined
}

createServer((request, response) => {
  const { pathname } = new URL(request.url ?? "/", "http://localhost")
  if (pathname === "/" || pathname === PAGES_BASE.slice(0, -1)) {
    response.writeHead(302, { location: PAGES_BASE }).end()
    return
  }
  const file = pathname.startsWith(PAGES_BASE) ? resolveFile(pathname) : undefined
  const status = file ? 200 : 404
  const served = file ?? join(PAGES_DIR, "404.html")
  response.writeHead(status, { "content-type": TYPES[extname(served)] ?? "application/octet-stream" })
  createReadStream(served).pipe(response)
}).listen(port, "127.0.0.1", () => {
  console.log(`Ensemble site: http://127.0.0.1:${port}${PAGES_BASE}`)
})
