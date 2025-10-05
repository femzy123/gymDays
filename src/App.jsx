import { Routes, Route } from 'react-router-dom'
import { DatabaseProvider } from './contexts/DatabaseContext'
import Header from './components/Header'
import Home from './pages/Home'
import UserDays from './pages/UserDays'
import DayView from './pages/DayView'
import WorkoutForm from './pages/WorkoutForm'
import Import from './pages/Import'

function App() {
  return (
    <DatabaseProvider>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/users/:userId" element={<UserDays />} />
            <Route path="/users/:userId/day/:dayId" element={<DayView />} />
            <Route path="/users/:userId/day/:dayId/new" element={<WorkoutForm />} />
            <Route path="/import" element={<Import />} />
          </Routes>
        </main>
      </div>
    </DatabaseProvider>
  )
}

export default App