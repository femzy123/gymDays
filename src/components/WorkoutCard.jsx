import { Link } from 'react-router-dom'

const WorkoutCard = ({ workout, onDelete, onReorder, canMoveUp, canMoveDown }) => {
  const getYouTubeVideoId = (url) => {
    if (!url) return null
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)
    return match ? match[1] : null
  }

  const getYouTubeSearchUrl = (title, focus) => {
    const query = encodeURIComponent(`${title} ${focus || 'form'}`)
    return `https://www.youtube.com/results?search_query=${query}`
  }

  const videoId = getYouTubeVideoId(workout.video_url)

  return (
    <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {workout.title}
          </h3>
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            {workout.sets && (
              <span><strong>Sets:</strong> {workout.sets}</span>
            )}
            {workout.reps && (
              <span><strong>Reps:</strong> {workout.reps}</span>
            )}
            {workout.focus && (
              <span><strong>Focus:</strong> {workout.focus}</span>
            )}
            {workout.difficulty && (
              <span><strong>Difficulty:</strong> {workout.difficulty}</span>
            )}
            {workout.equipment && (
              <span><strong>Equipment:</strong> {workout.equipment}</span>
            )}
            {workout.rest_seconds && (
              <span><strong>Rest:</strong> {workout.rest_seconds}s</span>
            )}
          </div>
        </div>
        <div className="flex space-x-2 ml-4">
          <button
            onClick={() => onReorder(workout.id, 'up')}
            disabled={!canMoveUp}
            className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Move up"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
          </button>
          <button
            onClick={() => onReorder(workout.id, 'down')}
            disabled={!canMoveDown}
            className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Move down"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(workout.id)}
            className="p-2 text-red-600 hover:text-red-800"
            title="Delete workout"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {workout.benefits && (
        <div className="mb-4">
          <p className="text-gray-700">{workout.benefits}</p>
        </div>
      )}

      {videoId ? (
        <div className="mb-4">
          <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${videoId}`}
              title={workout.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        </div>
      ) : (
        <div className="mb-4">
          <a
            href={getYouTubeSearchUrl(workout.title, workout.focus)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
            Search on YouTube
          </a>
        </div>
      )}
    </div>
  )
}

export default WorkoutCard