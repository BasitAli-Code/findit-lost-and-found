/**
 * ImageUpload
 *
 * Handles 0–2 image selections with previews and individual removal.
 * Calls onChange(files) with the current File array whenever it changes.
 * Does NOT upload anything — the parent sends files to the backend.
 */

import { useRef } from 'react'

const MAX_IMAGES = 2

export default function ImageUpload({ images, onChange }) {
  const inputRef = useRef(null)

  function handleFileChange(e) {
    const selected = Array.from(e.target.files)
    const remaining = MAX_IMAGES - images.length
    const toAdd = selected.slice(0, remaining)
    onChange([...images, ...toAdd])
    // reset input so the same file can be re-added after removal
    e.target.value = ''
  }

  function handleRemove(index) {
    const updated = images.filter((_, i) => i !== index)
    onChange(updated)
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Item Photos{' '}
        <span className="text-gray-400 font-normal">(optional, up to {MAX_IMAGES})</span>
      </label>

      {/* Previews */}
      {images.length > 0 && (
        <div className="flex gap-3 mb-3 flex-wrap">
          {images.map((file, index) => (
            <div key={index} className="relative w-28 h-28">
              <img
                src={URL.createObjectURL(file)}
                alt={`Preview ${index + 1}`}
                className="w-full h-full object-cover rounded-lg border border-gray-200"
              />
              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="absolute -top-2 -right-2 bg-white border border-gray-300 rounded-full w-6 h-6 flex items-center justify-center text-gray-500 hover:text-red-500 hover:border-red-400 shadow-sm transition-colors"
                aria-label="Remove image"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add button — hidden once at max */}
      {images.length < MAX_IMAGES && (
        <>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => inputRef.current.click()}
            className="flex items-center gap-2 px-4 py-2 border border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors bg-gray-50 hover:bg-blue-50"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {images.length === 0 ? 'Add Photo' : 'Add Another Photo'}
          </button>
        </>
      )}

      <p className="text-xs text-gray-400 mt-1">
        {images.length}/{MAX_IMAGES} photos selected
      </p>
    </div>
  )
}
