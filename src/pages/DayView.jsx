import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useDatabase } from '../contexts/DatabaseContext'
import WorkoutCard from '../components/WorkoutCard'

const DayView = () => {
  const { userId, dayId } = useParams()
  const { initDb, listUsers, listWorkouts, deleteWorkout, reorderWorkout } = useDatabase()
  const [user, setUser] = useState(null)
  const [workouts, setWorkouts] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const dayLabels = {
    'mon': 'Monday',
    'tue': 'Tuesday',
    'wed': 'Wednesday',
    'thu': 'Thursday',
    'fri': 'Friday'
  }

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

        // Get workouts for this day
        const dayWorkouts = listWorkouts(userId, dayId)
        setWorkouts(dayWorkouts)
      } catch (error) {
        console.error('Failed to load day data:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [userId, dayId, initDb, listUsers, listWorkouts])

  const handleDeleteWorkout = (workoutId) => {
    if (window.confirm('Are you sure you want to delete this workout?')) {
      deleteWorkout(workoutId)
      setWorkouts(workouts.filter(w => w.id !== workoutId))
    }
  }

  const handleReorderWorkout = (workoutId, direction) => {
    reorderWorkout(workoutId, direction)
    // Reload workouts to get updated order
    const updatedWorkouts = listWorkouts(userId, dayId)
    setWorkouts(updatedWorkouts)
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
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link to={`/users/${userId}`} className="text-blue-600 hover:text-blue-800 mb-4 inline-block">
          ← Back to {user.name}'s Plan
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">
          {dayLabels[dayId]} Workouts
        </h1>
        <p className="text-gray-600 mt-2">
          {user.name}'s {dayLabels[dayId].toLowerCase()} routine
        </p>
      </div>

      <div className="mb-6">
        <Link
          to={`/users/${userId}/day/${dayId}/new`}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Workout
        </Link>
      </div>

      {workouts.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow border border-gray-200">
          <div className="mb-4">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No workouts yet
          </h3>
          <p className="text-gray-600 mb-4">
            Add your first workout to get started
          </p>
          <Link
            to={`/users/${userId}/day/${dayId}/new`}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
          >
            Add Workout
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {workouts.map((workout, index) => (
            <WorkoutCard
              key={workout.id}
              workout={workout}
              onDelete={handleDeleteWorkout}
              onReorder={handleReorderWorkout}
              canMoveUp={index > 0}
              canMoveDown={index < workouts.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default DayView