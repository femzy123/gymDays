import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useDatabase } from '../contexts/DatabaseContext'

const WorkoutForm = () => {
  const { userId, dayId } = useParams()
  const navigate = useNavigate()
  const { initDb, listUsers, createWorkout } = useDatabase()
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    sets: '',
    reps: '',
    focus: '',
    video_url: '',
    benefits: '',
    equipment: '',
    difficulty: '',
    rest_seconds: ''
  })

  useEffect(() => {
    const loadData = async () => {
      try {
        await initDb()
        
        // Find the user
        const users = listUsers()
        const foundUser = users.find(u => u.id === userId)
        if (!foundUser) {
          console.error('User not found')
          return
        }
        setUser(foundUser)
      } catch (error) {
        console.error('Failed to load form data:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [userId, initDb, listUsers])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const workoutData = {
        user_id: userId,
        day_id: dayId,
        title: formData.title,
        sets: formData.sets ? parseInt(formData.sets) : null,
        reps: formData.reps || null,
        focus: formData.focus || null,
        video_url: formData.video_url || null,
        benefits: formData.benefits || null,
        equipment: formData.equipment || null,
        difficulty: formData.difficulty || null,
        rest_seconds: formData.rest_seconds ? parseInt(formData.rest_seconds) : null
      }

      createWorkout(workoutData)
      navigate(`/users/${userId}/day/${dayId}`)
    } catch (error) {
      console.error('Failed to save workout:', error)
      alert('Failed to save workout. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">User not found</h2>
        <Link to="/" className="text-blue-600 hover:text-blue-800">
          ← Back to Home
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link to={`/users/${userId}/day/${dayId}`} className="text-blue-600 hover:text-blue-800 mb-4 inline-block">
          ← Back to Day View
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">
          Add New Workout
        </h1>
        <p className="text-gray-600 mt-2">
          {user.name}'s workout details
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6">
        <div className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Exercise Title *
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Dumbbell Bench Press"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sets" className="block text-sm font-medium text-gray-700 mb-2">
                Sets
              </label>
              <input
                type="number"
                id="sets"
                name="sets"
                value={formData.sets}
                onChange={handleInputChange}
                min="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="3"
              />
            </div>

            <div>
              <label htmlFor="reps" className="block text-sm font-medium text-gray-700 mb-2">
                Reps
              </label>
              <input
                type="text"
                id="reps"
                name="reps"
                value={formData.reps}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="10-12 or AMRAP"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="focus" className="block text-sm font-medium text-gray-700 mb-2">
                Focus Area
              </label>
              <input
                type="text"
                id="focus"
                name="focus"
                value={formData.focus}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Chest, Back, Legs"
              />
            </div>

            <div>
              <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty
              </label>
              <select
                id="difficulty"
                name="difficulty"
                value={formData.difficulty}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select difficulty</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="video_url" className="block text-sm font-medium text-gray-700 mb-2">
              YouTube Video URL
            </label>
            <input
              type="url"
              id="video_url"
              name="video_url"
              value={formData.video_url}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="https://www.youtube.com/watch?v=..."
            />
          </div>

          <div>
            <label htmlFor="equipment" className="block text-sm font-medium text-gray-700 mb-2">
              Equipment
            </label>
            <input
              type="text"
              id="equipment"
              name="equipment"
              value={formData.equipment}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Dumbbells, Barbell, Bodyweight"
            />
          </div>

          <div>
            <label htmlFor="rest_seconds" className="block text-sm font-medium text-gray-700 mb-2">
              Rest Time (seconds)
            </label>
            <input
              type="number"
              id="rest_seconds"
              name="rest_seconds"
              value={formData.rest_seconds}
              onChange={handleInputChange}
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="60"
            />
          </div>

          <div>
            <label htmlFor="benefits" className="block text-sm font-medium text-gray-700 mb-2">
              Benefits
            </label>
            <textarea
              id="benefits"
              name="benefits"
              value={formData.benefits}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Describe the benefits of this exercise..."
            />
          </div>
        </div>

        <div className="mt-8 flex justify-end space-x-4">
          <Link
            to={`/users/${userId}/day/${dayId}`}
            className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Saving...' : 'Create Workout'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default WorkoutForm