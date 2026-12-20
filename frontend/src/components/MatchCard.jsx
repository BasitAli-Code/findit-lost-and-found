/**
 * MatchCard
 *
 * Displays one NLP match result returned by the backend.
 * All fields are optional — the card renders gracefully if some are missing.
 *
 * Expected `match` shape (mirrors what the backend will return):
 * {
 *   report_id, report_type, item_name, item_category,
 *   description, location, date, color, brand_or_material,
 *   distinctive_features, phone_number,
 *   similarity_score,          // 0–1 float from NLP
 *   image_urls: []             // Cloudinary URLs
 * }
 */

export default function MatchCard({ match }) {
  const {
    report_id,
    item_name,
    item_category,
    description,
    location,
    date,
    color,
    brand_or_material,
    distinctive_features,
    phone_number,
    similarity_score,
    image_urls = [],
  } = match

  const scorePercent =
    similarity_score != null ? Math.round(similarity_score * 100) : null

  const scoreColor =
    scorePercent >= 70
      ? 'text-green-600 bg-green-50 border-green-200'
      : scorePercent >= 40
      ? 'text-yellow-600 bg-yellow-50 border-yellow-200'
      : 'text-gray-500 bg-gray-50 border-gray-200'

  return (
    <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <p className="text-xs text-gray-400 mb-0.5">{report_id}</p>
          <h3 className="font-semibold text-gray-900 text-base leading-tight">
            {item_name || 'Unnamed item'}
          </h3>
          {item_category && (
            <span className="inline-block mt-1 text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
              {item_category}
            </span>
          )}
        </div>

        {/* Similarity score badge */}
        {scorePercent != null && (
          <span
            className={`flex-shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full border ${scoreColor}`}
          >
            {scorePercent}% match
          </span>
        )}
      </div>

      {/* Images */}
      {image_urls.length > 0 && (
        <div className="flex gap-2 mb-3 flex-wrap">
          {image_urls.map((url, i) => (
            <img
              key={i}
              src={url}
              alt={`Item photo ${i + 1}`}
              className="w-24 h-24 object-cover rounded-lg border border-gray-200"
            />
          ))}
        </div>
      )}

      {/* Description */}
      {description && (
        <p className="text-sm text-gray-600 mb-3 leading-relaxed">{description}</p>
      )}

      {/* Detail grid */}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm mb-3">
        {location && <Detail label="Location" value={location} />}
        {date && <Detail label="Date" value={date} />}
        {color && <Detail label="Color" value={color} />}
        {brand_or_material && (
          <Detail label="Brand / Material" value={brand_or_material} />
        )}
        {distinctive_features && (
          <Detail
            label="Features"
            value={distinctive_features}
            wide
          />
        )}
      </dl>

      {/* Contact */}
      {phone_number && (
        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2 text-sm text-gray-700">
          <svg
            className="w-4 h-4 text-gray-400 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
            />
          </svg>
          <span>{phone_number}</span>
        </div>
      )}
    </div>
  )
}

function Detail({ label, value, wide }) {
  return (
    <div className={wide ? 'col-span-2' : ''}>
      <dt className="text-xs text-gray-400">{label}</dt>
      <dd className="text-gray-700">{value}</dd>
    </div>
  )
}
