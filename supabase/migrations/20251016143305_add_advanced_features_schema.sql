/*
  # Add Advanced Features Schema

  1. New Tables
    - `documents`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key to projects)
      - `name` (text)
      - `type` (text) - permit, contract, invoice, receipt, other
      - `file_path` (text) - Supabase Storage path
      - `file_size` (integer) - in bytes
      - `uploaded_at` (timestamp)
      - `uploaded_by` (uuid) - future use for multi-user
    
    - `photos`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key to projects)
      - `title` (text)
      - `description` (text)
      - `file_path` (text) - Supabase Storage path
      - `category` (text) - before, during, after
      - `room` (text) - kitchen, bathroom, exterior, etc.
      - `taken_at` (timestamp)
      - `uploaded_at` (timestamp)
    
    - `cash_flows`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key to projects)
      - `date` (date)
      - `description` (text)
      - `amount` (decimal)
      - `type` (text) - income, expense
      - `category` (text)
      - `is_projected` (boolean) - true for projections, false for actual
      - `created_at` (timestamp)
    
    - `payment_schedules`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key to projects)
      - `payment_date` (date)
      - `amount` (decimal)
      - `principal` (decimal)
      - `interest` (decimal)
      - `balance` (decimal)
      - `status` (text) - pending, paid, overdue
      - `note` (text)
    
    - `messages`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key to projects)
      - `contractor_id` (uuid, foreign key to contractors, nullable)
      - `sender_name` (text)
      - `recipient_name` (text)
      - `subject` (text)
      - `body` (text)
      - `is_read` (boolean)
      - `sent_at` (timestamp)
    
    - `notifications`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key to projects, nullable)
      - `type` (text) - payment_due, milestone_reached, budget_alert, task_overdue
      - `title` (text)
      - `message` (text)
      - `is_read` (boolean)
      - `priority` (text) - low, medium, high
      - `created_at` (timestamp)
    
    - `project_templates`
      - `id` (uuid, primary key)
      - `name` (text)
      - `description` (text)
      - `category` (text) - full_renovation, cosmetic, structural
      - `estimated_duration_days` (integer)
      - `created_at` (timestamp)
    
    - `template_budget_items`
      - `id` (uuid, primary key)
      - `template_id` (uuid, foreign key to project_templates)
      - `category` (text)
      - `description` (text)
      - `estimated_cost` (decimal)
      - `order_index` (integer)
    
    - `template_tasks`
      - `id` (uuid, primary key)
      - `template_id` (uuid, foreign key to project_templates)
      - `title` (text)
      - `description` (text)
      - `duration_days` (integer)
      - `order_index` (integer)
      - `depends_on_index` (integer, nullable)
    
    - `checklists`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key to projects)
      - `phase` (text) - acquisition, renovation, listing, closing
      - `title` (text)
      - `created_at` (timestamp)
    
    - `checklist_items`
      - `id` (uuid, primary key)
      - `checklist_id` (uuid, foreign key to checklists)
      - `description` (text)
      - `is_completed` (boolean)
      - `completed_at` (timestamp, nullable)
      - `order_index` (integer)
      - `notes` (text)
    
    - `appointments`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key to projects)
      - `contractor_id` (uuid, foreign key to contractors, nullable)
      - `title` (text)
      - `description` (text)
      - `appointment_date` (timestamp)
      - `duration_minutes` (integer)
      - `location` (text)
      - `status` (text) - scheduled, completed, cancelled
      - `reminder_sent` (boolean)
      - `created_at` (timestamp)
    
    - `project_shares`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key to projects)
      - `shared_with_email` (text)
      - `permission_level` (text) - view_only, comment, edit
      - `shared_at` (timestamp)
      - `access_token` (text) - unique token for access
    
    - `comparables`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key to projects)
      - `address` (text)
      - `sale_price` (decimal)
      - `sale_date` (date)
      - `square_feet` (integer)
      - `bedrooms` (integer)
      - `bathrooms` (decimal)
      - `distance_miles` (decimal)
      - `notes` (text)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all new tables
    - Add policies for authenticated access
*/

-- Documents table
CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  type text NOT NULL DEFAULT 'other',
  file_path text NOT NULL,
  file_size integer NOT NULL DEFAULT 0,
  uploaded_at timestamptz DEFAULT now(),
  uploaded_by uuid
);

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on documents"
  ON documents FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Photos table
CREATE TABLE IF NOT EXISTS photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text DEFAULT '',
  file_path text NOT NULL,
  category text NOT NULL DEFAULT 'during',
  room text DEFAULT '',
  taken_at timestamptz DEFAULT now(),
  uploaded_at timestamptz DEFAULT now()
);

ALTER TABLE photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on photos"
  ON photos FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Cash flows table
