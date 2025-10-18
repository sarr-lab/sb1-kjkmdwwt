/*
  # Create Storage Buckets for Project Files

  1. Storage Buckets
    - `project-documents` - For storing project documents (PDFs, contracts, etc.)
    - `project-photos` - For storing project photos
  
  2. Security
    - Enable public access for easier development
    - Policies for authenticated users
*/

INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('project-documents', 'project-documents', true),
  ('project-photos', 'project-photos', true)
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Allow authenticated users to upload documents'
  ) THEN
    CREATE POLICY "Allow authenticated users to upload documents"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'project-documents');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Allow authenticated users to view documents'
  ) THEN
    CREATE POLICY "Allow authenticated users to view documents"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (bucket_id = 'project-documents');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Allow authenticated users to delete documents'
  ) THEN
    CREATE POLICY "Allow authenticated users to delete documents"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (bucket_id = 'project-documents');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Allow authenticated users to upload photos'
  ) THEN
    CREATE POLICY "Allow authenticated users to upload photos"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'project-photos');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Allow authenticated users to view photos'
  ) THEN
    CREATE POLICY "Allow authenticated users to view photos"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (bucket_id = 'project-photos');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Allow authenticated users to delete photos'
  ) THEN
    CREATE POLICY "Allow authenticated users to delete photos"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (bucket_id = 'project-photos');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Allow public to view documents'
  ) THEN
    CREATE POLICY "Allow public to view documents"
    ON storage.objects FOR SELECT
    TO public
    USING (bucket_id = 'project-documents');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Allow public to view photos'
  ) THEN
    CREATE POLICY "Allow public to view photos"
    ON storage.objects FOR SELECT
    TO public
    USING (bucket_id = 'project-photos');
  END IF;
END $$;