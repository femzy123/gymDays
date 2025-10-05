# GymDays - Lightweight Workout Web App

A mobile-first React web app for managing weekly workout plans with SQLite database persistence in the browser.

## Features

- **User Management**: Create, edit names, and delete users
- **Weekly Planning**: Monday-Friday workout scheduling
- **Exercise Tracking**: Detailed workout entries with sets, reps, focus areas
- **YouTube Integration**: Video embeds and search functionality
- **Data Persistence**: Client-side SQLite database with localStorage storage
- **JSON Export/Import**: Cross-device data sharing via JSON files
- **CRUD Operations**: Create and delete workouts (no editing)
- **Workout Reordering**: Drag-and-drop style reordering within days

## Tech Stack

- **Frontend**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router
- **Database**: SQLite WASM (sql.js) with localStorage persistence
- **Language**: JavaScript (no TypeScript)

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Preview Production Build

```bash
npm run preview
```

## Deployment to Vercel

1. Build the project:
   ```bash
   npm run build
   ```

2. Deploy to Vercel:
   ```bash
   npx vercel --prod
   ```

Or connect your GitHub repository to Vercel for automatic deployments.

## Data Management

### Export Data
- Click "Export JSON" in the header to download your data
- File will be saved as `gymdays-export-YYYY-MM-DD.json`
- Use this file to share data across devices

### Import Data
- Use the Import page to upload JSON files
- Supports both canonical and legacy formats
- Importing will replace all existing data

### User Management
- **Edit User Name**: Click the edit icon next to a user's name
- **Delete User**: Click the delete icon to remove a user and all their workouts
- **Add Workouts**: Click "Add Workout" on any day to create new exercises

## JSON Import Formats

### Canonical Format (Recommended)

```json
{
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
          "video_url": "https://www.youtube.com/watch?v=VmB1G1K7v94",
          "benefits": "Builds chest size and strength.",
          "equipment": "Dumbbells",
          "difficulty": "Beginner",
          "rest_seconds": 60,
          "order_index": 0
        }
      ]
    }
  ]
}
```

### Legacy Format

```json
{
  "workout_plan_title": "Beginner 5-Day Split",
  "exercises": [
    {
      "day": "Monday",
      "exercise": "Dumbbell Bench Press",
      "sets": "3",
      "reps": "10-12",
      "focus": "Chest",
      "video": "https://www.youtube.com/watch?v=VmB1G1K7v94",
      "benefits": "Builds chest size and strength."
    }
  ]
}
```

## Database Schema

The app uses a normalized SQLite schema with three main tables:

- **users**: User information (id, name)
- **days**: Weekday definitions (mon-fri)
- **workouts**: Exercise details with foreign key relationships

## Usage

1. **Import Data**: Use the "Import JSON" button to load workout data
2. **View Users**: Home page shows all users with management options
3. **Browse Days**: Click on a user to see their weekly plan
4. **Manage Workouts**: Add and delete exercises, reorder within days
5. **YouTube Videos**: Watch embedded videos or search for exercise tutorials
6. **Export Data**: Download JSON file for cross-device sharing

## Sample Data

A sample JSON file is included at `src/db/sample-data.json` for testing.

## Cross-Device Data Sharing

To use your data on multiple devices:

1. **Export** your data from one device using "Export JSON"
2. **Transfer** the JSON file to another device (email, cloud storage, etc.)
3. **Import** the JSON file on the other device using "Import JSON"

## Performance

- SQLite database is lazy-loaded only when needed
- Code splitting separates database logic from main bundle
- Minimal dependencies for fast loading
- Mobile-first responsive design

## Browser Support

- Modern browsers with WebAssembly support
- localStorage for data persistence
- ES2022+ features

## License

MIT License - feel free to use and modify as needed.