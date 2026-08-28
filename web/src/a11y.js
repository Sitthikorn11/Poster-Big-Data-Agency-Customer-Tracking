/**
 * Focus management for the two overlays on this page — the nav menu and the
 * diagram lightbox.
 *
 * Both declare `aria-modal`, which is a promise to a screen reader that nothing
 * behind them is reachable. Without a trap that promise is a lie: Tab walks
 * straight out of the overlay and into the page it is covering, where the
 * focused link is invisible behind the glass.
 */

/* `[tabindex="-1"]` is excluded on purpose: it marks something focusable by
   script (a container we move focus to) but never by Tab. */
const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(', ')

/**
 * `getRoot` is a function rather than an element because both overlays are
 * `v-if`'d inside a `<Teleport>` — the node does not exist when the trap is
 * created, only once it is activated.
 */
export function createFocusTrap(getRoot) {
  let restoreTo = null

  const tabbable = () => {
    const root = getRoot()
    if (!root) return []
    // a display:none item still answers querySelectorAll, so filter to what is
    // actually rendered — an off-screen entry would swallow a Tab stop
    return [...root.querySelectorAll(FOCUSABLE)].filter(
      (el) => el.offsetWidth || el.offsetHeight || el.getClientRects().length
    )
  }

  const onKeydown = (event) => {
    if (event.key !== 'Tab') return
    const root = getRoot()
    const items = tabbable()
    if (!root || !items.length) return

    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement
    // "outside" covers the first Tab after the overlay opens, when focus may
    // still be on <body> — that press must land inside, not on the page behind
    const outside = !root.contains(active)

    if (event.shiftKey ? active === first || outside : active === last || outside) {
      event.preventDefault()
      ;(event.shiftKey ? last : first).focus()
    }
  }

  return {
    /** Remember what had focus, start trapping, and move focus to `initial`. */
    activate(initial) {
      restoreTo = document.activeElement
      window.addEventListener('keydown', onKeydown)
      if (initial) initial.focus()
    },
    /**
     * Stop trapping. Focus goes back to whatever opened the overlay — except
     * when the overlay closed *because* the user activated a link inside it, in
     * which case dragging focus backwards would undo the navigation they just
     * made.
     *
     * `to` names the trigger explicitly, which matters because Safari does not
     * focus a `<button>` on click: there `document.activeElement` at open time
     * is `<body>`, and restoring to it would drop focus to the top of the page.
     */
    release({ restoreFocus = true, to = null } = {}) {
      window.removeEventListener('keydown', onKeydown)
      const target = to || restoreTo
      if (restoreFocus && target && target.isConnected) target.focus()
      restoreTo = null
    }
  }
}
