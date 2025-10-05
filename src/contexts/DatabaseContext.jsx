import React, { createContext, useContext, useState, useEffect } from 'react'

const DatabaseContext = createContext()

export const useDatabase = () => {
  const context = useContext(DatabaseContext)
  if (!context) {
    throw new Error('useDatabase must be used within a DatabaseProvider')
  }
  return context
}

export const DatabaseProvider = ({ children }) => {
  const [db, setDb] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)

  const initDb = async () => {
    if (isInitialized) return db
    
    setIsLoading(true)
    try {
      // Dynamically import sql.js
      const initSqlJs = (await import('sql.js')).default
      
      // Load database from IndexedDB or create new one
      let data = null
      try {
        const stored = localStorage.getItem('gymdays_db')
        if (stored) {
          data = new Uint8Array(JSON.parse(stored))
        }
      } catch (e) {
        console.warn('Could not load existing database:', e)
      }

      const SQL = await initSqlJs({
        locateFile: file => `https://sql.js.org/dist/${file}`
      })

      const database = new SQL.Database(data)
      
      // Create tables if they don't exist
      database.exec(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL UNIQUE
        );

        CREATE TABLE IF NOT EXISTS days (
          id TEXT PRIMARY KEY,
          label TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS workouts (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          day_id TEXT NOT NULL,
          title TEXT NOT NULL,
          sets INTEGER,
          reps TEXT,
          focus TEXT,
          video_url TEXT,
          benefits TEXT,
          equipment TEXT,
          difficulty TEXT,
          rest_seconds INTEGER,
          order_index INTEGER NOT NULL DEFAULT 0,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
      `)

      // Seed days if empty
      const daysResult = database.exec("SELECT COUNT(*) as count FROM days")
      if (daysResult[0].values[0][0] === 0) {
        database.exec(`
          INSERT INTO days (id, label) VALUES 
          ('mon', 'Monday'),
          ('tue', 'Tuesday'),
          ('wed', 'Wednesday'),
          ('thu', 'Thursday'),
          ('fri', 'Friday');
        `)
      }

      setDb(database)
      setIsInitialized(true)
      return database
    } catch (error) {
      console.error('Failed to initialize database:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const persistDb = () => {
    if (db) {
      const data = db.export()
      localStorage.setItem('gymdays_db', JSON.stringify(Array.from(data)))
    }
  }

  const listUsers = () => {
    if (!db) return []
    const result = db.exec("SELECT * FROM users ORDER BY name")
    return result[0]?.values.map(([id, name]) => ({ id, name })) || []
  }

  const findUserByName = (name) => {
    if (!db) return null
    const result = db.exec("SELECT id, name FROM users WHERE name = ? LIMIT 1", [name])
    const row = result[0]?.values[0]
    return row ? { id: row[0], name: row[1] } : null
  }

  const createUser = (name) => {
    if (!db) throw new Error('Database not initialized')
    const id = crypto.randomUUID()
    db.exec("INSERT INTO users (id, name) VALUES (?, ?)", [id, name])
    persistDb()
    return { id, name }
  }

  const updateUser = (id, newName) => {
    if (!db) throw new Error('Database not initialized')
    db.exec("UPDATE users SET name = ? WHERE id = ?", [newName, id])
    persistDb()
    return { id, name: newName }
  }

  const deleteUser = (id) => {
    if (!db) throw new Error('Database not initialized')
    db.exec("DELETE FROM users WHERE id = ?", [id])
    persistDb()
  }

  const listWorkouts = (userId, dayId) => {
    if (!db) return []
    const result = db.exec(
      "SELECT * FROM workouts WHERE user_id = ? AND day_id = ? ORDER BY order_index",
      [userId, dayId]
    )
    return result[0]?.values.map(row => ({
      id: row[0],
      user_id: row[1],
      day_id: row[2],
      title: row[3],
      sets: row[4],
      reps: row[5],
      focus: row[6],
      video_url: row[7],
      benefits: row[8],
      equipment: row[9],
      difficulty: row[10],
      rest_seconds: row[11],
      order_index: row[12]
    })) || []
  }

  const createWorkout = (data) => {
    if (!db) throw new Error('Database not initialized')
    const id = crypto.randomUUID()
    const { user_id, day_id, title, sets, reps, focus, video_url, benefits, equipment, difficulty, rest_seconds } = data
    
    // Get max order_index for this day
    const maxOrderResult = db.exec(
      "SELECT MAX(order_index) as max_order FROM workouts WHERE user_id = ? AND day_id = ?",
      [user_id, day_id]
    )
    const order_index = (maxOrderResult[0]?.values[0][0] || -1) + 1

    db.exec(
      `INSERT INTO workouts (id, user_id, day_id, title, sets, reps, focus, video_url, benefits, equipment, difficulty, rest_seconds, order_index) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, user_id, day_id, title, sets, reps, focus, video_url, benefits, equipment, difficulty, rest_seconds, order_index]
    )
    persistDb()
    return { id, user_id, day_id, title, sets, reps, focus, video_url, benefits, equipment, difficulty, rest_seconds, order_index }
  }

  const deleteWorkout = (id) => {
    if (!db) throw new Error('Database not initialized')
    db.exec("DELETE FROM workouts WHERE id = ?", [id])
    persistDb()
  }

  const reorderWorkout = (id, direction) => {
    if (!db) throw new Error('Database not initialized')
    
    // Get current workout and its order
    const currentResult = db.exec("SELECT user_id, day_id, order_index FROM workouts WHERE id = ?", [id])
    if (!currentResult[0]?.values[0]) return
    
    const [user_id, day_id, currentOrder] = currentResult[0].values[0]
    const newOrder = direction === 'up' ? currentOrder - 1 : currentOrder + 1
    
    // Get the workout that will be swapped
    const swapResult = db.exec(
      "SELECT id FROM workouts WHERE user_id = ? AND day_id = ? AND order_index = ?",
      [user_id, day_id, newOrder]
    )
    
    if (swapResult[0]?.values[0]) {
      const swapId = swapResult[0].values[0][0]
      
      // Swap the order indices
      db.exec("UPDATE workouts SET order_index = ? WHERE id = ?", [newOrder, id])
      db.exec("UPDATE workouts SET order_index = ? WHERE id = ?", [currentOrder, swapId])
      persistDb()
    }
  }

  const importJson = async (jsonData) => {
    if (!db) throw new Error('Database not initialized')
    // Do NOT wipe globally. Upsert by user name.

    // Handle canonical format (users-first)
    if (jsonData.users && Array.isArray(jsonData.users)) {
      for (const userData of jsonData.users) {
        // Find or create user by unique name
        let user = findUserByName(userData.name)
        if (!user) {
          user = createUser(userData.name)
        } else {
          // Override existing workouts for this user (keep others intact)
          db.exec("DELETE FROM workouts WHERE user_id = ?", [user.id])
        }
        
        if (userData.workouts && Array.isArray(userData.workouts)) {
          for (const workoutData of userData.workouts) {
            const dayId = normalizeDayId(workoutData.day)
            if (dayId) {
              createWorkout({
                user_id: user.id,
                day_id: dayId,
                title: workoutData.title,
                sets: workoutData.sets ? parseInt(workoutData.sets) : null,
                reps: workoutData.reps || null,
                focus: workoutData.focus || null,
                video_url: workoutData.video_url || null,
                benefits: workoutData.benefits || null,
                equipment: workoutData.equipment || null,
                difficulty: workoutData.difficulty || null,
                rest_seconds: workoutData.rest_seconds || null
              })
            }
          }
        }
      }
    }
    // Handle legacy format
    else if (jsonData.exercises && Array.isArray(jsonData.exercises)) {
      // For legacy, target a single "Default User" profile by name
      let defaultUser = findUserByName('Default User')
      if (!defaultUser) {
        defaultUser = createUser('Default User')
      } else {
        db.exec("DELETE FROM workouts WHERE user_id = ?", [defaultUser.id])
      }
      
      for (const exerciseData of jsonData.exercises) {
        const dayId = normalizeDayId(exerciseData.day)
        if (dayId) {
          createWorkout({
            user_id: defaultUser.id,
            day_id: dayId,
            title: exerciseData.exercise,
            sets: exerciseData.sets ? parseInt(exerciseData.sets) : null,
            reps: exerciseData.reps || null,
            focus: exerciseData.focus || null,
            video_url: exerciseData.video && exerciseData.video.startsWith('http') ? exerciseData.video : null,
            benefits: exerciseData.benefits || null,
            equipment: null,
            difficulty: null,
            rest_seconds: null
          })
        }
      }
    }
  }

  const normalizeDayId = (day) => {
    const dayMap = {
      'monday': 'mon',
      'mon': 'mon',
      'tuesday': 'tue',
      'tue': 'tue',
      'wednesday': 'wed',
      'wed': 'wed',
      'thursday': 'thu',
      'thu': 'thu',
      'friday': 'fri',
      'fri': 'fri'
    }
    return dayMap[day?.toLowerCase()] || null
  }

  const exportData = () => {
    if (!db) throw new Error('Database not initialized')
    
    const users = listUsers()
    const exportData = {
      users: users.map(user => {
        const userWorkouts = []
        const days = ['mon', 'tue', 'wed', 'thu', 'fri']
        
        days.forEach(dayId => {
          const workouts = listWorkouts(user.id, dayId)
          workouts.forEach(workout => {
            userWorkouts.push({
              day: dayId,
              title: workout.title,
              sets: workout.sets,
              reps: workout.reps,
              focus: workout.focus,
              video_url: workout.video_url,
              benefits: workout.benefits,
              equipment: workout.equipment,
              difficulty: workout.difficulty,
              rest_seconds: workout.rest_seconds,
              order_index: workout.order_index
            })
          })
        })
        
        return {
          name: user.name,
          workouts: userWorkouts
        }
      })
    }
    
    return exportData
  }

  const exportUserData = (userId) => {
    if (!db) throw new Error('Database not initialized')
    const result = db.exec("SELECT name FROM users WHERE id = ?", [userId])
    const userName = result[0]?.values?.[0]?.[0]
    if (!userName) return null
    const days = ['mon', 'tue', 'wed', 'thu', 'fri']
    const workouts = []
    days.forEach((dayId) => {
      listWorkouts(userId, dayId).forEach(w => {
        workouts.push({
          day: dayId,
          title: w.title,
          sets: w.sets,
          reps: w.reps,
          focus: w.focus,
          video_url: w.video_url,
          benefits: w.benefits,
          equipment: w.equipment,
          difficulty: w.difficulty,
          rest_seconds: w.rest_seconds,
          order_index: w.order_index,
        })
      })
    })
    return { users: [{ name: userName, workouts }] }
  }

  const downloadData = () => {
    const data = exportData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gymdays-export-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const downloadUserData = (userId) => {
    const data = exportUserData(userId)
    if (!data) return
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gymdays-${data.users[0].name.replace(/[^a-z0-9_-]+/gi,'-')}-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const value = {
    db,
    isLoading,
    isInitialized,
    initDb,
    persistDb,
    listUsers,
    createUser,
    updateUser,
    deleteUser,
    listWorkouts,
    createWorkout,
    deleteWorkout,
    reorderWorkout,
    importJson,
    exportData,
    downloadData,
    exportUserData,
    downloadUserData,
    findUserByName
  }

  return (
    <DatabaseContext.Provider value={value}>
      {children}
    </DatabaseContext.Provider>
  )
}