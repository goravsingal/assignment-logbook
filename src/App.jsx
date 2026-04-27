import { useState } from 'react'
import axios from 'axios'
import TripForm from './components/TripForm'
import MapView from './components/MapView'
import LogSheet from './components/LogSheet'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function App() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [tripKey, setTripKey] = useState(0)

  const handleSubmit = async (formData) => {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await axios.post(`${API_URL}/api/trip/`, formData)
      setResult(response.data)
      setTripKey((k) => k + 1)
    } catch (err) {
      const message =
        err.response?.data?.error ||
        'Failed to plan trip. Please check your inputs and try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 no-print">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6">
          <h1 className="text-2xl font-bold text-gray-900">
            ELD Trip Planner
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Plan your route with FMCSA Hours of Service compliance
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="lg:w-96 shrink-0 no-print">
            <TripForm onSubmit={handleSubmit} loading={loading} />
          </div>

          <div className="flex-1 min-w-0">
            {loading && (
              <div className="flex items-center justify-center h-64 bg-white rounded-lg border border-gray-200">
                <div className="text-center">
                  <div className="inline-block w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-3" />
                  <p className="text-gray-600">Planning your trip...</p>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800 font-medium">Error</p>
                <p className="text-red-600 text-sm mt-1">{error}</p>
              </div>
            )}

            {result && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg border border-gray-200 p-4 no-print">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-semibold text-gray-900">
                      Route Overview
                    </h2>
                    <div className="flex gap-4 text-sm text-gray-600">
                      <span>{result.route.total_miles} mi</span>
                      <span>{result.route.total_hours} hrs driving</span>
                    </div>
                  </div>
                  <MapView key={tripKey} route={result.route} />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4 no-print">
                    <h2 className="text-lg font-semibold text-gray-900">
                      Driver's Daily Logs
                    </h2>
                    <button
                      onClick={() => window.print()}
                      className="px-4 py-2 bg-gray-800 text-white text-sm rounded-lg hover:bg-gray-700 cursor-pointer"
                    >
                      Print Logs
                    </button>
                  </div>
                  <div className="space-y-6">
                    {result.logs.map((log, i) => (
                      <div key={i} className="print-only">
                        <LogSheet log={log} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {!loading && !error && !result && (
              <div className="flex items-center justify-center h-64 bg-white rounded-lg border border-gray-200">
                <p className="text-gray-400">
                  Enter trip details to see your route and logs
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
