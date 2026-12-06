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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      blog_posts: {
        Row: {
          author: string
          content: string
          cover_image: string
          created_at: string
          excerpt: string
          id: string
          meta_description: string | null
          meta_title: string | null
          og_image: string | null
          published: boolean
          published_at: string | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          content?: string
          cover_image?: string
          created_at?: string
          excerpt?: string
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          og_image?: string | null
          published?: boolean
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          author?: string
          content?: string
          cover_image?: string
          created_at?: string
          excerpt?: string
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          og_image?: string | null
          published?: boolean
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      booking_leads: {
        Row: {
          brief_sent_at: string | null
          budget_range: string | null
          call_duration_min: number
          call_type: string
          cancel_token: string
          challenge_type: string
          created_at: string
          email: string
          full_name: string
          google_event_id: string | null
          id: string
          meeting_link: string | null
          organization: string
          organization_website: string | null
          pre_call_answers: Json | null
          referral_source: string | null
          reminder_sent_at: string | null
          scheduled_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brief_sent_at?: string | null
          budget_range?: string | null
          call_duration_min: number
          call_type: string
          cancel_token?: string
          challenge_type: string
          created_at?: string
          email: string
          full_name: string
          google_event_id?: string | null
          id?: string
          meeting_link?: string | null
          organization: string
          organization_website?: string | null
          pre_call_answers?: Json | null
          referral_source?: string | null
          reminder_sent_at?: string | null
          scheduled_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          brief_sent_at?: string | null
          budget_range?: string | null
          call_duration_min?: number
          call_type?: string
          cancel_token?: string
          challenge_type?: string
          created_at?: string
          email?: string
          full_name?: string
          google_event_id?: string | null
          id?: string
          meeting_link?: string | null
          organization?: string
          organization_website?: string | null
          pre_call_answers?: Json | null
          referral_source?: string | null
          reminder_sent_at?: string | null
          scheduled_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          organization: string | null
          service_interest: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          organization?: string | null
          service_interest: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          organization?: string | null
          service_interest?: string
        }
        Relationships: []
      }
      hub_photos: {
        Row: {
          caption: string | null
          created_at: string
          hub_slug: string
          id: string
          image_url: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          hub_slug: string
          id?: string
          image_url: string
          sort_order?: number
        }
        Update: {
          caption?: string | null
          created_at?: string
          hub_slug?: string
          id?: string
          image_url?: string
          sort_order?: number
        }
        Relationships: []
      }
      proposal_view_events: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          id: string
          notified_at: string | null
          page_url: string
          proposal_slug: string
          referrer: string | null
          region: string | null
          user_agent: string | null
          view_bucket: string
          viewer_timezone: string | null
          visitor_hash: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          id?: string
          notified_at?: string | null
          page_url: string
          proposal_slug: string
          referrer?: string | null
          region?: string | null
          user_agent?: string | null
          view_bucket: string
          viewer_timezone?: string | null
          visitor_hash: string
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          id?: string
          notified_at?: string | null
          page_url?: string
          proposal_slug?: string
          referrer?: string | null
          region?: string | null
          user_agent?: string | null
          view_bucket?: string
          viewer_timezone?: string | null
          visitor_hash?: string
        }
        Relationships: []
      }
      research_leads: {
        Row: {
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          organization: string
          report_slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name: string
          organization: string
          report_slug: string
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          organization?: string
          report_slug?: string
        }
        Relationships: []
      }
      research_reports: {
        Row: {
          cover_image: string
          cover_label: string | null
          created_at: string
          description: string
          id: string
          pdf_url: string | null
          published: boolean
          slug: string
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          cover_image: string
          cover_label?: string | null
          created_at?: string
          description: string
          id?: string
          pdf_url?: string | null
          published?: boolean
          slug: string
          sort_order?: number
          title: string
        }
        Update: {
          cover_image?: string
          cover_label?: string | null
          created_at?: string
          description?: string
          id?: string
          pdf_url?: string | null
          published?: boolean
          slug?: string
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      sample_content_requests: {
        Row: {
          assigned_team_member: string | null
          created_at: string
          email: string
          first_name: string
          follow_up_email_status: string
          generated_post_ideas: string | null
          id: string
          interested_in_ongoing_content_support: boolean
          internal_notes: string | null
          last_name: string
          lead_magnet: string
          organization_name: string
          organization_type: string
          sample_pack_notes: string | null
          sample_pack_url: string | null
          source: string
          stage: string
          status: string
          tags: string[]
          updated_at: string
          visibility_goal: string
          visual_prompt_notes: string | null
          website_or_social_link: string
        }
        ComputedFields: never
        Insert: {
          assigned_team_member?: string | null
          created_at?: string
          email: string
          first_name: string
          follow_up_email_status?: string
          generated_post_ideas?: string | null
          id?: string
          interested_in_ongoing_content_support?: boolean
          internal_notes?: string | null
          last_name: string
          lead_magnet?: string
          organization_name: string
          organization_type: string
          sample_pack_notes?: string | null
          sample_pack_url?: string | null
          source?: string
          stage?: string
          status?: string
          tags?: string[]
          updated_at?: string
          visibility_goal: string
          visual_prompt_notes?: string | null
          website_or_social_link: string
        }
        Update: {
          assigned_team_member?: string | null
          created_at?: string
          email?: string
          first_name?: string
          follow_up_email_status?: string
          generated_post_ideas?: string | null
          id?: string
          interested_in_ongoing_content_support?: boolean
          internal_notes?: string | null
          last_name?: string
          lead_magnet?: string
          organization_name?: string
          organization_type?: string
          sample_pack_notes?: string | null
          sample_pack_url?: string | null
          source?: string
          stage?: string
          status?: string
          tags?: string[]
          updated_at?: string
          visibility_goal?: string
          visual_prompt_notes?: string | null
          website_or_social_link?: string
        }
        Relationships: []
      }
      site_events: {
        Row: {
          event: string
          id: number
          occurred_at: string
          path: string
          props: NonNullable<Json>
          referrer: string | null
          utm: NonNullable<Json>
          visitor: string | null
        }
        ComputedFields: never
        Insert: {
          event?: string
          id?: never
          occurred_at?: string
          path: string
          props?: NonNullable<Json>
          referrer?: string | null
          utm?: NonNullable<Json>
          visitor?: string | null
        }
        Update: {
          event?: string
          id?: never
          occurred_at?: string
          path?: string
          props?: NonNullable<Json>
          referrer?: string | null
          utm?: NonNullable<Json>
          visitor?: string | null
        }
        Relationships: []
      }
      study_leads: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          organization: string | null
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id?: string
          organization?: string | null
          source?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          organization?: string | null
          source?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
