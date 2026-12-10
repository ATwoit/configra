/* Configra guide: language, theme, IP substitution in commands, copy buttons, contents highlight. */
(() => {
  const G = window.GUIDE, SN = window.GUIDE_SNIPPETS, C = window.CONFIGRA || {}
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const LANGS = ['ru', 'en', 'az']
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  let lang = (() => {
    const q = new URLSearchParams(location.search).get('lang'); if (LANGS.includes(q)) return q
    try { const s = localStorage.getItem('cfg_lang'); if (LANGS.includes(s)) return s } catch { /* ignore */ }
    const n = (navigator.language || '').slice(0, 2); return LANGS.includes(n) ? n : 'ru'
  })()
  let vendor = Object.keys(SN)[0]
  const ipBox = $('#ip')
  try { const v = localStorage.getItem('cfg_guide_ip'); if (v) ipBox.value = v } catch { /* ignore */ }
  const ip = () => ipBox.value.trim() || '192.168.1.50'

  // A command block: text with {IP}; comment lines dimmed, the IP highlighted.
  function codeHtml(raw) {
    const a = ip()
    return raw.split('\n').map(line => {
      const parts = line.split('{IP}').map(esc).join(`<span class="ip">${esc(a)}</span>`)
      return /^\s*[#!]/.test(line) ? `<span class="cm">${parts}</span>` : parts
    }).join('\n')
  }
  function block(raw, key) {
    return `<div class="g-code" data-raw-key="${key}"><pre>${codeHtml(raw)}</pre><button type="button" class="g-copy">${esc(G[lang].copy)}</button></div>`
  }
  const raws = { csv: () => window.GUIDE_CSV, fw: () => window.GUIDE_FW, vendor: () => SN[vendor] }

  function renderBlocks() {
    $$('[data-block="csv"]').forEach(el => { el.outerHTML = block(window.GUIDE_CSV, 'csv') })
    $$('[data-block="fw"]').forEach(el => { el.outerHTML = block(window.GUIDE_FW, 'fw') })
    $$('[data-block="snippets"]').forEach(el => {
      el.outerHTML = `<div class="g-vendors" role="tablist">${Object.keys(SN).map(v =>
        `<button type="button" role="tab" aria-selected="${v === vendor}" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div>` + block(SN[vendor], 'vendor')
    })
  }
  function refreshCode() {
    $$('.g-code').forEach(el => { $('pre', el).innerHTML = codeHtml(raws[el.dataset.rawKey]()) })
  }

  function render() {
    const L = G[lang]
    document.documentElement.lang = lang
    document.title = L.title
    $$('[data-g]').forEach(el => { const k = el.dataset.g; if (L[k] != null) el.textContent = L[k] })
    $('#toc').innerHTML = L.sections.map(s => `<li><a href="#${s.id}">${esc(s.h)}</a></li>`).join('')
    $('#sections').innerHTML = L.sections.map((s, i) =>
      `<section class="g-sec" id="${s.id}"><h2><span class="n">${i + 1}</span>${esc(s.h)}</h2>${s.html}</section>`).join('')
    renderBlocks()
    $('#demoLink').href = `../demo/?lang=${lang}`
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)))
    const v = C, links = []
    if (v.telegram) links.push(`<a href="https://t.me/${esc(v.telegram)}" target="_blank" rel="noopener">Telegram @${esc(v.telegram)}</a>`)
    if (v.email) links.push(`<a href="mailto:${esc(v.email)}">${esc(v.email)}</a>`)
    if (v.phone) links.push(`<a href="tel:${esc(v.phone.replace(/\s/g, ''))}">${esc(v.phone)}</a>`)
    $('#contacts').innerHTML = links.join('')
    spy()
  }

  document.addEventListener('click', async (e) => {
    const tab = e.target.closest('.g-vendors button')
    if (tab) {
      vendor = tab.dataset.v
      $$('.g-vendors button').forEach(b => b.setAttribute('aria-selected', String(b === tab)))
      refreshCode(); return
    }
    const cp = e.target.closest('.g-copy')
    if (cp) {
      const text = raws[cp.parentElement.dataset.rawKey]().split('{IP}').join(ip())
      try { await navigator.clipboard.writeText(text) } catch {
        const ta = document.createElement('textarea'); ta.value = text; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove()
      }
      cp.textContent = G[lang].copied; cp.classList.add('ok')
      setTimeout(() => { cp.textContent = G[lang].copy; cp.classList.remove('ok') }, 1600)
    }
  })
  ipBox.addEventListener('input', () => {
    const ok = /^(\d{1,3}\.){3}\d{1,3}$|^[\w.-]+$/.test(ipBox.value.trim())
    ipBox.setAttribute('aria-invalid', String(!ok && ipBox.value.trim() !== ''))
    try { localStorage.setItem('cfg_guide_ip', ipBox.value.trim()) } catch { /* ignore */ }
    refreshCode()
  })
  $$('.lang button').forEach(b => b.addEventListener('click', () => {
    lang = b.dataset.lang; try { localStorage.setItem('cfg_lang', lang) } catch { /* ignore */ }
    render()
  }))
  $('#themeBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('cfg_theme', next) } catch { /* ignore */ }
  })

  // highlight the section being read
  let io
  function spy() {
    io?.disconnect()
    io = new IntersectionObserver((ents) => {
      ents.forEach(en => {
        if (!en.isIntersecting) return
        $$('#toc a').forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + en.target.id)))
      })
    }, { rootMargin: '-30% 0px -60% 0px' })
    $$('.g-sec').forEach(s => io.observe(s))
  }

  // visit counter (same endpoint as the main site; respects Do Not Track)
  if (C.api && navigator.doNotTrack !== '1') {
    try { navigator.sendBeacon(C.api + '/api/v1/hit', new Blob([JSON.stringify({ kind: 'docs', path: '/guide/', ref: document.referrer, lang })], { type: 'text/plain' })) } catch { /* ignore */ }
  }
  render()
  if (location.hash) setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView(), 50)
})()
