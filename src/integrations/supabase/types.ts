export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ai_conversations: {
        Row: {
          agent: Database["public"]["Enums"]["ai_agent_kind"]
          created_at: string
          id: string
          merchant_id: string | null
          title: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          agent: Database["public"]["Enums"]["ai_agent_kind"]
          created_at?: string
          id?: string
          merchant_id?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          agent?: Database["public"]["Enums"]["ai_agent_kind"]
          created_at?: string
          id?: string
          merchant_id?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_conversations_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "merchants"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
          tool_calls: Json | null
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
          tool_calls?: Json | null
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
          tool_calls?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "ai_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_recommendations: {
        Row: {
          analysis: string
          confidence: string
          created_at: string
          id: string
          impact: string
          merchant_id: string
          observed_data: string
          recommendation: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          analysis: string
          confidence?: string
          created_at?: string
          id?: string
          impact?: string
          merchant_id: string
          observed_data: string
          recommendation: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          analysis?: string
          confidence?: string
          created_at?: string
          id?: string
          impact?: string
          merchant_id?: string
          observed_data?: string
          recommendation?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_recommendations_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "merchants"
            referencedColumns: ["id"]
          },
        ]
      }
      applications: {
        Row: {
          created_at: string
          id: string
          interview_date: string | null
          notes: string | null
          opening_id: string
          status: Database["public"]["Enums"]["application_status"]
          student_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          interview_date?: string | null
          notes?: string | null
          opening_id: string
          status?: Database["public"]["Enums"]["application_status"]
          student_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          interview_date?: string | null
          notes?: string | null
          opening_id?: string
          status?: Database["public"]["Enums"]["application_status"]
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_opening_id_fkey"
            columns: ["opening_id"]
            isOneToOne: false
            referencedRelation: "job_openings"
            referencedColumns: ["id"]
          },
        ]
      }
      commerce_orders: {
        Row: {
          amount: number
          buyer_email: string | null
          buyer_id: string | null
          created_at: string
          currency: string
          id: string
          merchant_id: string
          product_id: string | null
          quantity: number
          razorpay_order_id: string | null
          status: Database["public"]["Enums"]["commerce_order_status"]
          updated_at: string
        }
        Insert: {
          amount: number
          buyer_email?: string | null
          buyer_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          merchant_id: string
          product_id?: string | null
          quantity?: number
          razorpay_order_id?: string | null
          status?: Database["public"]["Enums"]["commerce_order_status"]
          updated_at?: string
        }
        Update: {
          amount?: number
          buyer_email?: string | null
          buyer_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          merchant_id?: string
          product_id?: string | null
          quantity?: number
          razorpay_order_id?: string | null
          status?: Database["public"]["Enums"]["commerce_order_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "commerce_orders_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "merchants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commerce_orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "commerce_products"
            referencedColumns: ["id"]
          },
        ]
      }
      commerce_payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          error_description: string | null
          id: string
          method: string | null
          order_id: string
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          status: Database["public"]["Enums"]["commerce_payment_status"]
          updated_at: string
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          error_description?: string | null
          id?: string
          method?: string | null
          order_id: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          status?: Database["public"]["Enums"]["commerce_payment_status"]
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          error_description?: string | null
          id?: string
          method?: string | null
          order_id?: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          status?: Database["public"]["Enums"]["commerce_payment_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "commerce_payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "commerce_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      commerce_products: {
        Row: {
          active: boolean
          category: string | null
          created_at: string
          currency: string
          description: string | null
          id: string
          image_url: string | null
          merchant_id: string
          name: string
          price: number
          stock: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          category?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          image_url?: string | null
          merchant_id: string
          name: string
          price: number
          stock?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          category?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          image_url?: string | null
          merchant_id?: string
          name?: string
          price?: number
          stock?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "commerce_products_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "merchants"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          created_at: string
          description: string | null
          id: string
          industry: string | null
          name: string
          owner_id: string | null
          updated_at: string
          website: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          industry?: string | null
          name: string
          owner_id?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          industry?: string | null
          name?: string
          owner_id?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      departments: {
        Row: {
          code: string
          created_at: string
          name: string
        }
        Insert: {
          code: string
          created_at?: string
          name: string
        }
        Update: {
          code?: string
          created_at?: string
          name?: string
        }
        Relationships: []
      }
      internships: {
        Row: {
          application_link: string | null
          company: string
          created_at: string
          date_applied: string | null
          deadline: string | null
          id: string
          interview_date: string | null
          location: string | null
          notes: string | null
          role: string
          skills: string[]
          status: Database["public"]["Enums"]["internship_status"]
          stipend: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          application_link?: string | null
          company: string
          created_at?: string
          date_applied?: string | null
          deadline?: string | null
          id?: string
          interview_date?: string | null
          location?: string | null
          notes?: string | null
          role: string
          skills?: string[]
          status?: Database["public"]["Enums"]["internship_status"]
          stipend?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          application_link?: string | null
          company?: string
          created_at?: string
          date_applied?: string | null
          deadline?: string | null
          id?: string
          interview_date?: string | null
          location?: string | null
          notes?: string | null
          role?: string
          skills?: string[]
          status?: Database["public"]["Enums"]["internship_status"]
          stipend?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      job_openings: {
        Row: {
          company_id: string
          created_at: string
          deadline: string | null
          description: string | null
          eligible_departments: string[]
          id: string
          location: string | null
          max_backlogs: number
          min_cgpa: number
          package_lpa: number | null
          required_skills: string[]
          role: string
          updated_at: string
          vacancies: number
        }
        Insert: {
          company_id: string
          created_at?: string
          deadline?: string | null
          description?: string | null
          eligible_departments?: string[]
          id?: string
          location?: string | null
          max_backlogs?: number
          min_cgpa?: number
          package_lpa?: number | null
          required_skills?: string[]
          role: string
          updated_at?: string
          vacancies?: number
        }
        Update: {
          company_id?: string
          created_at?: string
          deadline?: string | null
          description?: string | null
          eligible_departments?: string[]
          id?: string
          location?: string | null
          max_backlogs?: number
          min_cgpa?: number
          package_lpa?: number | null
          required_skills?: string[]
          role?: string
          updated_at?: string
          vacancies?: number
        }
        Relationships: [
          {
            foreignKeyName: "job_openings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      merchants: {
        Row: {
          business_name: string
          contact_email: string | null
          created_at: string
          currency: string
          id: string
          owner_id: string
          updated_at: string
        }
        Insert: {
          business_name: string
          contact_email?: string | null
          created_at?: string
          currency?: string
          id?: string
          owner_id: string
          updated_at?: string
        }
        Update: {
          business_name?: string
          contact_email?: string | null
          created_at?: string
          currency?: string
          id?: string
          owner_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          college: string | null
          course: string | null
          created_at: string
          full_name: string | null
          github_url: string | null
          graduation_year: number | null
          id: string
          linkedin_url: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          college?: string | null
          course?: string | null
          created_at?: string
          full_name?: string | null
          github_url?: string | null
          graduation_year?: number | null
          id: string
          linkedin_url?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          college?: string | null
          course?: string | null
          created_at?: string
          full_name?: string | null
          github_url?: string | null
          graduation_year?: number | null
          id?: string
          linkedin_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      student_profiles: {
        Row: {
          backlogs: number
          certifications: string[]
          cgpa: number | null
          created_at: string
          department: string | null
          full_name: string | null
          id: string
          phone: string | null
          preferred_roles: string[]
          resume_url: string | null
          roll_no: string | null
          skills: string[]
          updated_at: string
          year: number | null
        }
        Insert: {
          backlogs?: number
          certifications?: string[]
          cgpa?: number | null
          created_at?: string
          department?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          preferred_roles?: string[]
          resume_url?: string | null
          roll_no?: string | null
          skills?: string[]
          updated_at?: string
          year?: number | null
        }
        Update: {
          backlogs?: number
          certifications?: string[]
          cgpa?: number | null
          created_at?: string
          department?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          preferred_roles?: string[]
          resume_url?: string | null
          roll_no?: string | null
          skills?: string[]
          updated_at?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "student_profiles_department_fkey"
            columns: ["department"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["code"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      webhook_events: {
        Row: {
          created_at: string
          error: string | null
          event_id: string | null
          event_type: string
          id: string
          payload: Json
          processed: boolean
          provider: string
          signature: string | null
        }
        Insert: {
          created_at?: string
          error?: string | null
          event_id?: string | null
          event_type: string
          id?: string
          payload: Json
          processed?: boolean
          provider?: string
          signature?: string | null
        }
        Update: {
          created_at?: string
          error?: string | null
          event_id?: string | null
          event_type?: string
          id?: string
          payload?: Json
          processed?: boolean
          provider?: string
          signature?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_role: {
        Args: { _code?: string; _role: Database["public"]["Enums"]["app_role"] }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      ai_agent_kind: "buyer" | "revenue"
      app_role: "student" | "officer" | "company"
      application_status:
        | "applied"
        | "shortlisted"
        | "interviewed"
        | "selected"
        | "rejected"
      commerce_order_status:
        | "pending"
        | "paid"
        | "failed"
        | "refunded"
        | "cancelled"
      commerce_payment_status:
        | "created"
        | "authorized"
        | "captured"
        | "failed"
        | "refunded"
      internship_status:
        | "saved"
        | "applied"
        | "assessment"
        | "interview"
        | "selected"
        | "rejected"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      ai_agent_kind: ["buyer", "revenue"],
      app_role: ["student", "officer", "company"],
      application_status: [
        "applied",
        "shortlisted",
        "interviewed",
        "selected",
        "rejected",
      ],
      commerce_order_status: [
        "pending",
        "paid",
        "failed",
        "refunded",
        "cancelled",
      ],
      commerce_payment_status: [
        "created",
        "authorized",
        "captured",
        "failed",
        "refunded",
      ],
      internship_status: [
        "saved",
        "applied",
        "assessment",
        "interview",
        "selected",
        "rejected",
      ],
    },
  },
} as const
