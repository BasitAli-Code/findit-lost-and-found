/**
 * FormField
 *
 * Reusable wrapper for a label + input/select/textarea with consistent styling.
 * Renders an error message below the field when `error` is provided.
 */

export default function FormField({
  label,
  required,
  error,
  hint,
  children,
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>

      {hint && <p className="text-xs text-gray-400 mb-1">{hint}</p>}

      {children}

      {error && (
        <p className="mt-1 text-xs text-red-500">{error}</p>
      )}
    </div>
  )
}

// ─── Shared input class strings ──────────────────────────────────────────────
// Exported so form pages can use the same styling without repeating it.

export const inputClass =
  'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'

export const selectClass =
  'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'

export const textareaClass =
  'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none'
