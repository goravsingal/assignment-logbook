import { useState } from 'react'
import LocationInput from './LocationInput'

const LOCATION_FIELDS = [
  { key: 'current_location', label: 'Current Location', placeholder: 'e.g. Chicago, IL' },
  { key: 'pickup_location', label: 'Pickup Location', placeholder: 'e.g. St. Louis, MO' },
  { key: 'dropoff_location', label: 'Dropoff Location', placeholder: 'e.g. Dallas, TX' },
]

export default function TripForm({ onSubmit, loading }) {
  const [form, setForm] = useState({
    current_location: '',
    pickup_location: '',
    dropoff_location: '',
    current_cycle_used: '',
  })
  const [errors, setErrors] = useState({})

  const validate = () => {
    const errs = {}
    if (!form.current_location.trim()) errs.current_location = 'Required'
    if (!form.pickup_location.trim()) errs.pickup_location = 'Required'
    if (!form.dropoff_location.trim()) errs.dropoff_location = 'Required'

    const cycle = parseFloat(form.current_cycle_used)
    if (form.current_cycle_used === '' || isNaN(cycle))
      errs.current_cycle_used = 'Required'
    else if (cycle < 0 || cycle > 70)
      errs.current_cycle_used = 'Must be 0-70'

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    onSubmit({
      ...form,
      current_cycle_used: parseFloat(form.current_cycle_used),
    })
  }

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Trip Details</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {LOCATION_FIELDS.map((f) => (
          <div key={f.key}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {f.label}
            </label>
            <LocationInput
              value={form[f.key]}
              onChange={(val) => handleChange(f.key, val)}
              placeholder={f.placeholder}
              hasError={!!errors[f.key]}
            />
            {errors[f.key] && (
              <p className="text-red-500 text-xs mt-1">{errors[f.key]}</p>
            )}
          </div>
        ))}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Current Cycle Used (hrs)
          </label>
          <input
            type="number"
            placeholder="0-70"
            min={0}
            max={70}
            step={0.5}
            value={form.current_cycle_used}
            onChange={(e) => handleChange('current_cycle_used', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.current_cycle_used ? 'border-red-400' : 'border-gray-300'
            }`}
          />
          {errors.current_cycle_used && (
            <p className="text-red-500 text-xs mt-1">{errors.current_cycle_used}</p>
          )}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer text-sm"
        >
          {loading ? 'Planning...' : 'Plan Trip'}
        </button>
      </form>
    </div>
  )
}
