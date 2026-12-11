/* Runs before the page draws: theme, motion preference, and no framing by other sites. */
(function () {
  try { if (window.top !== window.self) window.top.location = window.self.location.href } catch (e) { document.documentElement.style.display = 'none' }
  try { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('motion') } catch (e) { /* ignore */ }
  try {
    var s = localStorage.getItem('cfg_theme')
    document.documentElement.dataset.theme = s || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  } catch (e) { /* ignore */ }
})()
