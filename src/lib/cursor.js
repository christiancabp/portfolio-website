const INTERACTIVE = 'a, button, [role="button"], label, select'

// What the ring should look like over `target`. A control nested inside a
// labelled region (a link inside a card that carries `data-cursor`) wins over
// the region's label: the badge is opaque, and it would otherwise cover and
// mislabel the very link it is pointing at.
export function cursorModeFor(target) {
  const labelled = target.closest?.('[data-cursor]')
  if (target.closest?.('input, textarea')) return { kind: 'text', label: '' }
  const control = target.closest?.(INTERACTIVE)
  if (labelled && (!control || control === labelled || control.contains(labelled))) {
    return { kind: 'label', label: labelled.dataset.cursor }
  }
  if (control) return { kind: 'hover', label: '' }
  return { kind: 'idle', label: '' }
}
