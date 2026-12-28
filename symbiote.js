// Symbiote True-Color View Transition · Based on Symbiote by Vishal Kaithoju (MIT License)
// Uses document.startViewTransition so real light/dark CSS themes never invert or flash wrong colors.

const { max, hypot, sin, cos, pow, PI } = Math
const tau = 2 * PI
const clamp = (u) => max(0, Math.min(1, u))
const smooth = (u) => {
  const s = clamp(u)
  return s * s * (3 - 2 * s)
}

function buildOrganicPolygon(t, cx, cy, far, w, h, mobile) {
  const pulse = sin(PI * t)
  const strength = smooth(t * 3.6) * smooth((1 - t) * 3.8)
  const baseR = far * (0.58 * t + 0.42 * smooth(t))
  const wave = t * 7.2
  const segs = mobile ? 96 : 144
  const arms = mobile ? 14 : 20
  const scale = Math.min(mobile ? Math.min(w, h) / 520 : 1.35, far / 980)

  let pts = ''
  for (let i = 0; i < segs; i++) {
    const a = (i * tau) / segs
    // Multi-frequency liquid fold contour (matching Symbiote's organic rim)
    const folds =
      38 * sin(5 * a + wave * 0.42) +
      28 * cos(9 * a - wave * 0.36) +
      16 * sin(16 * a + wave * 0.7) +
      7 * cos(29 * a - wave)

    // Radiating tendril fingers that reach ahead of the liquid wave and sway organically
    let spikes = 0
    for (let k = 0; k < arms; k++) {
      const centerAngle =
        (tau * (k + 0.32 * sin(k * 13.7))) / arms + 0.045 * sin(wave * 0.9 + k * 2.1)
      let diff = a - centerAngle
      if (diff > PI) diff -= tau
      if (diff < -PI) diff += tau
      const width = 0.085 + 0.03 * sin(k * 4.3)
      const lobe = max(0, 1 - Math.abs(diff) / width)
      if (lobe > 0) {
        const reach = 72 + 56 * sin(k * 7.9 + 1.2) + 28 * cos(wave * 1.4 + k * 3.3)
        spikes += pow(lobe, 2.4) * reach * (0.55 + 0.45 * pulse)
      }
    }

    const r = max(0, baseR + (folds + spikes) * strength * scale)
    const px = ((cx + cos(a) * r) / w) * 100
    const py = ((cy + sin(a) * r) / h) * 100
    pts += `${i ? ',' : ''}${px.toFixed(2)}% ${py.toFixed(2)}%`
  }
  return `polygon(${pts})`
}

/**
 * Attach a true-color reversible Symbiote theme transition to a button.
 * @param {string | HTMLElement} target Button or CSS selector
 * @param {{duration?: number, storageKey?: string | null, darkClass?: string | null, respectReducedMotion?: boolean}} [options]
 * @returns {{toggle: () => void, destroy: () => void}}
 */
export function symbiote(target, options = {}) {
  const button = typeof target === 'string' ? document.querySelector(target) : target
  if (!(button instanceof HTMLElement))
    throw new TypeError('Symbiote needs a button or a matching selector.')
  const {
    duration,
    storageKey = 'symbiote-theme',
    darkClass = null,
    respectReducedMotion = true,
  } = options
  if (duration !== undefined && (!Number.isFinite(duration) || duration < 0)) {
    throw new RangeError('duration must be a non-negative number of milliseconds.')
  }
  if (darkClass !== null && (typeof darkClass !== 'string' || !darkClass || /\s/.test(darkClass))) {
    throw new TypeError('darkClass must be a single class name.')
  }

  const root = document.documentElement
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const initial = root.dataset.theme === 'dark' || !!(darkClass && root.classList.contains(darkClass))
  const originalPressed = button.getAttribute('aria-pressed')
  const listeners = new AbortController()
  const { signal } = listeners
  let activeTransition = null

  function apply(dark) {
    root.dataset.theme = dark ? 'dark' : 'light'
    if (darkClass) root.classList.toggle(darkClass, dark)
    button.setAttribute('aria-pressed', String(dark))
  }

  function restore(value) {
    const dark = value === 'dark' || (value !== 'light' && initial)
    if (activeTransition) {
      activeTransition.skipTransition()
      activeTransition = null
    }
    apply(dark)
  }

  if (storageKey) {
    let saved
    try {
      saved = localStorage.getItem(storageKey)
    } catch {}
    restore(saved)
    window.addEventListener(
      'storage',
      (event) => {
        if (event.key !== storageKey && event.key !== null) return
        if (event.storageArea === localStorage) restore(event.newValue)
      },
      { signal },
    )
  } else apply(initial)

  function toggle() {
    if (signal.aborted) return
    const dark = root.dataset.theme !== 'dark'
    button.setAttribute('aria-pressed', String(dark))
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, dark ? 'dark' : 'light')
      } catch {}
    }

    if (activeTransition) {
      activeTransition.skipTransition()
      activeTransition = null
    }

    const canTransition =
      typeof document.startViewTransition === 'function' &&
      duration !== 0 &&
      !(respectReducedMotion && reduced.matches) &&
      !document.hidden

    if (!canTransition) {
      apply(dark)
      return
    }

    const rect = button.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const w = root.clientWidth || window.innerWidth
    const h = root.clientHeight || window.innerHeight
    const far = hypot(max(cx, w - cx), max(cy, h - cy)) + 160
    const mobile = matchMedia('(max-width: 767px), (pointer: coarse)').matches
    const ms = duration ?? (mobile ? 880 : 1050)
    const steps = mobile ? 28 : 40

    root.dataset.symbioteDir = dark ? 'dark' : 'light'

    const transition = document.startViewTransition(() => {
      apply(dark)
    })
    activeTransition = transition

    transition.ready
      .then(() => {
        const frames = []
        for (let i = 0; i <= steps; i++) {
          const u = i / steps
          const t = dark ? u : 1 - u
          frames.push({
            clipPath: buildOrganicPolygon(t, cx, cy, far, w, h, mobile),
            offset: u,
          })
        }

        const anim = root.animate(frames, {
          duration: ms,
          easing: 'linear',
          fill: 'forwards',
          pseudoElement: dark ? '::view-transition-new(root)' : '::view-transition-old(root)',
        })

        anim.finished.catch(() => {})
      })
      .catch(() => {})

    transition.finished
      .finally(() => {
        if (activeTransition === transition) activeTransition = null
        delete root.dataset.symbioteDir
      })
      .catch(() => {})
  }

  function destroy() {
    if (signal.aborted) return
    listeners.abort()
    if (activeTransition) {
      activeTransition.skipTransition()
      activeTransition = null
    }
    delete root.dataset.symbioteDir
    if (originalPressed === null) button.removeAttribute('aria-pressed')
    else button.setAttribute('aria-pressed', originalPressed)
  }

  button.addEventListener('click', toggle, { signal })
  return { toggle, destroy }
}
