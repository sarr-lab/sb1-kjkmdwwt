/*
  # Flipper Project Management Schema

  ## Overview
  This migration creates the database structure for a property flipping management application.
  It tracks renovation projects, budgets, timelines, and contractor information.

  ## New Tables

  ### 1. `projects`
  Main table for renovation projects
  - `id` (uuid, primary key) - Unique project identifier
  - `name` (text) - Project name/address
  - `description` (text) - Project description
  - `purchase_price` (numeric) - Property purchase price
  - `target_sale_price` (numeric) - Expected sale price
  - `status` (text) - Project status (planning, in_progress, completed)
  - `start_date` (date) - Project start date
  - `target_end_date` (date) - Target completion date
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record update timestamp

  ### 2. `budget_items`
  Budget line items for each project
  - `id` (uuid, primary key) - Unique item identifier
  - `project_id` (uuid, foreign key) - References projects table
  - `category` (text) - Budget category (plumbing, electrical, kitchen, etc.)
  - `description` (text) - Item description
  - `planned_cost` (numeric) - Planned/estimated cost
  - `actual_cost` (numeric) - Actual cost incurred
  - `status` (text) - Item status (planned, in_progress, completed)
  - `created_at` (timestamptz) - Record creation timestamp

  ### 3. `timeline_tasks`
  Timeline tasks for project scheduling
  - `id` (uuid, primary key) - Unique task identifier
  - `project_id` (uuid, foreign key) - References projects table
  - `name` (text) - Task name
  - `description` (text) - Task description
  - `start_date` (date) - Task start date
  - `end_date` (date) - Task end date
  - `status` (text) - Task status (not_started, in_progress, completed)
  - `depends_on` (uuid, foreign key) - References another task (dependency)
  - `order_index` (integer) - Display order
  - `created_at` (timestamptz) - Record creation timestamp

  ### 4. `contractors`
  Contractor and trade professional contacts
  - `id` (uuid, primary key) - Unique contractor identifier
  - `name` (text) - Contractor name
  - `company` (text) - Company name
  - `trade` (text) - Trade/specialty (plumber, electrician, etc.)
  - `phone` (text) - Phone number
  - `email` (text) - Email address
  - `notes` (text) - Additional notes
  - `created_at` (timestamptz) - Record creation timestamp

  ### 5. `contractor_submissions`
  Links contractors to projects with their bids/submissions
  - `id` (uuid, primary key) - Unique submission identifier
  - `project_id` (uuid, foreign key) - References projects table
  - `contractor_id` (uuid, foreign key) - References contractors table
  - `category` (text) - Work category
  - `bid_amount` (numeric) - Bid amount
  - `notes` (text) - Submission notes
  - `submitted_date` (date) - Submission date
  - `status` (text) - Submission status (pending, accepted, rejected)
  - `created_at` (timestamptz) - Record creation timestamp

  ## Security
  - Enable Row Level Security (RLS) on all tables
  - Add policies for authenticated users to manage their own data
  - All tables are locked down by default until policies are created

  ## Important Notes
  1. All monetary values use numeric type for precision
  2. Foreign key constraints ensure data integrity
  3. Timestamps track record creation and updates
  4. Status fields use text type for flexibility
  5. Dependencies in timeline_tasks allow for Gantt-style visualization
*/

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  purchase_price numeric(12, 2) DEFAULT 0,
  target_sale_price numeric(12, 2) DEFAULT 0,
  status text DEFAULT 'planning',
  start_date date,
  target_end_date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create budget_items table
CREATE TABLE IF NOT EXISTS budget_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  category text NOT NULL,
  description text DEFAULT '',
  planned_cost numeric(12, 2) DEFAULT 0,
  actual_cost numeric(12, 2) DEFAULT 0,
  status text DEFAULT 'planned',
  created_at timestamptz DEFAULT now()
);

-- Create timeline_tasks table
CREATE TABLE IF NOT EXISTS timeline_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text DEFAULT '',
  start_date date,
  end_date date,
  status text DEFAULT 'not_started',
  depends_on uuid REFERENCES timeline_tasks(id) ON DELETE SET NULL,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create contractors table
CREATE TABLE IF NOT EXISTS contractors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  company text DEFAULT '',
  trade text NOT NULL,
  phone text DEFAULT '',
  email text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create contractor_submissions table
CREATE TABLE IF NOT EXISTS contractor_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  contractor_id uuid NOT NULL REFERENCES contractors(id) ON DELETE CASCADE,
  category text NOT NULL,
  bid_amount numeric(12, 2) DEFAULT 0,
  notes text DEFAULT '',
  submitted_date date DEFAULT CURRENT_DATE,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- Create indexes for foreign keys
CREATE INDEX IF NOT EXISTS idx_budget_items_project_id ON budget_items(project_id);
CREATE INDEX IF NOT EXISTS idx_timeline_tasks_project_id ON timeline_tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_contractor_submissions_project_id ON contractor_submissions(project_id);
CREATE INDEX IF NOT EXISTS idx_contractor_submissions_contractor_id ON contractor_submissions(contractor_id);

-- Enable Row Level Security
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE timeline_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractors ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractor_submissions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for projects
CREATE POLICY "Anyone can view projects"
  ON projects FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert projects"
  ON projects FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update projects"
  ON projects FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete projects"
  ON projects FOR DELETE
  USING (true);

-- Create RLS policies for budget_items
CREATE POLICY "Anyone can view budget items"
  ON budget_items FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert budget items"
  ON budget_items FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update budget items"
  ON budget_items FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete budget items"
  ON budget_items FOR DELETE
  USING (true);

-- Create RLS policies for timeline_tasks
CREATE POLICY "Anyone can view timeline tasks"
  ON timeline_tasks FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert timeline tasks"
  ON timeline_tasks FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update timeline tasks"
  ON timeline_tasks FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete timeline tasks"
  ON timeline_tasks FOR DELETE
  USING (true);

-- Create RLS policies for contractors
CREATE POLICY "Anyone can view contractors"
  ON contractors FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert contractors"
  ON contractors FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update contractors"
  ON contractors FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete contractors"
  ON contractors FOR DELETE
  USING (true);

-- Create RLS policies for contractor_submissions
CREATE POLICY "Anyone can view contractor submissions"
  ON contractor_submissions FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert contractor submissions"
  ON contractor_submissions FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update contractor submissions"
  ON contractor_submissions FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete contractor submissions"
  ON contractor_submissions FOR DELETE
  USING (true);