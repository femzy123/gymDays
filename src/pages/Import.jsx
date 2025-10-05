import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDatabase } from '../contexts/DatabaseContext'

const Import = () => {
  const navigate = useNavigate()
  const { initDb, importJson } = useDatabase()
  const [isImporting, setIsImporting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleFileSelect = (event) => {
    const file = event.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (e) => {
      try {
        const jsonData = JSON.parse(e.target.result)
        await handleImport(jsonData)
      } catch (err) {
        setError('Invalid JSON file. Please check the format and try again.')
        console.error('JSON parse error:', err)
      }
    }
    reader.readAsText(file)
  }

  const handleImport = async (jsonData) => {
    setIsImporting(true)
    setError('')
    setSuccess('')

    try {
      await initDb()
      await importJson(jsonData)
      setSuccess('Data imported successfully! Redirecting to home...')
      setTimeout(() => {
        navigate('/')
      }, 1500)
    } catch (err) {
      setError('Failed to import data. Please check the file format and try again.')
      console.error('Import error:', err)
    } finally {
      setIsImporting(false)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    const files = e.dataTransfer.files
    if (files.length > 0) {
      const file = files[0]
      if (file.type === 'application/json' || file.name.endsWith('.json')) {
        const reader = new FileReader()
        reader.onload = async (e) => {
          try {
            const jsonData = JSON.parse(e.target.result)
            await handleImport(jsonData)
          } catch (err) {
            setError('Invalid JSON file. Please check the format and try again.')
            console.error('JSON parse error:', err)
          }
        }
        reader.readAsText(file)
      } else {
        setError('Please select a JSON file.')
      }
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Import Workout Data
        </h1>
        <p className="text-gray-600">
          Upload a JSON file to import workout plans and user data
        </p>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">
              Warning: This will replace all existing data
            </h3>
            <div className="mt-2 text-sm text-yellow-700">
              <p>Importing will clear all current users and workouts, then load the new data from your JSON file.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <div
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" stroke="currentColor" fill="none" viewBox="0 0 48 48">
            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="text-sm text-gray-600">
            <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
              <span>Upload a JSON file</span>
              <input
                id="file-upload"
                name="file-upload"
                type="file"
                className="sr-only"
                accept=".json,application/json"
                onChange={handleFileSelect}
                disabled={isImporting}
              />
            </label>
            <p className="pl-1">or drag and drop</p>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            JSON files only
          </p>
        </div>

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Import Error
                </h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div className="mt-4 bg-green-50 border border-green-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-green-800">
                  Success
                </h3>
                <div className="mt-2 text-sm text-green-700">
                  <p>{success}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {isImporting && (
          <div className="mt-4 flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-sm text-gray-600">Importing data...</span>
          </div>
        )}
      </div>

      <div className="mt-8 bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Supported JSON Formats
        </h3>
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Canonical Format (Recommended)</h4>
            <pre className="text-xs bg-white p-3 rounded border overflow-x-auto">
{`{
  "users": [
    {
      "name": "Alice",
      "workouts": [
        {
          "day": "mon",
          "title": "Dumbbell Bench Press",
          "sets": 3,
          "reps": "10-12",
          "focus": "Chest",
          "video_url": "https://www.youtube.com/watch?v=...",
          "benefits": "Builds chest size and strength.",
          "equipment": "Dumbbells",
          "difficulty": "Beginner",
          "rest_seconds": 60
        }
      ]
    }
  ]
}`}
            </pre>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Legacy Format</h4>
            <pre className="text-xs bg-white p-3 rounded border overflow-x-auto">
{`{
  "workout_plan_title": "Beginner 5-Day Split",
  "exercises": [
    {
      "day": "Monday",
      "exercise": "Dumbbell Bench Press",
      "sets": "3",
      "reps": "10-12",
      "focus": "Chest",
      "video": "[Search for: dumbbell bench press form]",
      "benefits": "Builds chest size and strength."
    }
  ]
}`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Import
