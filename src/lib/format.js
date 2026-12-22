export function groupByCategory(skills) {
  return (skills || []).reduce((acc, s) => {
    if (!s) return acc
    const key = s.category || 'Other'
    ;(acc[key] ||= []).push(s)
    return acc
  }, {})
}

// Fixed, sensible display order; categories outside it follow in the order found.
const CATEGORY_ORDER = ['Frontend', 'Backend', 'Tools', 'Other']

// The names of the groups that have skills, in display order.
export function orderedCategories(groups) {
  const present = Object.keys(groups || {}).filter((category) => groups[category]?.length)
  return [
    ...CATEGORY_ORDER.filter((category) => present.includes(category)),
    ...present.filter((category) => !CATEGORY_ORDER.includes(category)),
  ]
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function label(iso) {
  if (typeof iso !== 'string' || !iso.includes('-')) return ''
  const [y, m] = iso.split('-')
  const idx = Number(m) - 1
  return MONTHS[idx] ? `${MONTHS[idx]} ${y}` : y || ''
}

export function formatDateRange(start, end, current) {
  const left = label(start)
  let right = ''
  if (current) right = 'Present'
  else if (end) right = label(end)
  else if (left) right = 'Present' // has a start, no end → ongoing
  if (left && right) return `${left} → ${right}`
  return left || right || ''
}
