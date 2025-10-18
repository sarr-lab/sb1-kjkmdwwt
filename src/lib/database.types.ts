export interface Database {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string;
          name: string;
          description: string;
          purchase_price: number;
          target_sale_price: number;
          status: string;
          start_date: string | null;
          target_end_date: string | null;
          created_at: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string;
          purchase_price?: number;
          target_sale_price?: number;
          status?: string;
          start_date?: string | null;
          target_end_date?: string | null;
          created_at?: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string;
          purchase_price?: number;
          target_sale_price?: number;
          status?: string;
          start_date?: string | null;
          target_end_date?: string | null;
          created_at?: string;
          updated_at?: string;
          user_id?: string;
        };
      };
      budget_items: {
        Row: {
          id: string;
          project_id: string;
          category: string;
          description: string;
          planned_cost: number;
          actual_cost: number;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          category: string;
          description?: string;
          planned_cost?: number;
          actual_cost?: number;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          category?: string;
          description?: string;
          planned_cost?: number;
          actual_cost?: number;
          status?: string;
          created_at?: string;
        };
      };
      timeline_tasks: {
        Row: {
          id: string;
          project_id: string;
          name: string;
          description: string;
          start_date: string | null;
          end_date: string | null;
          status: string;
          depends_on: string | null;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          name: string;
          description?: string;
          start_date?: string | null;
          end_date?: string | null;
          status?: string;
          depends_on?: string | null;
          order_index?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          name?: string;
          description?: string;
          start_date?: string | null;
          end_date?: string | null;
          status?: string;
          depends_on?: string | null;
          order_index?: number;
          created_at?: string;
        };
      };
      contractors: {
        Row: {
          id: string;
          name: string;
          company: string;
          trade: string;
          phone: string;
          email: string;
          notes: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          company?: string;
          trade: string;
          phone?: string;
          email?: string;
          notes?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          company?: string;
          trade?: string;
          phone?: string;
          email?: string;
          notes?: string;
          created_at?: string;
          user_id?: string;
        };
      };
      contractor_submissions: {
        Row: {
          id: string;
          project_id: string;
          contractor_id: string;
          category: string;
          bid_amount: number;
          notes: string;
          submitted_date: string;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          contractor_id: string;
          category: string;
          bid_amount?: number;
          notes?: string;
          submitted_date?: string;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          contractor_id?: string;
          category?: string;
          bid_amount?: number;
          notes?: string;
          submitted_date?: string;
          status?: string;
          created_at?: string;
        };
      };
      project_notes: {
        Row: {
          id: string;
          project_id: string;
          category: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          category: string;
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          category?: string;
          content?: string;
          created_at?: string;
        };
      };
      documents: {
        Row: {
          id: string;
          project_id: string;
          name: string;
          type: string;
          file_path: string;
          file_size: number;
          uploaded_at: string;
          uploaded_by: string | null;
        };
        Insert: {
          id?: string;
          project_id: string;
          name: string;
          type?: string;
          file_path: string;
          file_size?: number;
          uploaded_at?: string;
          uploaded_by?: string | null;
        };
        Update: {
          id?: string;
          project_id?: string;
          name?: string;
          type?: string;
          file_path?: string;
          file_size?: number;
          uploaded_at?: string;
          uploaded_by?: string | null;
        };
      };
      photos: {
        Row: {
          id: string;
          project_id: string;
          title: string;
          description: string;
          file_path: string;
          category: string;
          room: string;
          taken_at: string;
          uploaded_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          description?: string;
          file_path: string;
          category?: string;
          room?: string;
          taken_at?: string;
          uploaded_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          title?: string;
          description?: string;
          file_path?: string;
          category?: string;
          room?: string;
          taken_at?: string;
          uploaded_at?: string;
        };
      };
      cash_flows: {
        Row: {
          id: string;
          project_id: string;
          date: string;
          description: string;
          amount: number;
          type: string;
          category: string;
          is_projected: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          date: string;
          description: string;
          amount: number;
          type: string;
          category: string;
          is_projected?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          date?: string;
          description?: string;
          amount?: number;
          type?: string;
          category?: string;
          is_projected?: boolean;
          created_at?: string;
        };
      };
      payment_schedules: {
        Row: {
          id: string;
          project_id: string;
          payment_date: string;
          amount: number;
          principal: number;
          interest: number;
          balance: number;
          status: string;
          note: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          payment_date: string;
          amount: number;
          principal?: number;
          interest?: number;
          balance?: number;
          status?: string;
          note?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          payment_date?: string;
          amount?: number;
          principal?: number;
          interest?: number;
          balance?: number;
          status?: string;
          note?: string;
        };
      };
      messages: {
        Row: {
          id: string;
          project_id: string;
          contractor_id: string | null;
          sender_name: string;
          recipient_name: string;
          subject: string;
          body: string;
          is_read: boolean;
          sent_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          contractor_id?: string | null;
          sender_name: string;
          recipient_name: string;
          subject: string;
          body: string;
          is_read?: boolean;
          sent_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          contractor_id?: string | null;
          sender_name?: string;
          recipient_name?: string;
          subject?: string;
          body?: string;
          is_read?: boolean;
          sent_at?: string;
        };
      };
      notifications: {
        Row: {
          id: string;
          project_id: string | null;
          type: string;
          title: string;
          message: string;
          is_read: boolean;
          priority: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id?: string | null;
          type: string;
          title: string;
          message: string;
          is_read?: boolean;
          priority?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string | null;
          type?: string;
          title?: string;
          message?: string;
          is_read?: boolean;
          priority?: string;
          created_at?: string;
        };
      };
      project_templates: {
        Row: {
          id: string;
          name: string;
          description: string;
          category: string;
          estimated_duration_days: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string;
          category: string;
          estimated_duration_days?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string;
          category?: string;
          estimated_duration_days?: number;
          created_at?: string;
        };
      };
      template_budget_items: {
        Row: {
          id: string;
          template_id: string;
          category: string;
          description: string;
          estimated_cost: number;
          order_index: number;
        };
        Insert: {
          id?: string;
          template_id: string;
          category: string;
          description: string;
          estimated_cost: number;
          order_index?: number;
        };
        Update: {
          id?: string;
          template_id?: string;
          category?: string;
          description?: string;
          estimated_cost?: number;
          order_index?: number;
        };
      };
      template_tasks: {
        Row: {
          id: string;
          template_id: string;
          title: string;
          description: string;
          duration_days: number;
          order_index: number;
          depends_on_index: number | null;
        };
        Insert: {
          id?: string;
          template_id: string;
          title: string;
          description?: string;
          duration_days: number;
          order_index?: number;
          depends_on_index?: number | null;
        };
        Update: {
          id?: string;
          template_id?: string;
          title?: string;
          description?: string;
          duration_days?: number;
          order_index?: number;
          depends_on_index?: number | null;
        };
      };
      checklists: {
        Row: {
          id: string;
          project_id: string;
          phase: string;
          title: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          phase: string;
          title: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          phase?: string;
          title?: string;
          created_at?: string;
        };
      };
      checklist_items: {
        Row: {
          id: string;
          checklist_id: string;
          description: string;
          is_completed: boolean;
          completed_at: string | null;
          order_index: number;
          notes: string;
        };
        Insert: {
          id?: string;
          checklist_id: string;
          description: string;
          is_completed?: boolean;
          completed_at?: string | null;
          order_index?: number;
          notes?: string;
        };
        Update: {
          id?: string;
          checklist_id?: string;
          description?: string;
          is_completed?: boolean;
          completed_at?: string | null;
          order_index?: number;
          notes?: string;
        };
      };
      appointments: {
        Row: {
          id: string;
          project_id: string;
          contractor_id: string | null;
          title: string;
          description: string;
          appointment_date: string;
          duration_minutes: number;
          location: string;
          status: string;
          reminder_sent: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          contractor_id?: string | null;
          title: string;
          description?: string;
          appointment_date: string;
          duration_minutes?: number;
          location?: string;
          status?: string;
          reminder_sent?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          contractor_id?: string | null;
          title?: string;
          description?: string;
          appointment_date?: string;
          duration_minutes?: number;
          location?: string;
          status?: string;
          reminder_sent?: boolean;
          created_at?: string;
        };
      };
      project_shares: {
        Row: {
          id: string;
          project_id: string;
          shared_with_email: string;
          permission_level: string;
          shared_at: string;
          access_token: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          shared_with_email: string;
          permission_level?: string;
          shared_at?: string;
          access_token?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          shared_with_email?: string;
          permission_level?: string;
          shared_at?: string;
          access_token?: string;
        };
      };
      comparables: {
        Row: {
          id: string;
          project_id: string;
          address: string;
          sale_price: number;
          sale_date: string;
          square_feet: number;
          bedrooms: number;
          bathrooms: number;
          distance_miles: number;
          notes: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          address: string;
          sale_price: number;
          sale_date: string;
          square_feet?: number;
          bedrooms?: number;
          bathrooms?: number;
          distance_miles?: number;
          notes?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          address?: string;
          sale_price?: number;
          sale_date?: string;
          square_feet?: number;
          bedrooms?: number;
          bathrooms?: number;
          distance_miles?: number;
          notes?: string;
          created_at?: string;
        };
      };
      property_sites: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          site_title: string;
          site_description: string;
          property_features: string[];
          contact_email: string;
          contact_phone: string;
          is_published: boolean;
          slug: string;
          design_template: string;
          theme_color: string;
          custom_css: string;
          seo_title: string;
          seo_description: string;
          og_image_url: string;
          enable_contact_form: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          site_title: string;
          site_description?: string;
          property_features?: string[];
          contact_email?: string;
          contact_phone?: string;
          is_published?: boolean;
          slug: string;
          design_template?: string;
          theme_color?: string;
          custom_css?: string;
          seo_title?: string;
          seo_description?: string;
          og_image_url?: string;
          enable_contact_form?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          site_title?: string;
          site_description?: string;
          property_features?: string[];
          contact_email?: string;
          contact_phone?: string;
          is_published?: boolean;
          slug?: string;
          design_template?: string;
          theme_color?: string;
          custom_css?: string;
          seo_title?: string;
          seo_description?: string;
          og_image_url?: string;
          enable_contact_form?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      property_site_visits: {
        Row: {
          id: string;
          site_id: string;
          visited_at: string;
          visitor_ip: string;
          user_agent: string;
          referrer: string;
        };
        Insert: {
          id?: string;
          site_id: string;
          visited_at?: string;
          visitor_ip?: string;
          user_agent?: string;
          referrer?: string;
        };
        Update: {
          id?: string;
          site_id?: string;
          visited_at?: string;
          visitor_ip?: string;
          user_agent?: string;
          referrer?: string;
        };
      };
      property_contact_submissions: {
        Row: {
          id: string;
          site_id: string;
          name: string;
          email: string;
          phone: string;
          message: string;
          submitted_at: string;
        };
        Insert: {
          id?: string;
          site_id: string;
          name: string;
          email: string;
          phone?: string;
          message: string;
          submitted_at?: string;
        };
        Update: {
          id?: string;
          site_id?: string;
          name?: string;
          email?: string;
          phone?: string;
          message?: string;
          submitted_at?: string;
        };
      };
    };
  };
}
