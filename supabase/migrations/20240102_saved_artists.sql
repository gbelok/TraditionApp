-- Create a table to store saved/favorited artists
CREATE TABLE IF NOT EXISTS saved_artists (
  id SERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  artist_name TEXT NOT NULL,
  artist_data JSONB NOT NULL,
  category TEXT DEFAULT 'ketubah',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, artist_name, category)
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_saved_artists_user ON saved_artists(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_artists_category ON saved_artists(category);