CREATE TABLE IF NOT EXISTS cash_flows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  date date NOT NULL,
  description text NOT NULL,
  amount decimal(12, 2) NOT NULL,
  type text NOT NULL,
  category text NOT NULL,
  is_projected boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE cash_flows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on cash_flows"
  ON cash_flows FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Payment schedules table
CREATE TABLE IF NOT EXISTS payment_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  payment_date date NOT NULL,
  amount decimal(12, 2) NOT NULL,
  principal decimal(12, 2) NOT NULL DEFAULT 0,
  interest decimal(12, 2) NOT NULL DEFAULT 0,
  balance decimal(12, 2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending',
  note text DEFAULT ''
);

ALTER TABLE payment_schedules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on payment_schedules"
  ON payment_schedules FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  contractor_id uuid REFERENCES contractors(id) ON DELETE SET NULL,
  sender_name text NOT NULL,
  recipient_name text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  is_read boolean DEFAULT false,
  sent_at timestamptz DEFAULT now()
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on messages"
  ON messages FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  is_read boolean DEFAULT false,
  priority text NOT NULL DEFAULT 'medium',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on notifications"
  ON notifications FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Project templates table
CREATE TABLE IF NOT EXISTS project_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  category text NOT NULL,
  estimated_duration_days integer NOT NULL DEFAULT 90,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE project_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on project_templates"
  ON project_templates FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Template budget items table
CREATE TABLE IF NOT EXISTS template_budget_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id uuid REFERENCES project_templates(id) ON DELETE CASCADE NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  estimated_cost decimal(12, 2) NOT NULL,
  order_index integer NOT NULL DEFAULT 0
);

ALTER TABLE template_budget_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on template_budget_items"
  ON template_budget_items FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Template tasks table
CREATE TABLE IF NOT EXISTS template_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id uuid REFERENCES project_templates(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text DEFAULT '',
  duration_days integer NOT NULL,
  order_index integer NOT NULL DEFAULT 0,
  depends_on_index integer
);

ALTER TABLE template_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on template_tasks"
  ON template_tasks FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Checklists table
CREATE TABLE IF NOT EXISTS checklists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  phase text NOT NULL,
  title text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE checklists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on checklists"
  ON checklists FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Checklist items table
CREATE TABLE IF NOT EXISTS checklist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  checklist_id uuid REFERENCES checklists(id) ON DELETE CASCADE NOT NULL,
  description text NOT NULL,
  is_completed boolean DEFAULT false,
  completed_at timestamptz,
  order_index integer NOT NULL DEFAULT 0,
  notes text DEFAULT ''
);

ALTER TABLE checklist_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on checklist_items"
  ON checklist_items FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  contractor_id uuid REFERENCES contractors(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text DEFAULT '',
  appointment_date timestamptz NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 60,
  location text DEFAULT '',
  status text NOT NULL DEFAULT 'scheduled',
  reminder_sent boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on appointments"
  ON appointments FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Project shares table
CREATE TABLE IF NOT EXISTS project_shares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  shared_with_email text NOT NULL,
  permission_level text NOT NULL DEFAULT 'view_only',
  shared_at timestamptz DEFAULT now(),
  access_token text UNIQUE NOT NULL DEFAULT gen_random_uuid()::text
);

ALTER TABLE project_shares ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on project_shares"
  ON project_shares FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Comparables table
CREATE TABLE IF NOT EXISTS comparables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  address text NOT NULL,
  sale_price decimal(12, 2) NOT NULL,
  sale_date date NOT NULL,
  square_feet integer NOT NULL DEFAULT 0,
  bedrooms integer NOT NULL DEFAULT 0,
  bathrooms decimal(3, 1) NOT NULL DEFAULT 0,
  distance_miles decimal(5, 2) NOT NULL DEFAULT 0,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE comparables ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on comparables"
  ON comparables FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_documents_project_id ON documents(project_id);
CREATE INDEX IF NOT EXISTS idx_photos_project_id ON photos(project_id);
CREATE INDEX IF NOT EXISTS idx_cash_flows_project_id ON cash_flows(project_id);
CREATE INDEX IF NOT EXISTS idx_payment_schedules_project_id ON payment_schedules(project_id);
CREATE INDEX IF NOT EXISTS idx_messages_project_id ON messages(project_id);
CREATE INDEX IF NOT EXISTS idx_notifications_project_id ON notifications(project_id);
CREATE INDEX IF NOT EXISTS idx_checklists_project_id ON checklists(project_id);
CREATE INDEX IF NOT EXISTS idx_appointments_project_id ON appointments(project_id);
CREATE INDEX IF NOT EXISTS idx_comparables_project_id ON comparables(project_id);