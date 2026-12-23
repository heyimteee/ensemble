// Ensemble landing page interactions. Plain ES module, no dependencies.
// Every animation pauses off screen or in a hidden tab and respects reduced motion.

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
const $ = (selector, root = document) => root.querySelector(selector)
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]

/* ---------- Nav state ---------- */
const nav = $("[data-nav]")
const onScrollNav = () => nav?.classList.toggle("is-scrolled", window.scrollY > 8)
onScrollNav()
window.addEventListener("scroll", onScrollNav, { passive: true })

/* ---------- Copy buttons ---------- */
for (const box of $$("[data-copy]")) {
  const button = $("button", box)
  button?.addEventListener("click", async () => {
    const text = box.getAttribute("data-copy") ?? ""
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const area = document.createElement("textarea")
      area.value = text
      area.setAttribute("readonly", "")
      area.style.position = "fixed"
      area.style.opacity = "0"
      document.body.append(area)
      area.select()
      document.execCommand("copy")
      area.remove()
    }
    box.classList.add("is-copied")
    button.setAttribute("aria-label", "Copied")
    setTimeout(() => {
      box.classList.remove("is-copied")
      button.setAttribute("aria-label", "Copy install command")
    }, 1800)
  })
}

/* ---------- Scroll reveals ---------- */
const revealables = $$(".reveal")
if (reduced || !("IntersectionObserver" in window)) {
  for (const element of revealables) element.classList.add("in")
} else {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add("in")
      observer.unobserve(entry.target)
    }
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 })
  for (const element of revealables) observer.observe(element)
}

/* ---------- Pointer spotlight ---------- */
if (!reduced && window.matchMedia("(hover: hover)").matches) {
  for (const tile of $$("[data-spot]")) {
    tile.addEventListener("pointermove", (event) => {
      const rect = tile.getBoundingClientRect()
      tile.style.setProperty("--mx", `${event.clientX - rect.left}px`)
      tile.style.setProperty("--my", `${event.clientY - rect.top}px`)
    })
  }
  const stage = $("[data-tilt]")
  const tui = $(".tui", stage ?? document)
  if (stage && tui) {
    stage.addEventListener("pointermove", (event) => {
      const rect = stage.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      tui.style.setProperty("--ry", `${(x * 4).toFixed(2)}deg`)
      tui.style.setProperty("--rx", `${(-y * 3).toFixed(2)}deg`)
    })
    stage.addEventListener("pointerleave", () => {
      tui.style.setProperty("--ry", "0deg")
      tui.style.setProperty("--rx", "0deg")
    })
  }
}

/* ---------- Scroll scenes ----------
   One passive scroll listener and one rAF per frame. Each scene writes a 0..1
   progress custom property; CSS turns it into transform/opacity. */
const clamp01 = (value) => Math.min(1, Math.max(0, value))
const root = document.documentElement
const scenes = []

// Hero stage rises and un-tilts as it scrolls into view.
const stage = $("[data-scene='stage'] .stage")
if (stage && !reduced) {
  scenes.push(() => {
    const rect = stage.getBoundingClientRect()
    const v = clamp01((window.innerHeight - rect.top) / (window.innerHeight * 0.75))
    stage.style.setProperty("--sv", (0.35 + v * 0.65).toFixed(3))
  })
}

// Pinned convergence: four sessions collapse into one group chat.
const converge = $("[data-scene='converge']")
if (converge && !reduced) {
  converge.classList.add("is-live")
  scenes.push(() => {
    const rect = converge.getBoundingClientRect()
    const travel = rect.height - window.innerHeight
    converge.style.setProperty("--p", clamp01(-rect.top / travel).toFixed(4))
  })
}

