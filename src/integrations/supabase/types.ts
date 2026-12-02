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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      conversion_reports: {
        Row: {
          category: string
          conversion_id: string
          conversion_status: string
          created_at: string
          id: string
          item_id: string
          net_commission: number
          order_amount: number
          product_name: string
          purchase_time: string
          sub_id_1: string
          sub_id_2: string
          sub_id_3: string
          sub_id_4: string
          suggested_slot: string
          user_id: string
          video_template: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          conversion_id: string
          conversion_status?: string
          created_at?: string
          id?: string
          item_id?: string
          net_commission?: number
          order_amount?: number
          product_name?: string
          purchase_time: string
          sub_id_1?: string
          sub_id_2?: string
          sub_id_3?: string
          sub_id_4?: string
          suggested_slot?: string
          user_id: string
          video_template?: string
        }
        Update: {
          category?: string
          conversion_id?: string
          conversion_status?: string
          created_at?: string
          id?: string
          item_id?: string
          net_commission?: number
          order_amount?: number
          product_name?: string
          purchase_time?: string
          sub_id_1?: string
          sub_id_2?: string
          sub_id_3?: string
          sub_id_4?: string
          suggested_slot?: string
          user_id?: string
          video_template?: string
        }
        Relationships: []
      }
      daily_queue_items: {
        Row: {
          affiliate_link: string
          ai_content_marked: boolean
          benefits: NonNullable<Json>
          caption: string
          category: string
          commission_rate: number
          created_at: string
          estimated_commission: number
          hashtags: string
          id: string
          images: NonNullable<Json>
          item_id: string
          music_track: string
          posted_at: string | null
          price: number
          product_link: string
          product_name: string
          queue_date: string
          rating_star: number
          sales: number
          sales_velocity: number
          score_value: number
          selection_type: string
          shop_id: string
          status: string
          sub_id_1: string
          sub_id_2: string
          sub_id_3: string
          sub_id_4: string
          suggested_slot: string
          suggested_time: string
          user_id: string
          video_template: string
        }
        ComputedFields: never
        Insert: {
          affiliate_link?: string
          ai_content_marked?: boolean
          benefits?: NonNullable<Json>
          caption?: string
          category: string
          commission_rate?: number
          created_at?: string
          estimated_commission?: number
          hashtags?: string
          id?: string
          images?: NonNullable<Json>
          item_id: string
          music_track?: string
          posted_at?: string | null
          price: number
          product_link?: string
          product_name: string
          queue_date?: string
          rating_star?: number
          sales?: number
          sales_velocity?: number
          score_value?: number
          selection_type?: string
          shop_id?: string
          status?: string
          sub_id_1?: string
          sub_id_2?: string
          sub_id_3?: string
          sub_id_4?: string
          suggested_slot?: string
          suggested_time?: string
          user_id: string
          video_template?: string
        }
        Update: {
          affiliate_link?: string
          ai_content_marked?: boolean
          benefits?: NonNullable<Json>
          caption?: string
          category?: string
          commission_rate?: number
          created_at?: string
          estimated_commission?: number
          hashtags?: string
          id?: string
          images?: NonNullable<Json>
          item_id?: string
          music_track?: string
          posted_at?: string | null
          price?: number
          product_link?: string
          product_name?: string
          queue_date?: string
          rating_star?: number
          sales?: number
          sales_velocity?: number
          score_value?: number
          selection_type?: string
          shop_id?: string
          status?: string
          sub_id_1?: string
          sub_id_2?: string
          sub_id_3?: string
          sub_id_4?: string
          suggested_slot?: string
          suggested_time?: string
          user_id?: string
          video_template?: string
        }
        Relationships: []
      }
      product_snapshots: {
        Row: {
          category: string
          commission_rate: number
          created_at: string
          estimated_commission: number
          id: string
          image_url: string
          item_id: string
          offer_link: string
          price: number
          product_link: string
          product_name: string
          rating_star: number
          sales: number
          shop_id: string
          snapshot_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          commission_rate?: number
          created_at?: string
          estimated_commission?: number
          id?: string
          image_url?: string
          item_id: string
          offer_link?: string
          price: number
          product_link?: string
          product_name: string
          rating_star?: number
          sales?: number
          shop_id?: string
          snapshot_date?: string
          user_id: string
        }
        Update: {
          category?: string
          commission_rate?: number
          created_at?: string
          estimated_commission?: number
          id?: string
          image_url?: string
          item_id?: string
          offer_link?: string
          price?: number
          product_link?: string
          product_name?: string
          rating_star?: number
          sales?: number
          shop_id?: string
          snapshot_date?: string
          user_id?: string
        }
        Relationships: []
      }
      selection_rules: {
        Row: {
          category_mix: NonNullable<Json>
          cooldown_days: number
          daily_total: number
          id: string
          max_price: number
          min_price: number
          min_rating: number
          score_count: number
          trending_count: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category_mix?: NonNullable<Json>
          cooldown_days?: number
          daily_total?: number
          id?: string
          max_price?: number
          min_price?: number
          min_rating?: number
          score_count?: number
          trending_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          category_mix?: NonNullable<Json>
          cooldown_days?: number
          daily_total?: number
          id?: string
          max_price?: number
          min_price?: number
          min_rating?: number
          score_count?: number
          trending_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
