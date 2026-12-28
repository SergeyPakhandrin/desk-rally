const $ = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
const modal = $('#cinema')
const film = $('#trailer')
const clip = $('#gameplay')
const motion = $('#motion')
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
let autoPlay = !reduceMotion.matches
let inView = false

function showState() {
  const paused = clip.paused
  motion.classList.toggle('still', paused)
  const english = document.documentElement.lang === 'en'
  motion.setAttribute('aria-label', paused ? (english ? 'Play clip' : 'Воспроизвести') : (english ? 'Pause clip' : 'Пауза'))
}

function localize(language) {
  const en = language === 'en'
  document.documentElement.lang = en ? 'en' : 'ru'
  document.title = en ? 'Desk Rally — Race across your Mac desktop' : 'Desk Rally — Покатушки на рабочем столе Mac'
  for (const element of all('[data-en]')) {
    element.dataset.ru ??= element.textContent
    element.textContent = en ? element.dataset.en : element.dataset.ru
  }
  for (const button of all('.lang button')) button.setAttribute('aria-pressed', button.lang === language)
  $('#safety').href = 'https://support.apple.com/' + (en ? 'en-us' : 'ru-ru') + '/102445'
  $('#close').setAttribute('aria-label', en ? 'Close trailer' : 'Закрыть трейлер')
  showState()
}

const lang = new URL(location.href).searchParams.get('lang')
localize(['ru', 'en'].includes(lang) ? lang : (/^(ru|kk|uk|be)/.test(navigator.language) ? 'ru' : 'en'))
for (const button of all('.lang button')) {
  button.addEventListener('click', () => {
    localize(button.lang)
    const url = new URL(location.href)
    url.searchParams.set('lang', button.lang)
    history.replaceState(null, '', url)
  })
}

function syncPlayer() {
  if (autoPlay && inView && !modal.open && !document.hidden) {
    clip.play().catch(showState)
  } else clip.pause()
}
clip.addEventListener('play', showState)
clip.addEventListener('pause', showState)
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting
  syncPlayer()
}, {threshold: 0.05}).observe(clip)
document.addEventListener('visibilitychange', syncPlayer)
motion.addEventListener('click', () => {
  autoPlay = clip.paused
  syncPlayer()
})
for (const mode of all('[data-clip]')) {
  mode.addEventListener('click', () => {
    const current = mode.getAttribute('aria-pressed') === 'true'
    if (current) clip.currentTime = 0
    else {
      for (const button of all('[data-clip]')) button.setAttribute('aria-pressed', mode === button)
      clip.poster = 'media/' + mode.dataset.clip + '.webp'
      clip.src = 'media/' + mode.dataset.clip + '.mp4'
    }
    syncPlayer()
    if (matchMedia('(max-width: 880px)').matches && clip.getBoundingClientRect().top < -10) {
      clip.scrollIntoView({block:'center'})
    }
  })
}
$('.watch').addEventListener('click', e => {
  if (!modal.showModal) return
  e.preventDefault()
  modal.showModal()
  syncPlayer()
  film.play().catch(() => {})
})
modal.addEventListener('click', event => {
  if (event.target === modal) modal.close()
})
modal.addEventListener('close', () => {
  film.pause()
  film.currentTime = 0
  syncPlayer()
})