// How it works: horizontal pinned track when wide, drawn timeline when narrow.
const how = $("[data-scene='how']")
const track = how ? $("[data-track]", how) : null
const steps = track ? $$(".step", track) : []
const wide = window.matchMedia("(min-width: 1081px)")
let travel = 0
function layoutHow() {
  if (!how || !track) return
  const useTrack = wide.matches && !reduced
  how.classList.toggle("how--track", useTrack)
  how.classList.toggle("is-live", useTrack)
  if (useTrack) {
    travel = Math.max(0, track.scrollWidth - window.innerWidth)
    how.style.setProperty("--how-h", `${window.innerHeight + travel}px`)
  } else {
    how.style.removeProperty("--how-h")
    how.style.removeProperty("--tx")
  }
}
if (how && track) {
  layoutHow()
  wide.addEventListener?.("change", () => { layoutHow(); frame() })
  scenes.push(() => {
    const rect = how.getBoundingClientRect()
    let progress
    let active
    if (how.classList.contains("how--track")) {
      progress = travel > 0 ? clamp01(-rect.top / travel) : 1
      how.style.setProperty("--tx", (progress * travel).toFixed(1))
      active = Math.min(steps.length - 1, Math.round(progress * (steps.length - 1)))
    } else {
      const anchor = window.innerHeight * 0.6
      progress = reduced ? 1 : clamp01((anchor - track.getBoundingClientRect().top) / track.offsetHeight)
      active = -1
      steps.forEach((step, index) => {
        if (step.getBoundingClientRect().top < anchor) active = index
      })
    }
    how.style.setProperty("--p", progress.toFixed(4))
    steps.forEach((step, index) => step.classList.toggle("is-active", index === active))
  })
}

// CTA headline: letters fly in from scattered positions and assemble.
const assemble = $("[data-assemble]")
if (assemble) {
  const text = assemble.textContent.trim()
  assemble.setAttribute("aria-label", text)
  assemble.textContent = ""
  let seed = 7
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280) * 2 - 1
  text.split(" ").forEach((word, wordIndex, words) => {
    const wrap = document.createElement("span")
    wrap.className = "word"
    wrap.setAttribute("aria-hidden", "true")
    for (const char of word) {
      const span = document.createElement("span")
      span.className = "ch"
      span.textContent = char
      span.style.setProperty("--ax", (rand() * 160).toFixed(0))
      span.style.setProperty("--ay", (rand() * 120 + 40).toFixed(0))
      span.style.setProperty("--ar", (rand() * 50).toFixed(0))
      wrap.append(span)
    }
    assemble.append(wrap)
    if (wordIndex < words.length - 1) assemble.append(" ")
  })
  if (!reduced) {
    scenes.push(() => {
      const rect = assemble.getBoundingClientRect()
      const q = clamp01((window.innerHeight * 0.95 - rect.top) / (window.innerHeight * 0.5))
      const eased = 1 - Math.pow(1 - q, 3)
      assemble.style.setProperty("--q", eased.toFixed(4))
    })
  }
}

// Page progress in the nav.
scenes.push(() => {
  const max = root.scrollHeight - window.innerHeight
  nav?.style.setProperty("--sp", max > 0 ? clamp01(window.scrollY / max).toFixed(4) : "0")
})

let queued = false
function frame() {
  queued = false
  for (const scene of scenes) scene()
}
const requestFrame = () => {
  if (!queued) {
    queued = true
    requestAnimationFrame(frame)
  }
}
window.addEventListener("scroll", requestFrame, { passive: true })
window.addEventListener("resize", () => { layoutHow(); requestFrame() }, { passive: true })
frame()

/* ---------- Hero TUI demo ---------- */
const demo = $("[data-demo]")
if (demo) runDemo(demo)

