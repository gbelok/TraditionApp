## Backend Setup Guide (Next.js + Supabase)

Your project now follows this architecture:
```
React Native Mobile App → Next.js Backend API → Supabase Database
```

## Project Structure

```
TraditionApp/
├── backend/                 # Next.js backend server
│   ├── app/
│   │   └── api/            # API routes
│   │       ├── events/     # Events endpoints
│   │       └── tasks/      # Tasks endpoints
│   ├── lib/
│   │   └── supabase.ts     # Supabase client configuration
│   └── .env.local          # Backend environment variables
├── src/                    # React Native mobile app
│   ├── services/
│   │   └── api.ts          # API service for mobile app
│   └── ...
└── .env                    # Mobile app environment variables
```

## Setup Instructions

### 1. Configure Supabase

First, set up your Supabase project and get your credentials from the dashboard.

### 2. Configure Backend Environment Variables

Edit `backend/.env.local`:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NEXT_PUBLIC_API_URL=http://localhost:3000
```

⚠️ **Important**: Use the **service role key** (not the anon key) for the backend, as it has elevated permissions.

### 3. Configure Mobile App Environment Variables

Create `.env` in the root directory:

```env
EXPO_PUBLIC_API_URL=http://localhost:3000
```

For physical device testing, replace `localhost` with your computer's IP address:
```env
EXPO_PUBLIC_API_URL=http://192.168.1.X:3000
```

### 4. Set Up Database Schema

Run these SQL commands in your Supabase SQL Editor:

```sql
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Users table
create table users (
  id uuid references auth.users primary key,
  email text unique not null,
  created_at timestamp with time zone default now()
);

-- Events table
create table events (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references users(id) on delete cascade,
  event_type text not null,
  religion text,
  event_date timestamp with time zone,
  created_at timestamp with time zone default now()
);

-- Tasks table
create table tasks (
  id uuid default uuid_generate_v4() primary key,
  event_id uuid references events(id) on delete cascade,
  task_name text not null,
  completed boolean default false,
  created_at timestamp with time zone default now()
);

-- Enable Row Level Security
alter table users enable row level security;
alter table events enable row level security;
alter table tasks enable row level security;

-- RLS Policies (optional - backend uses service role)
create policy "Users can read their own data"
  on users for select
  using (auth.uid() = id);

create policy "Users can read their own events"
  on events for select
  using (auth.uid() = user_id);

create policy "Users can read their event tasks"
  on tasks for select
  using (
    event_id in (
      select id from events where user_id = auth.uid()
    )
  );
```

## Running the Application

### Start the Backend Server

```bash
cd backend
npm run dev
```

Backend will run on `http://localhost:3000`

### Start the Mobile App

In a separate terminal:

```bash
# From the root directory
npm start
```

## API Endpoints

### Events

- **GET** `/api/events` - Get all events
- **POST** `/api/events` - Create a new event
  ```json
  {
    "user_id": "uuid",
    "event_type": "wedding",
    "religion": "judaism",
    "event_date": "2025-06-15T00:00:00Z"
  }
  ```
- **GET** `/api/events/[id]` - Get single event
- **PATCH** `/api/events/[id]` - Update event
- **DELETE** `/api/events/[id]` - Delete event

### Tasks

- **GET** `/api/tasks?event_id=uuid` - Get tasks for an event
- **POST** `/api/tasks` - Create a new task
  ```json
  {
    "event_id": "uuid",
    "task_name": "Officiants",
    "completed": false
  }
  ```

## Using the API in Your Mobile App

Import the API service:

```typescript
import { api } from '../services/api';

// Create an event
const response = await api.createEvent({
  user_id: 'user-uuid',
  event_type: 'wedding',
  religion: 'judaism',
  event_date: '2025-06-15T00:00:00Z'
});

if (response.success) {
  console.log('Event created:', response.data);
} else {
  console.error('Error:', response.error);
}

// Get all events
const events = await api.getEvents();

// Create a task
const task = await api.createTask({
  event_id: 'event-uuid',
  task_name: 'Book venue',
  completed: false
});
```

## Development Tips

### Testing API Endpoints

Use tools like:
- **Postman** - GUI for API testing
- **curl** - Command line testing
  ```bash
  curl http://localhost:3000/api/events
  ```
- **Thunder Client** (VS Code extension)

### Debugging

- Backend logs appear in the terminal running `npm run dev`
- Check Network tab in React Native Debugger
- Use `console.log` in API routes for debugging

### CORS Configuration

If you encounter CORS issues, add this to your API routes:

```typescript
export async function GET(request: NextRequest) {
  // ... your code

  return NextResponse.json(data, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
```

## Deployment

### Backend Deployment (Vercel)

1. Push backend code to GitHub
2. Connect to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

### Update Mobile App

After deploying backend, update `.env`:

```env
EXPO_PUBLIC_API_URL=https://your-backend.vercel.app
```

## Troubleshooting

**Connection refused**:
- Make sure backend server is running
- Check that API URL is correct in mobile app `.env`
- For physical devices, use your computer's IP address

**Supabase errors**:
- Verify service role key in backend `.env.local`
- Check database tables exist
- Review RLS policies if using them

**Type errors**:
- Run `npm install` in both root and backend directories
- Check TypeScript configuration
