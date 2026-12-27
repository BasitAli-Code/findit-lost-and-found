/**
 * useReportForm
 *
 * Shared form state, validation, and submit logic for both
 * the Lost Item and Found Item pages.
 *
 * @param {Function} submitFn   – API function (submitLostReport / submitFoundReport)
 * @returns form state and handlers
 */

import { useState } from 'react'

const INITIAL_FIELDS = {
  item_name: '',
  item_category: '',
  description: '',
  location: '',
  date: '',
  color: '',
  brand_or_material: '',
  distinctive_features: '',
  phone_number: '',
}

function validate(fields) {
  const errors = {}

  if (!fields.item_name.trim())
    errors.item_name = 'Item name is required.'

  if (!fields.item_category)
    errors.item_category = 'Please select a category.'

  if (!fields.description.trim())
    errors.description = 'Description is required.'
  else if (fields.description.trim().length < 10)
    errors.description = 'Please provide a more detailed description (at least 10 characters).'

  if (!fields.location.trim())
    errors.location = 'Location is required.'

  if (!fields.date)
    errors.date = 'Date is required.'

  if (!fields.phone_number.trim())
    errors.phone_number = 'Phone number is required.'
  else if (!/^\+?[\d\s\-().]{7,20}$/.test(fields.phone_number.trim()))
    errors.phone_number = 'Please enter a valid phone number.'

  return errors
}

export default function useReportForm(submitFn) {
  const [fields, setFields] = useState(INITIAL_FIELDS)
  const [images, setImages] = useState([])
  const [uploading, setUploading] = useState(false)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // 'idle' | 'loading' | 'success' | 'error'
  const [result, setResult] = useState(null)   // { reportId, matches }
  const [serverError, setServerError] = useState('')

  function handleChange(e) {
    const { name, value } = e.target
    setFields((prev) => ({ ...prev, [name]: value }))
    // Clear the error for this field as the user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (uploading || status === 'loading') return

    const validationErrors = validate(fields)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setStatus('loading')
    setServerError('')

    try {
      const data = await submitFn({ ...fields, photos: JSON.stringify(images) })
      setResult(data)
      setStatus('success')
    } catch (err) {
      setServerError(err.message || 'Something went wrong. Please try again.')
      setStatus('error')
    }
  }

  function resetForm() {
    setImages([])
    setFields(INITIAL_FIELDS)
    setErrors({})
    setStatus('idle')
    setResult(null)
    setServerError('')
  }

  return {
    fields,
    images, setImages, uploading, setUploading,
    errors,
    status,
    result,
    serverError,
    handleChange,
    handleSubmit,
    resetForm,
  }
}
