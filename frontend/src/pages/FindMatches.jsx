/**
 * FindMatches page
 *
 * Students enter their previously generated report ID to retrieve
 * possible NLP matches. Handles loading, no-match, error, and
 * invalid-ID states.
 */

import { useState } from 'react'
import { fetchMatches } from '../api/reports'
import MatchCard from '../components/MatchCard'
import StatusMessage from '../components/StatusMessage'

export default function FindMatches() {
  const [reportId, setReportId] = useState('')
  const [status, setStatus] = useState('idle') // 'idle' | 'loading' | 'success' | 'error'
  const [result, setResult] = useState(null)   // { report, matches }
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSearch(e) {
    e.preventDefault()

    const trimmed = reportId.trim().toUpperCase()
    if (!trimmed) return

    setStatus('loading')
    setResult(null)
    setErrorMessage('')

    try {
      const data = await fetchMatches(trimmed)
      setResult(data)
      setStatus('success')
    } catch (err) {
      setErrorMessage(err.message || 'Something went wrong. Please try again.')
      setStatus('error')
    }
  }

  function handleReset() {
    setReportId('')
    setStatus('idle')
    setResult(null)
    setErrorMessage('')
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-10">
      {/* Heading */}
      <div className="mb-7">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-full px-3 py-1 mb-3">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
          </svg>
          Find Matches
        </span>
        <h1 className="text-2xl font-bold text-gray-900">Find My Matches</h1>
        <p className="text-sm text-gray-500 mt-1">
          Enter the report ID you received when you submitted your report. The
          system will search for new possible matches since your last check.
        </p>
      </div>

      {/* Search box */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm mb-6">
        <form onSubmit={handleSearch}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Your Report ID
          </label>
          <div className="flex gap-3">
            <input
              type="text"
              value={reportId}
              onChange={(e) => setReportId(e.target.value)}
              placeholder="e.g. L001 or F023"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
            />
            <button
              type="submit"
              disabled={!reportId.trim() || status === 'loading'}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {status === 'loading' ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Searching…
                </span>
              ) : (
                'Search'
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Error */}
      {status === 'error' && (
        <StatusMessage type="error" message={errorMessage} />
      )}

      {/* Results */}
      {status === 'success' && result && (
        <div>
          {/* Original report summary */}
          {result.report && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-5 text-sm">
              <p className="text-xs text-gray-400 mb-1">Your report</p>
              <p className="font-medium text-gray-800">
                {result.report.item_name || 'Item'}{' '}
                <span className="font-normal text-gray-500">
                  — {result.report.report_type === 'lost' ? 'Lost' : 'Found'} at{' '}
                  {result.report.location || '—'}
                </span>
              </p>
              {result.report.description && (
                <p className="text-gray-500 mt-1 leading-relaxed">
                  {result.report.description}
                </p>
              )}
            </div>
          )}

          {/* Match list */}
          {result.matches && result.matches.length > 0 ? (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold text-gray-800">
                  Possible Matches
                </h2>
                <span className="text-xs text-gray-400">
                  {result.matches.length} result{result.matches.length !== 1 ? 's' : ''}
                </span>
              </div>
              <p className="text-xs text-gray-400 mb-4">
                These are automatically identified — they are not confirmed matches.
                Contact the person directly to verify.
              </p>
              <div className="space-y-4">
                {result.matches.map((match) => (
                  <MatchCard key={match.report_id} match={match} />
                ))}
              </div>
            </div>
          ) : (
            <div className="border border-gray-200 rounded-xl p-6 text-center">
              <svg
                className="w-10 h-10 text-gray-300 mx-auto mb-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="text-sm font-medium text-gray-600 mb-1">No matches found</p>
              <p className="text-xs text-gray-400">
                There are no matching reports right now. New reports are added every day
                — check back later.
              </p>
            </div>
          )}

          <button
            onClick={handleReset}
            className="mt-6 text-sm text-blue-600 hover:underline"
          >
            ← Search another report ID
          </button>
        </div>
      )}
    </main>
  )
}
