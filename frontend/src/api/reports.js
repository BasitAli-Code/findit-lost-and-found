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

const BASE_URL = import.meta.env.VITE_API_BASE_URL

// ─── helpers ────────────────────────────────────────────────────────────────

async function handleResponse(res) {
  if (!res.ok) {
    let message = `Request failed (${res.status})`
    try {
      const body = await res.json()
      if (body.message) message = body.message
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
 * Images are sent as a multipart form so the backend can forward them to
 * Cloudinary. All other fields are appended as plain text.
 *
 * @param {Object} formData   – report fields
 * @param {File[]} imageFiles – 0–2 image File objects
 * @returns {Promise<{ reportId: string, matches: Array }>}
 */
export async function submitLostReport(formData, imageFiles) {
  const body = buildFormData(formData, imageFiles)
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
 * @param {File[]} imageFiles – 0–2 image File objects
 * @returns {Promise<{ reportId: string, matches: Array }>}
 */
export async function submitFoundReport(formData, imageFiles) {
  const body = buildFormData(formData, imageFiles)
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

// ─── private helper ──────────────────────────────────────────────────────────

function buildFormData(fields, imageFiles) {
  const fd = new FormData()
  Object.entries(fields).forEach(([key, value]) => {
    fd.append(key, value ?? '')
  })
  imageFiles.forEach((file) => {
    fd.append('images', file)
  })
  return fd
}
