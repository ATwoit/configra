/* Configra site motion. Runs after site.js. Does nothing when the visitor prefers reduced motion. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const root = document.documentElement
  root.classList.add('motion')
  const css = (name) => getComputedStyle(root).getPropertyValue(name).trim()
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

  /* ---------------- headline: split into words for the opening sequence ---------------- */
  const h1 = $('.hero h1')
  if (h1) {
    const words = h1.textContent.trim().split(/\s+/)
    h1.setAttribute('aria-label', h1.textContent.trim())
    h1.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span></span>`).join(' ')
    // a language switch writes plain text back into the h1 — that is fine, the sequence only runs once
    new MutationObserver((m, ob) => { if (!h1.querySelector('.w')) { h1.removeAttribute('aria-label'); ob.disconnect() } }).observe(h1, { childList: true })
  }

  /* ---------------- scroll progress ---------------- */
  const top = $('.top')
  const bar = document.createElement('div'); bar.className = 'progress'; top.append(bar)

  /* ---------------- vendors: endless strip ---------------- */
  const vend = $('.vendors'), vul = vend && $('ul', vend)
  if (vul) {
    const m = document.createElement('div'); m.className = 'v-marquee'
    const tr = document.createElement('div'); tr.className = 'v-track'
    vul.replaceWith(m); m.append(tr); tr.append(vul)
    const copy = vul.cloneNode(true); copy.setAttribute('aria-hidden', 'true'); tr.append(copy)
    vend.classList.add('marq')
  }

  /* ---------------- reveal on scroll ---------------- */
  const mark = (sel, kind = '', stagger = false) => $$(sel).forEach((el, i) => {
    if (el.closest('.hero')) return
    el.dataset.rv = kind; if (stagger) el.style.setProperty('--i', i % 8)
  })
  mark('main h2'); mark('.sec-sub'); mark('.show-cap'); mark('.more-h')
  mark('.feat-list', 'left'); mark('.shot', 'zoom')
  ;['.more', '.steps', '.checks', '.tiers4', '.faq-list, .faq .wrap > div', '.foot-grid'].forEach(g => $$(g).forEach(box => {
    [...box.children].forEach((el, i) => { el.dataset.rv = ''; el.style.setProperty('--i', i % 9) })
  }))
  mark('.trial-strip'); mark('.pr-note, .pricing .wrap > p'); mark('.dl-in > *', '', true)
  const rvIO = new IntersectionObserver((es) => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); rvIO.unobserve(e.target) }
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })
  $$('[data-rv]').forEach(el => rvIO.observe(el))
  // groups with their own effect when seen
  const onceIO = new IntersectionObserver((es) => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); onceIO.unobserve(e.target); e.target.dispatchEvent(new Event('seen')) }
  }), { threshold: 0.3 })
  $$('.steps, .how').forEach(el => onceIO.observe(el))

  /* ---------------- showcase: tilt follows scroll ---------------- */
  const frame = $('#showFrame')
  let glow
  if (frame) {
    frame.classList.add('live'); frame.classList.remove('flat')
    glow = document.createElement('div'); glow.className = 'show-glow'; frame.parentElement.prepend(glow)
  }

  /* one scroll handler for everything scroll-linked */
  let ticking = false
  function onScroll() {
    ticking = false
    const h = document.documentElement.scrollHeight - innerHeight
    bar.style.transform = `scaleX(${h > 0 ? clamp(scrollY / h, 0, 1) : 0})`
    if (frame) {
      const r = frame.getBoundingClientRect()
      const p = clamp((innerHeight - r.top) / (innerHeight * 0.75), 0, 1)
      const e = 1 - Math.pow(1 - p, 3)
      frame.style.transform = `perspective(1800px) rotateX(${(1 - e) * 20}deg) scale(${0.9 + e * 0.1}) translateY(${(1 - e) * 30}px)`
      glow.style.setProperty('--p', e.toFixed(3))
    }
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll) } }, { passive: true })
  addEventListener('resize', onScroll); onScroll()

  /* ---------------- feature tabs: auto-play ---------------- */
  const grid = $('.feat-grid'), tabs = $$('.ft')
  if (grid && tabs.length) {
    let auto = true
    const run = (b) => { tabs.forEach(t => t.classList.remove('run')); if (auto) { void b.offsetWidth; b.classList.add('run') } }
    tabs.forEach((b, i) => {
      b.addEventListener('click', (e) => { if (e.isTrusted) { auto = false; tabs.forEach(t => t.classList.remove('run')) } })
      b.addEventListener('animationend', (e) => {
        if (e.animationName !== 'ftProg' || !auto) return
        const n = tabs[(i + 1) % tabs.length]; n.click(); run(n)
      })
    })
    grid.addEventListener('mouseenter', () => grid.classList.add('hold'))
    grid.addEventListener('mouseleave', () => grid.classList.remove('hold'))
    grid.classList.add('off')
    new IntersectionObserver((es) => {
      const vis = es[0].isIntersecting
      grid.classList.toggle('off', !vis)
      if (vis && auto && !tabs.some(t => t.classList.contains('run'))) run(tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0])
    }, { threshold: 0.4 }).observe(grid)
  }

  /* ---------------- how it works: draw lines, send packets ---------------- */
  const how = $('.how svg')
  if (how) {
    const NS = 'http://www.w3.org/2000/svg'
    $$('.how-lines path:not(.dash)', how).forEach(p => { p.setAttribute('pathLength', '1'); p.classList.add('draw') })
    const core = $('.how-core rect', how)
    ;['r1', 'r2'].forEach(c => {
      const r = core.cloneNode(); r.setAttribute('class', 'how-ring ' + c); core.parentNode.insertBefore(r, core)
    })
    const routes = [
      ['pk-ssh', 'M230 61 H262 V128 H552', 3.2, 0], ['pk-ssh', 'M230 239 H262 V128 H552', 3.2, 1.6],
      ['pk-log', 'M230 150 H262 V172 H552', 2.6, 0.4], ['pk-log', 'M230 61 H262 V172 H552', 2.6, 1.7], ['pk-log', 'M230 239 H262 V172 H552', 2.6, 2.3],
      ['pk-out', 'M762 132 C 785 132, 785 70, 796 70', 1.4, 0.8], ['pk-out', 'M762 168 C 785 168, 785 230, 796 230', 1.4, 1.5],
    ]
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'pk')
    routes.forEach(([cls, d, dur, delay]) => {
      const c = document.createElementNS(NS, 'circle')
      c.setAttribute('r', cls === 'pk-out' ? '4' : '5'); c.setAttribute('class', cls)
      const a = document.createElementNS(NS, 'animateMotion')
      a.setAttribute('path', d); a.setAttribute('dur', dur + 's'); a.setAttribute('begin', delay + 's'); a.setAttribute('repeatCount', 'indefinite')
      a.setAttribute('keyPoints', '0;1'); a.setAttribute('keyTimes', '0;1'); a.setAttribute('calcMode', 'spline'); a.setAttribute('keySplines', '.45 0 .55 1')
      const o = document.createElementNS(NS, 'animate')
      o.setAttribute('attributeName', 'opacity'); o.setAttribute('values', '0;1;1;0'); o.setAttribute('keyTimes', '0;.1;.85;1')
      o.setAttribute('dur', dur + 's'); o.setAttribute('begin', delay + 's'); o.setAttribute('repeatCount', 'indefinite')
      c.setAttribute('opacity', '0'); c.append(a, o); g.append(c)
    })
    how.insertBefore(g, $('.how-core', how))
  }

  /* ---------------- pricing: light follows the cursor, prices count up ---------------- */
  $$('.tier').forEach(t => t.addEventListener('pointermove', (e) => {
    const r = t.getBoundingClientRect()
    t.style.setProperty('--mx', `${e.clientX - r.left}px`); t.style.setProperty('--my', `${e.clientY - r.top}px`)
  }))
  const prices = $$('.tier-price b')
  const countIO = new IntersectionObserver((es) => es.forEach(e => {
    if (!e.isIntersecting) return
    countIO.unobserve(e.target)
    const node = [...e.target.childNodes].reverse().find(n => n.nodeType === 3 && /\d/.test(n.nodeValue))
    if (!node) return
    const m = node.nodeValue.match(/(\D*)(\d+)(\D*)/), to = +m[2], t0 = performance.now(), dur = 1100
    const step = (now) => {
      const k = clamp((now - t0) / dur, 0, 1), v = Math.round(to * (1 - Math.pow(1 - k, 4)))
      node.nodeValue = m[1] + v + m[3]
      if (k < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }), { threshold: 0.6 })
  prices.forEach(p => countIO.observe(p))

  /* ---------------- hero: live network, packets run to Configra ---------------- */
  const hero = $('.hero'), consoleEl = $('.hero .console')
  if (!hero || !consoleEl) return
  const cv = document.createElement('canvas'); cv.className = 'hero-net'; cv.setAttribute('aria-hidden', 'true'); hero.prepend(cv)
  const ctx = cv.getContext('2d')
  let W = 0, H = 0, dpr = 1, nodes = [], packets = [], ripples = [], target = { x: 0, y: 0 }, mouse = { x: -999, y: -999 }
  let col = {}, running = false, last = 0, spawnAt = 0

  function colors() {
    const dark = root.dataset.theme === 'dark'
    col = { line: dark ? 'rgba(150,175,215,' : 'rgba(19,33,58,', node: dark ? 'rgba(170,195,235,' : 'rgba(19,33,58,',
      blue: css('--blue') || '#2d6bff', cyan: css('--cyan') || '#13b5d1', amber: css('--amber') || '#e39b00', k: dark ? 1.4 : 1 }
  }
  let builtW = 0
  function aim() {
    const r = hero.getBoundingClientRect(), c = consoleEl.getBoundingClientRect()
    target = { x: c.left - r.left + c.width * 0.5, y: c.top - r.top + c.height * 0.45 }
  }
  function build() {
    const r = hero.getBoundingClientRect()
    if (Math.abs(r.width - builtW) < 2 && nodes.length) { H = r.height; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); aim(); return }
    builtW = r.width
    dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const c = consoleEl.getBoundingClientRect(), cp = $('.hero-copy').getBoundingClientRect()
    aim()
    const copy = { x0: cp.left - r.left - 20, x1: cp.right - r.left + 10, y0: cp.top - r.top - 10, y1: cp.bottom - r.top + 10 }
    const n = Math.round(clamp(W * H / 16000, 24, 90))
    nodes = []
    for (let i = 0; i < n; i++) {
      // keep a small clear zone right behind the console so it stays readable
      let x, y, tries = 0
      do { x = Math.random() * W; y = Math.random() * H * 0.92; tries++ }
      while (tries < 20 && Math.abs(x - target.x) < c.width * 0.42 && Math.abs(y - target.y) < c.height * 0.5)
      const dim = (x > copy.x0 && x < copy.x1 && y > copy.y0 && y < copy.y1) ? 0.35 : 1
      nodes.push({ x, y, dim, r: Math.random() < 0.18 ? 2.6 : 1.6, ph: Math.random() * 6.28, links: [] })
    }
    nodes.forEach((a, i) => {
      const near = nodes.map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.y - b.y) })).filter(o => o.j !== i && o.d < 190).sort((p, q) => p.d - q.d).slice(0, 3)
      near.forEach(o => { if (!a.links.includes(o.j)) { a.links.push(o.j); nodes[o.j].links.push(i) } })
    })
    packets = []
  }
  // a route hops from node to node, always getting closer to the console
  function route() {
    let i = Math.floor(Math.random() * nodes.length), path = [nodes[i]], guard = 0
    while (guard++ < 12) {
      const cur = nodes[i], dCur = Math.hypot(cur.x - target.x, cur.y - target.y)
      const nx = cur.links.map(j => ({ j, d: Math.hypot(nodes[j].x - target.x, nodes[j].y - target.y) })).filter(o => o.d < dCur - 10).sort((a, b) => a.d - b.d)[0]
      if (!nx) break
      i = nx.j; path.push(nodes[i])
    }
    if (path.length < 2) return null
    path.push(target)
    let len = 0; const seg = []
    for (let k = 1; k < path.length; k++) { const d = Math.hypot(path[k].x - path[k - 1].x, path[k].y - path[k - 1].y); seg.push(d); len += d }
    return { path, seg, len, s: 0, v: 120 + Math.random() * 90, c: Math.random() < 0.7 ? 'cyan' : (Math.random() < 0.5 ? 'amber' : 'blue') }
  }
  function at(p, s = p.s) {
    if (s <= 0) return p.path[0]
    for (let k = 0; k < p.seg.length; k++) {
      if (s <= p.seg[k]) { const a = p.path[k], b = p.path[k + 1], t = p.seg[k] ? s / p.seg[k] : 0; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t } }
      s -= p.seg[k]
    }
    return p.path[p.path.length - 1]
  }
  // the trail as points along the actual route (so it bends around corners instead of cutting across),
  // each with a 0..1 brightness: 1 at the head, 0 at the far end of the tail
  function tail(p, tailLen) {
    const headS = Math.min(p.s, p.len), startS = Math.max(0, headS - tailLen), span = headS - startS || 1
    const out = [], push = (s) => { const q = at(p, s); out.push({ x: q.x, y: q.y, a: (s - startS) / span }) }
    push(startS)
    let acc = 0
    for (let k = 0; k < p.seg.length; k++) {
      const end = acc + p.seg[k]
      if (end > startS && end < headS) push(end)       // keep the real corner points between tail and head
      acc = end
    }
    push(headS)
    return out
  }
  function frameDraw(now) {
    if (!running) return
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now
    ctx.clearRect(0, 0, W, H)
    // links
    ctx.lineWidth = 1
    nodes.forEach((a, i) => a.links.forEach(j => {
      if (j < i) return
      const b = nodes[j], md = Math.min(Math.hypot(a.x - mouse.x, a.y - mouse.y), Math.hypot(b.x - mouse.x, b.y - mouse.y))
      const al = (0.07 + (md < 160 ? (1 - md / 160) * 0.2 : 0)) * col.k * Math.min(a.dim, b.dim)
      ctx.strokeStyle = col.line + al + ')'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
    }))
    // nodes
    nodes.forEach(a => {
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y), hi = md < 160 ? 1 - md / 160 : 0
      const al = (0.2 + 0.08 * Math.sin(now / 900 + a.ph) + hi * 0.45) * col.k * Math.max(a.dim, hi)
      ctx.fillStyle = col.node + al + ')'; ctx.beginPath(); ctx.arc(a.x, a.y, a.r + hi * 1.2, 0, 6.283); ctx.fill()
    })
    // packets
    if (now > spawnAt && packets.length < 14) { const p = route(); if (p) packets.push(p); spawnAt = now + 220 + Math.random() * 380 }
    const glow = col.k > 1          // dark theme: let overlapping trails add up and glow
    if (glow) ctx.globalCompositeOperation = 'lighter'
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    packets = packets.filter(p => {
      p.s += p.v * dt
      const done = p.s >= p.len, color = col[p.c], head = at(p, Math.min(p.s, p.len))
      // fade in on spawn and out as it lands, so nothing pops in or out
      const fade = clamp((p.len - p.s) / 70, 0, 1) * clamp(p.s / 26, 0, 1)
      const t = tail(p, 54)
      for (let k = 1; k < t.length; k++) {
        const a = t[k - 1], b = t[k]
        ctx.globalAlpha = b.a * b.a * 0.95 * fade     // brighter and thicker toward the head
        ctx.strokeStyle = color; ctx.lineWidth = 0.5 + b.a * 2.4
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
      }
      // glowing head with a soft halo
      ctx.shadowColor = color; ctx.shadowBlur = glow ? 15 : 9; ctx.fillStyle = color
      ctx.globalAlpha = 0.9 * fade
      ctx.beginPath(); ctx.arc(head.x, head.y, 2.6, 0, 6.283); ctx.fill()
      ctx.shadowBlur = 0
      return !done
    })
    ctx.globalAlpha = 1
    if (glow) ctx.globalCompositeOperation = 'source-over'
    // ripples from the console when a change is caught
    ripples = ripples.filter(r => {
      r.t += dt
      const k = r.t / 1.6; if (k >= 1) return false
      ctx.strokeStyle = col.cyan; ctx.globalAlpha = (1 - k) * 0.5; ctx.lineWidth = 1.5
      ctx.beginPath(); ctx.arc(r.x, r.y, 40 + k * 340, 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1
      return true
    })
    requestAnimationFrame(frameDraw)
  }
  function start() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(frameDraw) }
  function stop() { running = false }

  colors(); build()
  new IntersectionObserver((es) => (es[0].isIntersecting && !document.hidden) ? start() : stop()).observe(hero)
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : (hero.getBoundingClientRect().bottom > 0 && start()))
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(build, 200) })
  new MutationObserver(colors).observe(root, { attributes: true, attributeFilter: ['data-theme'] })
  hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top } })
  hero.addEventListener('pointerleave', () => { mouse = { x: -999, y: -999 } })
  document.addEventListener('cfg:catch', () => {
    const c = $('#catch'), hr = hero.getBoundingClientRect(), r = c ? c.getBoundingClientRect() : null
    if (r) ripples.push({ x: r.left - hr.left + r.width / 2, y: r.top - hr.top + r.height / 2, t: 0 })
  })
  // the console grows when its card appears; re-aim after the opening sequence
  setTimeout(aim, 1400)
})()