function runDemo(root) {
  const log = $("[data-log]", root)
  const work = $("[data-work]", root)
  const composer = $("[data-composer]", root)
  const composerBox = composer.parentElement
  const native = $("[data-native]", root)
  const nativeLog = $("[data-native-log]", root)
  const keycast = $("[data-keycast]", root)
  const hops = $("[data-hops]", root)
  const hopBar = $("[data-hop-bar]", root)
  const roster = Object.fromEntries($$("[data-agent]", root).map((li) => [li.dataset.agent, li]))

  let visible = true
  let tabVisible = !document.hidden
  const running = () => visible && tabVisible
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      for (const entry of entries) visible = entry.isIntersecting
    }, { threshold: 0.05 }).observe(root)
  }
  document.addEventListener("visibilitychange", () => { tabVisible = !document.hidden })

  // A wait that only advances while the demo is on screen.
  const wait = (ms) => new Promise((resolve) => {
    let remaining = ms
    const step = () => {
      if (running()) remaining -= 50
      if (remaining <= 0) resolve()
      else setTimeout(step, 50)
    }
    setTimeout(step, 50)
  })

  const AGENTS = {
    you: { name: "you", cls: "av--you", initial: "Y" },
    nova: { name: "Nova", cls: "av--nova", initial: "N", role: "leader" },
    ada: { name: "Ada", cls: "av--ada", initial: "A", role: "Build" },
    rook: { name: "Rook", cls: "av--rook", initial: "R", role: "Review" },
  }

  function el(tag, cls, html) {
    const node = document.createElement(tag)
    if (cls) node.className = cls
    if (html !== undefined) node.innerHTML = html
    return node
  }

  function trimLog() {
    while (log.children.length > 5) log.firstElementChild.remove()
  }

  function addMessage(agent, { synth = false } = {}) {
    const meta = AGENTS[agent]
    const row = el("div", `msg${synth ? " msg--synth" : ""}`)
    row.append(el("span", `av ${meta.cls}`, meta.initial))
    const body = el("div")
    body.append(el("div", "msg__who", `${meta.name}${meta.role ? `<small>${meta.role}</small>` : ""}`))
    const text = el("div", "msg__text", '<span class="typing"><i></i><i></i><i></i></span>')
    body.append(text)
    row.append(body)
    log.append(row)
    trimLog()
    return text
  }

  async function stream(target, html, speed = 12) {
    // Stream visible characters while keeping inline markup intact.
    const tokens = html.match(/<[^>]+>[^<]*<\/[^>]+>|[^<]/g) ?? []
    target.innerHTML = ""
    let built = ""
    for (const token of tokens) {
      built += token
      target.innerHTML = built
      await wait(token.length > 1 ? speed * 3 : speed)
    }
  }

  async function type(text) {
    composerBox.classList.add("is-focused")
    composer.textContent = ""
    for (const char of text) {
      composer.textContent += char
      await wait(28)
    }
    await wait(350)
  }

  async function press(key) {
    keycast.textContent = key
    keycast.classList.add("is-on")
    await wait(650)
    keycast.classList.remove("is-on")
  }

  function addCard(agent, title, state, meta) {
    const info = AGENTS[agent]
    const card = el("div", "card")
    card.dataset.state = state
    card.innerHTML = `
      <div class="card__top"><span class="av ${info.cls}">${info.initial}</span><span class="card__agent">${info.name}</span><b class="s"></b></div>
      <div class="card__title">${title}</div>
      <div class="card__meta">${meta}</div>
      <div class="card__bar"><i></i></div>`
    work.append(card)
    setState(card, state)
    return card
  }

  const LABELS = { queued: "QUEUED", working: "WORKING", waiting: "WAITING", replied: "REPLIED" }
  function setState(card, state) {
    card.dataset.state = state
    const badge = $(".s", card)
    badge.className = `s s--${state}`
    badge.textContent = LABELS[state]
  }

  function setHops(count) {
    hops.textContent = `${count} / 8`
    hopBar.style.setProperty("--p", String(count / 8))
  }

  function working(agent, on) {
    roster[agent]?.classList.toggle("is-working", on)
  }

  function reset() {
    log.innerHTML = ""
    work.innerHTML = ""
    nativeLog.innerHTML = ""
    native.classList.remove("is-open")
    composer.textContent = ""
    composerBox.classList.remove("is-focused")
    setHops(0)
    for (const li of Object.values(roster)) li.classList.remove("is-working", "is-active")
  }

  if (reduced) {
    renderFinal()
    return
  }

  function renderFinal() {
    reset()
    const you = addMessage("you")
    you.textContent = "Add CSV export to notes and get it reviewed."
    const nova = addMessage("nova")
    nova.innerHTML = 'On it. <span class="mention">$Ada</span> builds the export, <span class="mention">$Rook</span> reviews when it lands.'
    const ada = addMessage("ada")
    ada.innerHTML = "Added <code>exportCsv()</code> in src/export.ts with 4 tests."
    const rook = addMessage("rook")
    rook.innerHTML = "Reviewed. Empty notes now export a header row. Approved."
    const synth = addMessage("nova", { synth: true })
    synth.innerHTML = "Done: CSV export is in, reviewed, and tests pass."
    setState(addCard("ada", "Build CSV export", "replied", "hop 1 · depth 1"), "replied")
    setState(addCard("rook", "Review CSV export", "replied", "hop 2 · depth 1"), "replied")
    setHops(2)
  }

  async function loop() {
    for (;;) {
      reset()
      await wait(900)
      await press("i")
      await type("Add CSV export to notes and get it reviewed.")
      await press("⏎")
      const you = addMessage("you")
      you.textContent = composer.textContent
      composer.textContent = ""
      composerBox.classList.remove("is-focused")
      await wait(500)

      roster.nova.classList.add("is-active")
      working("nova", true)
      const nova = addMessage("nova")
      await wait(900)
      await stream(nova, 'On it. <span class="mention">$Ada</span> builds the export, <span class="mention">$Rook</span> reviews when it lands.')
      working("nova", false)
      const adaCard = addCard("ada", "Build CSV export", "queued", "hop 1 · depth 1")
      setHops(1)
      await wait(500)
      const rookCard = addCard("rook", "Review CSV export", "queued", "hop 2 · depth 1 · after Ada")
      setHops(2)
      await wait(700)

      setState(adaCard, "working")
      working("ada", true)
      await wait(1400)

      // Peek into the native session underneath.
      adaCard.classList.add("is-focus")
      await press("o")
      native.classList.add("is-open")
      const lines = [
        ["tool", "read", "src/notes.ts"],
        ["tool", "edit", 'src/export.ts <span class="add">+42</span>'],
        ["tool", "edit", 'test/export.test.ts <span class="add">+31</span>'],
        ["tool", "bash", "npm test"],
        ["ok", "", "✓ 4 passed"],
      ]
      for (const [kind, tool, text] of lines) {
        const line = el("div", `nline${kind === "ok" ? " ok" : ""}`, kind === "ok" ? text : `<span class="tool">${tool}</span><span>${text}</span>`)
        nativeLog.append(line)
        await wait(kind === "ok" ? 700 : 520)
      }
      await wait(900)
      await press("F2")
      native.classList.remove("is-open")
      adaCard.classList.remove("is-focus")
      await wait(400)

      const ada = addMessage("ada")
      await wait(600)
      await stream(ada, "Added <code>exportCsv()</code> in src/export.ts with 4 tests.")
      setState(adaCard, "replied")
      working("ada", false)
      await wait(700)

      setState(rookCard, "working")
      working("rook", true)
      const rook = addMessage("rook")
      await wait(1500)
      await stream(rook, "Reviewed. Empty notes now export a header row. Approved.")
      setState(rookCard, "replied")
      working("rook", false)
      await wait(700)

      working("nova", true)
      const synth = addMessage("nova", { synth: true })
      await wait(900)
      await stream(synth, "Done: CSV export is in, reviewed, and tests pass.")
      working("nova", false)
      await wait(3600)
    }
  }

  loop()
}
