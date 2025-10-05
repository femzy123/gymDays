import { Link } from 'react-router-dom'
import { useDatabase } from '../contexts/DatabaseContext'

const Header = () => {
  const { downloadData, listUsers } = useDatabase()

  const handleExport = () => {
    try {
      downloadData()
    } catch (error) {
      console.error('Export failed:', error)
      alert('Export failed. Please try again.')
    }
  }

  const hasUsers = listUsers().length > 0

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-gray-900">
            GymDays
          </Link>
          <nav className="flex space-x-4">
            {hasUsers && (
              <button
                onClick={handleExport}
                className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-md"
              >
                Export JSON
              </button>
            )}
            <Link 
              to="/import" 
              className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-md"
            >
              Import JSON
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}

export default Header