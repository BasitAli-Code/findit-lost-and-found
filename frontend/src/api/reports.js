/**
 * API service layer for FindIt.
 *
 * All backend communication goes through these functions.
 * The base URL is read from the environment variable so it never
 * needs to be changed in component files.
 *
 * Backend routes expected:
 *   POST   /api/reports/lost      – submit a lost-item report
 *   POST   /api/reports/found     – submit a found-item report
 *   GET    /api/reports/:id       – fetch one report by ID
 *   POST   /api/match             – run NLP matching for a report ID
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

// ─── helpers ────────────────────────────────────────────────────────────────

async function handleResponse(res) {
  if (!res.ok) {
    let message = `Request failed (${res.status})`
    try {
      const body = await res.json()
      if (body.message) message = body.message
      else if (typeof body.detail === 'string') message = body.detail
      else if (Array.isArray(body.detail) && body.detail.length) {
        const issue = body.detail[0]
        message = [issue.loc.at(-1), issue.msg].join(': ')
      }
    } catch {
      // keep the default message
    }
    throw new Error(message)
  }
  return res.json()
}

// ─── public functions ────────────────────────────────────────────────────────

/**
 * Submit a lost-item report.
 *
 * @param {Object} formData   – report fields
 * @returns {Promise<{ reportId: string, matches: Array }>}
 */
export async function submitLostReport(formData) {
  const body = new URLSearchParams(formData)
  const res = await fetch(`${BASE_URL}/reports/lost`, {
    method: 'POST',
    body,
  })
  return handleResponse(res)
}

/**
 * Submit a found-item report.
 *
 * @param {Object} formData   – report fields
 * @returns {Promise<{ reportId: string, matches: Array }>}
 */
export async function submitFoundReport(formData) {
  const body = new URLSearchParams(formData)
  const res = await fetch(`${BASE_URL}/reports/found`, {
    method: 'POST',
    body,
  })
  return handleResponse(res)
}

/**
 * Fetch possible NLP matches for an existing report ID.
 *
 * @param {string} reportId
 * @returns {Promise<{ report: Object, matches: Array }>}
 */
export async function fetchMatches(reportId) {
  const res = await fetch(`${BASE_URL}/match`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reportId }),
  })
  return handleResponse(res)
}

export async function uploadPhoto(file) {
  const { cloud, fields } = await handleResponse(
    await fetch(`${BASE_URL}/photos/sign`, { method: 'POST' }),
  )
  const body = new FormData()
  Object.entries(fields).forEach(([name, value]) => body.append(name, value))
  body.append('file', file)
  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
    method: 'POST', body,
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error?.message || 'Photo upload failed.')
  const { public_id, secure_url, version, signature } = data
  return { public_id, secure_url, version, signature }
}
