/**
 * ReportForm
 *
 * Shared form UI for both Lost and Found item reports.
 * Receives all state and handlers from the useReportForm hook via props.
 *
 * Props:
 *   type         – 'lost' | 'found'  (controls heading colour and label)
 *   fields       – current field values
 *   images       – current File array
 *   setImages    – updater for images
 *   errors       – validation error map
 *   status       – 'idle' | 'loading' | 'success' | 'error'
 *   serverError  – string from API error
 *   result       – { reportId, matches } after success
 *   handleChange – onChange handler
 *   handleSubmit – onSubmit handler
 *   resetForm    – clears everything and returns to idle
 */

import FormField, { inputClass, selectClass, textareaClass } from './FormField'
import ImageUpload from './ImageUpload'
import MatchCard from './MatchCard'
import StatusMessage from './StatusMessage'

const CATEGORIES = [
  'smartphone',
  'laptop / tablet',
  'wallet',
  'keys',
  'bag / backpack',
  'clothing',
  'jewellery / accessories',
  'ID / cards',
  'stationery',
  'headphones / earbuds',
  'water bottle',
  'book / notes',
  'sports equipment',
  'other',
]

const LOCATIONS = [
  'Library',
  'Computer Lab',
  'Cafeteria',
  'Common Room',
  'Lounge',
  'Lecture Hall',
  'Sports Complex',
  'Parking Area',
  'Campus Entrance',
  'Student Centre',
  'Other',
]

export default function ReportForm({
  type,
  fields,
  images,
  setImages,
  errors,
  status,
  serverError,
  result,
  handleChange,
  handleSubmit,
  resetForm,
}) {
  const isLost = type === 'lost'
  const accentColor = isLost ? 'text-red-600' : 'text-green-600'
  const buttonColor = isLost
    ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
    : 'bg-green-600 hover:bg-green-700 focus:ring-green-500'

  // ── Success screen ──────────────────────────────────────────────────────────
  if (status === 'success' && result) {
    return (
      <div>
        {/* Report ID banner */}
        <div className="bg-green-50 border border-green-200 rounded-xl p-5 mb-6">
          <p className="text-sm text-green-700 mb-1">Your report has been submitted.</p>
          <p className="text-sm text-green-600">
            Save your report ID — you will need it to check for matches later.
          </p>
          <div className="mt-3 flex items-center gap-3">
            <span className="text-xs text-green-600 font-medium">Report ID:</span>
            <code className="bg-white border border-green-200 rounded px-3 py-1 text-green-800 font-mono text-sm font-semibold tracking-wide">
              {result.reportId}
            </code>
          </div>
        </div>

        {/* Matches */}
        {result.matches && result.matches.length > 0 ? (
          <div>
            <h2 className="text-base font-semibold text-gray-800 mb-1">
              Possible Matches
            </h2>
            <p className="text-xs text-gray-400 mb-4">
              These are automatically identified — they are not confirmed matches.
            </p>
            <div className="space-y-4">
              {result.matches.map((match) => (
                <MatchCard key={match.report_id} match={match} />
              ))}
            </div>
          </div>
        ) : (
          <div className="border border-gray-200 rounded-xl p-5 text-center text-sm text-gray-500">
            No matches found right now. New reports are added every day — check back later
            using your report ID.
          </div>
        )}

        <button
          onClick={resetForm}
          className="mt-6 text-sm text-blue-600 hover:underline"
        >
          ← Submit another report
        </button>
      </div>
    )
  }

  // ── Form ────────────────────────────────────────────────────────────────────
  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="space-y-5">

        {/* Item name + category */}
        <div className="grid sm:grid-cols-2 gap-4">
          <FormField label="Item Name" required error={errors.item_name}>
            <input
              type="text"
              name="item_name"
              value={fields.item_name}
              onChange={handleChange}
              placeholder="e.g. Black backpack"
              className={inputClass}
            />
          </FormField>

          <FormField label="Category" required error={errors.item_category}>
            <select
              name="item_category"
              value={fields.item_category}
              onChange={handleChange}
              className={selectClass}
            >
              <option value="">Select a category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c.charAt(0).toUpperCase() + c.slice(1)}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        {/* Description — the most important field for NLP */}
        <FormField
          label="Description"
          required
          error={errors.description}
          hint="Describe the item in detail. This is used by the matching system to find possible matches."
        >
          <textarea
            name="description"
            value={fields.description}
            onChange={handleChange}
            rows={4}
            placeholder={
              isLost
                ? 'e.g. I lost my black Nike backpack near the library. It has a small tear on the front pocket and contains my laptop charger.'
                : 'e.g. Found a black Nike backpack near the library entrance. Has a small tear on the front pocket.'
            }
            className={textareaClass}
          />
        </FormField>

        {/* Location + Date */}
        <div className="grid sm:grid-cols-2 gap-4">
          <FormField
            label={isLost ? 'Last Known Location' : 'Found Location'}
            required
            error={errors.location}
          >
            <select
              name="location"
              value={fields.location}
              onChange={handleChange}
              className={selectClass}
            >
              <option value="">Select a location</option>
              {LOCATIONS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label={isLost ? 'Date Lost' : 'Date Found'}
            required
            error={errors.date}
          >
            <input
              type="date"
              name="date"
              value={fields.date}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
              className={inputClass}
            />
          </FormField>
        </div>

        {/* Color + Brand or Material */}
        <div className="grid sm:grid-cols-2 gap-4">
          <FormField label="Color" error={errors.color}>
            <input
              type="text"
              name="color"
              value={fields.color}
              onChange={handleChange}
              placeholder="e.g. Black, Silver"
              className={inputClass}
            />
          </FormField>

          <FormField label="Brand or Material" error={errors.brand_or_material}>
            <input
              type="text"
              name="brand_or_material"
              value={fields.brand_or_material}
              onChange={handleChange}
              placeholder="e.g. Nike, Leather"
              className={inputClass}
            />
          </FormField>
        </div>

        {/* Distinctive features */}
        <FormField
          label="Distinctive Features"
          error={errors.distinctive_features}
          hint="Any unique marks, stickers, damage, or contents that help identify the item."
        >
          <input
            type="text"
            name="distinctive_features"
            value={fields.distinctive_features}
            onChange={handleChange}
            placeholder="e.g. Sticker on the back, broken zipper, initials engraved"
            className={inputClass}
          />
        </FormField>

        {/* Phone number */}
        <FormField
          label="Contact Phone Number"
          required
          error={errors.phone_number}
          hint="Your number will be shown to people whose reports match yours."
        >
          <input
            type="tel"
            name="phone_number"
            value={fields.phone_number}
            onChange={handleChange}
            placeholder="e.g. +44 7700 900000"
            className={inputClass}
          />
        </FormField>

        {/* Images */}
        <ImageUpload images={images} onChange={setImages} />

        {/* Server error */}
        {status === 'error' && (
          <StatusMessage type="error" message={serverError} />
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={status === 'loading'}
          className={`w-full py-2.5 px-4 rounded-lg text-white text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed ${buttonColor}`}
        >
          {status === 'loading' ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Submitting…
            </span>
          ) : (
            `Submit ${isLost ? 'Lost' : 'Found'} Item Report`
          )}
        </button>
      </div>
    </form>
  )
}
