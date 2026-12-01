# Supabase Setup Guide (Backend Only)

⚠️ **Note**: This project uses a pure backend architecture. The mobile app communicates with the Next.js backend, which handles all Supabase operations. Supabase is only configured in the backend server.

## Prerequisites

1. Create a Supabase account at [https://supabase.com](https://supabase.com)
2. Create a new project in your Supabase dashboard

## Configuration Steps

### 1. Get Your Supabase Credentials

From your Supabase project dashboard:
- Go to **Settings** → **API**
- Copy your **Project URL**
- Copy your **service_role key** (NOT the anon key)

### 2. Configure Backend Environment

Edit `backend/.env.local` file:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

⚠️ **Important**: Use the **service role key** for the backend as it has elevated permissions for server-side operations.

## Usage

All Supabase operations are handled by the Next.js backend. The mobile app communicates with the backend via REST API.

### From Mobile App

```typescript
import { api } from '../services/api';

// Create an event
const response = await api.createEvent({
  user_id: 'uuid',
  event_type: 'wedding',
  religion: 'judaism'
});

// Get events
const events = await api.getEvents();
```

### From Backend

```typescript
import { supabase } from '@/lib/supabase';

// Fetch data
const { data, error } = await supabase
  .from('events')
  .select('*');
```

## Database Schema

You'll need to create tables in your Supabase database. Here's a suggested starting schema:

### Users Table
```sql
create table users (
  id uuid references auth.users primary key,
  email text unique not null,
  created_at timestamp with time zone default now()
);
```

### Events Table
```sql
create table events (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references users(id) on delete cascade,
  event_type text not null,
  religion text,
  event_date timestamp with time zone,
  created_at timestamp with time zone default now()
);
```

### Tasks Table
```sql
create table tasks (
  id uuid default gen_random_uuid() primary key,
  event_id uuid references events(id) on delete cascade,
  task_name text not null,
  completed boolean default false,
  created_at timestamp with time zone default now()
);
```

## Row Level Security (RLS)

Make sure to enable Row Level Security on your tables and create appropriate policies:

```sql
-- Enable RLS
alter table users enable row level security;
alter table events enable row level security;
alter table tasks enable row level security;

-- Example policy: Users can only read their own data
create policy "Users can read their own data"
  on users for select
  using (auth.uid() = id);

-- Add similar policies for events and tasks
```

## Authentication

To use Supabase authentication:

```typescript
// Sign up
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password'
});

// Sign in
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password'
});

// Sign out
const { error } = await supabase.auth.signOut();
```

## Troubleshooting

- **Environment variables not loading**: Make sure your `.env` file is in the root directory and restart the Expo development server
- **Connection errors**: Verify your Supabase URL and anon key are correct
- **RLS errors**: Check that your Row Level Security policies are configured correctly

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript/introduction)
- [Expo Environment Variables](https://docs.expo.dev/guides/environment-variables/)
