(() => {
  const CFG = window.CONFIGRA || {}
  const T = window.I18N
  const LANGS = ['ru', 'en', 'az']
  const $ = (s, r = document) => r.querySelector(s)
  const $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

  /* ---------------- language ---------------- */
  const pickLang = () => {
    const q = new URLSearchParams(location.search).get('lang')
    if (LANGS.includes(q)) return q
    try { const s = localStorage.getItem('cfg_lang'); if (LANGS.includes(s)) return s } catch { /* private mode */ }
    const n = (navigator.languages || [navigator.language || 'en']).map(x => x.slice(0, 2).toLowerCase())
    return n.find(x => LANGS.includes(x)) || 'en'
  }
  let lang = pickLang()
  const t = (k) => (T[lang] && T[lang][k]) ?? T.en[k] ?? k

  function applyLang(l, save) {
    lang = l
    if (save) { try { localStorage.setItem('cfg_lang', l) } catch { /* ignore */ } }
    document.documentElement.lang = l
    $$('[data-i18n]').forEach(el => { el.innerHTML = t(el.dataset.i18n) })
    $$('[data-i18n-alt]').forEach(el => { el.alt = t(el.dataset.i18nAlt) })
    $$('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', el.title) })
    const si = $('#showImg'); if (si) si.src = `assets/shots/home_${l}.webp`
    $$('a[href^="demo/"]').forEach(a => { a.href = `demo/?lang=${l}` })
    document.title = t('meta_title')
    $('meta[name="description"]').content = t('meta_desc')
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)))
    setShot(currentShot, false)
    renderRelease()
    renderContacts()
  }
  $$('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang, true)))

  /* ---------------- theme (light / dark, remembers the choice) ---------------- */
  $('#themeBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('cfg_theme', next) } catch { /* ignore */ }
  })

  /* ---------------- mobile menu ---------------- */
  const burger = $('#burger'), nav = $('.nav')
  burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', String(o)) })
  $$('.nav a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false') }))

  /* ---------------- product showcase: straightens up when it scrolls into view ---------------- */
  const frame = $('#showFrame')
  if (frame) {
    if (reduced || !('IntersectionObserver' in window)) frame.classList.add('flat')
    else new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { frame.classList.add('flat'); ob.disconnect() } }, { threshold: 0.35 }).observe(frame)
  }

  /* ---------------- header border on scroll ---------------- */
  const top = $('.top')
  const onScroll = () => top.classList.toggle('scrolled', scrollY > 8)
  addEventListener('scroll', onScroll, { passive: true }); onScroll()

  /* ---------------- feature screenshots ---------------- */
  let currentShot = 'changelog'
  const img = $('#shotImg')
  function setShot(name, animate = true) {
    currentShot = name
    const src = `assets/shots/${name}_${lang}.webp`
    if (img.getAttribute('src') === src) return
    if (!animate || reduced) { img.src = src; return }
    img.classList.add('fade')
    const next = new Image()
    next.onload = () => { img.src = src; img.classList.remove('fade') }
    next.onerror = () => img.classList.remove('fade')
    next.src = src
  }
  const tabs = $$('.ft')
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => {
      tabs.forEach(x => x.setAttribute('aria-selected', String(x === b)))
      setShot(b.dataset.shot)
    })
    b.addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
      if (!d) return
      e.preventDefault()
      const n = tabs[(i + d + tabs.length) % tabs.length]
      n.focus(); n.click()
    })
  })
  // warm the cache so switching is instant
  addEventListener('load', () => setTimeout(() => tabs.forEach(b => { new Image().src = `assets/shots/${b.dataset.shot}_${lang}.webp` }), 1200))

  /* ---------------- hero console ---------------- */
  const SCENES = [
    { host: 'acc-sw-f1-01', user: 'r.mammadov', ip: '10.10.99.21', via: 'ssh',
      lines: [['acc-sw-f1-01#', 'configure terminal'], ['acc-sw-f1-01(config)#', 'interface Gi1/0/7'],
              ['acc-sw-f1-01(config-if)#', 'switchport access vlan 30'], ['acc-sw-f1-01(config-if)#', 'end'], ['acc-sw-f1-01#', 'write memory']],
      diff: [['ctx', ' interface GigabitEthernet1/0/7'], ['del', '-  switchport access vlan 10'], ['add', '+  switchport access vlan 30']] },
    { host: 'fw-edge-01', user: 'a.huseynova', ip: '10.10.99.34', via: 'ssh',
      lines: [['fw-edge-01 # ', 'config firewall policy'], ['fw-edge-01 (policy) # ', 'edit 41'],
              ['fw-edge-01 (41) # ', 'set action accept'], ['fw-edge-01 (41) # ', 'end']],
      diff: [['ctx', '    edit 41'], ['del', '-        set action deny'], ['add', '+        set action accept']] },
    { host: 'rtr-isp-01', user: 't.aliyev', ip: '10.10.99.15', via: 'ssh',
      lines: [['[t.aliyev@rtr-isp-01] > ', '/ip firewall filter'],
              ['[t.aliyev@rtr-isp-01] /ip firewall filter> ', 'add chain=input action=drop in-interface=sfp1-isp']],
      diff: [['ctx', ' /ip firewall filter'], ['add', '+add action=drop chain=input in-interface=sfp1-isp'], ['ctx', ' add action=accept chain=input src-address-list=MGMT']] },
  ]
  const body = $('#termBody'), host = $('#termHost'), card = $('#catch')
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
  const sleep = ms => new Promise(r => setTimeout(r, ms))
  const hhmm = () => new Date().toTimeString().slice(0, 5)
  let visible = true
  const waitVisible = async () => { while (!visible || document.hidden) await sleep(300) }

  function fillCard(s) {
    $('#cUser').textContent = s.user; $('#cIp').textContent = s.ip; $('#cVia').textContent = s.via
    $('#cTime').textContent = hhmm()
    $('#cDiff').innerHTML = s.diff.map(([k, v]) => `<span class="${k}">${esc(v)}</span>`).join('')
  }
  function staticScene(s) {
    host.textContent = `${s.host} — ssh`
    body.innerHTML = s.lines.map(([p, c]) => `<span class="pr">${esc(p)}</span>${esc(c)}`).join('\n')
    fillCard(s); card.classList.add('show')
  }
  async function play() {
    for (let i = 0; ; i = (i + 1) % SCENES.length) {
      const s = SCENES[i]
      await waitVisible()
      host.textContent = `${s.host} — ssh`
      card.classList.remove('show')
      let done = ''
      for (const [p, c] of s.lines) {
        const pre = done + `<span class="pr">${esc(p)}</span>`
        for (let k = 1; k <= c.length; k++) {
          body.innerHTML = pre + esc(c.slice(0, k)) + '<span class="cur"></span>'
          await sleep(22 + Math.random() * 30)
        }
        done = pre + esc(c) + '\n'
        body.innerHTML = done + '<span class="cur"></span>'
        await sleep(380)
      }
      await sleep(500)
      fillCard(s); card.classList.add('show')
      await sleep(5200)
      await waitVisible()
    }
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => { visible = es[0].isIntersecting }).observe($('.console'))
  }
  if (reduced) staticScene(SCENES[0]); else play()

  /* ---------------- latest release from GitHub ---------------- */
  let release = null, relState = 'loading'
  const relBox = $('#rel')
  const relPage = `https://github.com/${CFG.repo}/releases`
  $('#relLink').href = relPage
  function renderRelease() {
    if (relState === 'loading') { relBox.innerHTML = `<p class="muted">${t('dl_loading')}</p>`; return }
    if (!release) {
      relBox.innerHTML = `<p class="muted">${t('dl_none')}</p><a class="rel-all" href="${relPage}">${t('dl_all')}</a>`
      return
    }
    const exe = (release.assets || []).find(a => /\.exe$/i.test(a.name)) || (release.assets || [])[0]
    const ver = (release.tag_name || release.name || '').replace(/^v/i, '')
    const date = new Date(release.published_at).toLocaleDateString({ ru: 'ru-RU', en: 'en-GB', az: 'az-Latn-AZ' }[lang], { day: 'numeric', month: 'long', year: 'numeric' })
    const sha = ((release.body || '').match(/SHA-?256[^0-9a-f]*([0-9a-f]{64})/i) || [])[1]
    const mb = exe ? (exe.size / 1048576).toFixed(1).replace('.', lang === 'en' ? '.' : ',') : ''
    relBox.innerHTML = `
      <div class="rel-ver"><strong>${esc(ver)}</strong><span>${t('dl_date')} ${date}${exe ? `, ${mb} ${lang === 'en' ? 'MB' : lang === 'az' ? 'MB' : 'МБ'}` : ''}</span></div>
      ${exe ? `<a class="btn btn-solid" href="${exe.browser_download_url}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>${t('dl_btn')}</a>` : ''}
      ${sha ? `<p class="rel-sha">${t('dl_sha')}<code>${sha}</code></p>` : ''}
      <a class="rel-all" href="${release.html_url || relPage}">${t('dl_all')}</a>`
  }
  fetch(`https://api.github.com/repos/${CFG.repo}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
    .then(r => r.ok ? r.json() : null).catch(() => null)
    .then(j => { release = j; relState = 'done'; renderRelease() })

  /* ---------------- contacts ---------------- */
  const dlg = $('#contact')
  function renderContacts() {
    const box = $('#ctLinks'), out = []
    const ico = {
      mail: '<svg viewBox="0 0 24 24"><path d="M4 6h16v12H4z M4 7l8 6 8-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
      tg: '<svg viewBox="0 0 24 24"><path d="M21 4 3 11l6 2 2 6 3-4 5 4z M9 13l9-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
      wa: '<svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    }
    if (CFG.email) out.push(`<a class="btn btn-solid" href="mailto:${CFG.email}?subject=${encodeURIComponent(t('ct_mail_subject'))}&body=${encodeURIComponent(t('ct_mail_body'))}">${ico.mail}${t('ct_email')}</a>`)
    if (CFG.telegram) out.push(`<a class="btn btn-line" href="https://t.me/${CFG.telegram.replace(/^@/, '')}" target="_blank" rel="noopener">${ico.tg}${t('ct_tg')}</a>`)
    if (CFG.whatsapp) out.push(`<a class="btn btn-line" href="https://wa.me/${CFG.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(t('ct_mail_subject'))}" target="_blank" rel="noopener">${ico.wa}${t('ct_wa')}</a>`)
    box.innerHTML = out.join('') || `<p class="muted">${t('ct_none')}</p>`
    // the same contacts, visible on the page itself
    const links = []
    if (CFG.email) links.push(`<a href="mailto:${CFG.email}">${CFG.email}</a>`)
    if (CFG.telegram) links.push(`<a href="https://t.me/${CFG.telegram.replace(/^@/, '')}" target="_blank" rel="noopener">Telegram @${CFG.telegram.replace(/^@/, '')}</a>`)
    if (CFG.whatsapp) links.push(`<a href="https://wa.me/${CFG.whatsapp.replace(/\D/g, '')}" target="_blank" rel="noopener">WhatsApp</a>`)
    $('#prContacts').innerHTML = links.join('')
    $('#ftContacts').innerHTML = links.join('')
  }
  $$('[data-contact]').forEach(b => b.addEventListener('click', () => {
    renderContacts()
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '')
  }))
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close() })

  $('#year').textContent = new Date().getFullYear()
  applyLang(lang, false)
})()
