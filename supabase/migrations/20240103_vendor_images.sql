-- Create a table to store vendor images
CREATE TABLE IF NOT EXISTS vendor_images (
  id SERIAL PRIMARY KEY,
  vendor_name TEXT NOT NULL,
  vendor_type TEXT NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(vendor_name, vendor_type)
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_vendor_images_type ON vendor_images(vendor_type);
CREATE INDEX IF NOT EXISTS idx_vendor_images_name ON vendor_images(vendor_name);
