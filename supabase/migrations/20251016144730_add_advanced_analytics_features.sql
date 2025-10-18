/*
  # Add Advanced Analytics and Collaboration Features

  1. New Tables
    - `suppliers` - Database of suppliers with ratings
    - `materials` - Library of materials with average costs
    - `material_price_history` - Track material price changes over time
    - `activity_logs` - Track all activities in the system
    - `project_members` - Multi-user collaboration
    - `expense_approvals` - Approval workflow for expenses
    - `financing_sources` - Multiple financing sources per project
    - `warranties` - Track warranties and claims
    - `reports` - Store generated reports
    - `tax_deductions` - Track tax-deductible expenses

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
*/

-- Suppliers table
CREATE TABLE IF NOT EXISTS suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  contact_name text DEFAULT '',
  phone text DEFAULT '',
  email text DEFAULT '',
  address text DEFAULT '',
  website text DEFAULT '',
  rating decimal(2, 1) DEFAULT 0,
  notes text DEFAULT '',
  is_preferred boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on suppliers"
  ON suppliers FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Materials library table
CREATE TABLE IF NOT EXISTS materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  unit text NOT NULL,
  average_cost decimal(12, 2) NOT NULL DEFAULT 0,
  supplier_id uuid REFERENCES suppliers(id) ON DELETE SET NULL,
  description text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on materials"
  ON materials FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Material price history table
CREATE TABLE IF NOT EXISTS material_price_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id uuid REFERENCES materials(id) ON DELETE CASCADE NOT NULL,
  price decimal(12, 2) NOT NULL,
  effective_date date NOT NULL,
  source text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE material_price_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on material_price_history"
  ON material_price_history FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Activity logs table
CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  user_name text NOT NULL DEFAULT 'System',
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  details text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on activity_logs"
  ON activity_logs FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Project members table
CREATE TABLE IF NOT EXISTS project_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'viewer',
  permissions jsonb DEFAULT '{"view": true, "edit": false, "approve": false, "delete": false}'::jsonb,
  invited_at timestamptz DEFAULT now(),
  accepted_at timestamptz,
  is_active boolean DEFAULT true
);

ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on project_members"
  ON project_members FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Expense approvals table
CREATE TABLE IF NOT EXISTS expense_approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_item_id uuid REFERENCES budget_items(id) ON DELETE CASCADE NOT NULL,
  requested_by text NOT NULL,
  requested_amount decimal(12, 2) NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  approved_by text,
  approved_at timestamptz,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE expense_approvals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on expense_approvals"
  ON expense_approvals FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Financing sources table
CREATE TABLE IF NOT EXISTS financing_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  source_name text NOT NULL,
  source_type text NOT NULL,
  amount decimal(12, 2) NOT NULL,
  interest_rate decimal(5, 2) DEFAULT 0,
  term_months integer DEFAULT 0,
  monthly_payment decimal(12, 2) DEFAULT 0,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE financing_sources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on financing_sources"
  ON financing_sources FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Warranties table
CREATE TABLE IF NOT EXISTS warranties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  item_name text NOT NULL,
  category text NOT NULL,
  supplier_id uuid REFERENCES suppliers(id) ON DELETE SET NULL,
  purchase_date date NOT NULL,
  warranty_expiry date NOT NULL,
  cost decimal(12, 2) NOT NULL DEFAULT 0,
  warranty_terms text DEFAULT '',
  document_path text DEFAULT '',
  status text NOT NULL DEFAULT 'active',
  claim_notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE warranties ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on warranties"
  ON warranties FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Reports table
CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  report_type text NOT NULL,
  title text NOT NULL,
  format text NOT NULL DEFAULT 'pdf',
  file_path text DEFAULT '',
  parameters jsonb DEFAULT '{}'::jsonb,
  generated_by text NOT NULL,
  generated_at timestamptz DEFAULT now()
);

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on reports"
  ON reports FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Tax deductions table
CREATE TABLE IF NOT EXISTS tax_deductions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  expense_date date NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  amount decimal(12, 2) NOT NULL,
  tax_year integer NOT NULL,
  deduction_type text NOT NULL,
  receipt_path text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE tax_deductions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on tax_deductions"
  ON tax_deductions FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_activity_logs_project_id ON activity_logs(project_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_members_project_id ON project_members(project_id);
CREATE INDEX IF NOT EXISTS idx_financing_sources_project_id ON financing_sources(project_id);
CREATE INDEX IF NOT EXISTS idx_warranties_project_id ON warranties(project_id);
CREATE INDEX IF NOT EXISTS idx_tax_deductions_project_id ON tax_deductions(project_id);
CREATE INDEX IF NOT EXISTS idx_material_price_history_material_id ON material_price_history(material_id);