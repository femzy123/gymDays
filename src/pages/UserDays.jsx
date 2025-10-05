import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useDatabase } from '../contexts/DatabaseContext'

const UserDays = () => {
  const { userId } = useParams()
  const { initDb, listUsers, listWorkouts } = useDatabase()
  const [user, setUser] = useState(null)
  const [workoutCounts, setWorkoutCounts] = useState({})
  const [isLoading, setIsLoading] = useState(true)

  const days = [
    { id: 'mon', label: 'Monday' },
    { id: 'tue', label: 'Tuesday' },
    { id: 'wed', label: 'Wednesday' },
    { id: 'thu', label: 'Thursday' },
    { id: 'fri', label: 'Friday' }
  ]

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

        // Get workout counts for each day
        const counts = {}
        for (const day of days) {
          const workouts = listWorkouts(userId, day.id)
          counts[day.id] = workouts.length
        }
        setWorkoutCounts(counts)
      } catch (error) {
        console.error('Failed to load user data:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [userId, initDb, listUsers, listWorkouts])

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
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link to="/" className="text-blue-600 hover:text-blue-800 mb-4 inline-block">
          ← Back to Home
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">
          {user.name}'s Workout Plan
        </h1>
        <p className="text-gray-600 mt-2">
          Select a day to view and manage workouts
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {days.map((day) => (
          <Link
            key={day.id}
            to={`/users/${userId}/day/${day.id}`}
            className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow border border-gray-200"
          >
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {day.label}
              </h3>
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {workoutCounts[day.id] || 0}
              </div>
              <p className="text-sm text-gray-500">
                {workoutCounts[day.id] === 1 ? 'workout' : 'workouts'}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default UserDays
