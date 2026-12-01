-- Create a table to store ketubah artist images
CREATE TABLE IF NOT EXISTS ketubah_artist_images (
  id SERIAL PRIMARY KEY,
  artist_name TEXT UNIQUE NOT NULL,
  image_url TEXT NOT NULL,
  thumbnail_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create storage bucket for ketubah images (run this in Supabase Dashboard > Storage)
-- Or use: INSERT INTO storage.buckets (id, name, public) VALUES ('ketubah-images', 'ketubah-images', true);

-- Sample data with real ketubah artists and placeholder for images
-- Replace the image_url values with actual Supabase Storage URLs after uploading images
INSERT INTO ketubah_artist_images (artist_name, image_url) VALUES
  ('Ketubah.com', 'https://fcmuxmfmivhfftuzbihb.supabase.co/storage/v1/object/public/ketubah-images/ketubah-com.jpg'),
  ('The Ketubah', 'https://fcmuxmfmivhfftuzbihb.supabase.co/storage/v1/object/public/ketubah-images/the-ketubah.jpg'),
  ('Mickie Caspi', 'https://fcmuxmfmivhfftuzbihb.supabase.co/storage/v1/object/public/ketubah-images/mickie-caspi.jpg'),
  ('Nava Shoham', 'https://fcmuxmfmivhfftuzbihb.supabase.co/storage/v1/object/public/ketubah-images/nava-shoham.jpg'),
  ('Adriana Saipe', 'https://fcmuxmfmivhfftuzbihb.supabase.co/storage/v1/object/public/ketubah-images/adriana-saipe.jpg'),
  ('Judith Joseph', 'https://fcmuxmfmivhfftuzbihb.supabase.co/storage/v1/object/public/ketubah-images/judith-joseph.jpg'),
  ('Danny Azoulay', 'https://fcmuxmfmivhfftuzbihb.supabase.co/storage/v1/object/public/ketubah-images/danny-azoulay.jpg'),
  ('Claire Carter', 'https://fcmuxmfmivhfftuzbihb.supabase.co/storage/v1/object/public/ketubah-images/claire-carter.jpg')
ON CONFLICT (artist_name) DO UPDATE SET
  image_url = EXCLUDED.image_url,
  updated_at = NOW();

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_ketubah_artist_name ON ketubah_artist_images(artist_name);
