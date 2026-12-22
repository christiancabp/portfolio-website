// The honeypot: a field people never see and bots fill in. Netlify drops a
// submission that carries a value here; the form checks it first so a bot does
// not get as far as a request.
export const HONEYPOT_FIELD = 'bot-field'

export function isBotSubmission(fields) {
  return String(fields?.[HONEYPOT_FIELD] ?? '') !== ''
}

export function encode(data) {
  return Object.keys(data)
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(data[k])}`)
    .join('&')
}

/**
 * Loggable shape of a submission: field names → value lengths. Lets the
 * console show exactly what was sent without echoing a visitor's message.
 */
export function summarizeFields(data) {
  return Object.fromEntries(Object.entries(data || {}).map(([k, v]) => [k, String(v ?? '').length]))
}

/**
 * What a Netlify Forms response means: `ok` says whether the submission was
 * recorded, `reason` is a stable code to branch on, and `message` is the
 * explanation for a person reading the console. `body` is the start of the
 * response text.
 */
export function diagnoseResponse({ status, contentType = '', body = '' }) {
  const html = contentType.includes('text/html')
  // The SPA redirect (/* → /index.html) answered instead of Netlify Forms.
  const isAppShell = html && body.includes('id="root"')

  if (status === 404) {
    return {
      ok: false,
      reason: 'form-not-found',
      message:
        'Netlify has no form named "contact" for this deploy. Enable form detection (Site → Forms) and redeploy, then confirm "contact" is listed under Forms.',
    }
  }
  if (status === 405) {
    return {
      ok: false,
      reason: 'static-hosting',
      message:
        'POST not allowed: the request reached static hosting, not Netlify Forms. Form detection is likely off, or the form was not in the built HTML.',
    }
  }
  if (status >= 200 && status < 300 && isAppShell) {
    return {
      ok: false,
      reason: 'app-shell',
      message:
        'Got the app shell (index.html) back, so the POST was served by the SPA redirect instead of Netlify Forms. The submission was probably not recorded.',
    }
  }
  if (status >= 200 && status < 300) {
    return { ok: true, reason: 'accepted', message: 'Accepted by Netlify Forms.' }
  }
  if (status >= 500) {
    return {
      ok: false,
      reason: 'server-error',
      message:
        'Netlify server error. Retry; if it persists, check the Netlify status page and quote the request id.',
    }
  }
  return { ok: false, reason: 'unexpected-status', message: `Unexpected status ${status}.` }
}
