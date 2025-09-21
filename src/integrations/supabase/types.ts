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
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      ai_settings: {
        Row: {
          created_at: string | null
          id: string
          is_debug_mode: boolean | null
          is_developer_mode: boolean | null
          outline_context: string | null
          outline_prompt: string | null
          polish_context: string | null
          polish_prompt: string | null
          summary_context: string | null
          summary_prompt: string | null
          system_prompts: Json | null
          tags_context: string | null
          tags_prompt: string | null
          updated_at: string | null
          user_id: string
          writing_context: string | null
          writing_prompt: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_debug_mode?: boolean | null
          is_developer_mode?: boolean | null
          outline_context?: string | null
          outline_prompt?: string | null
          polish_context?: string | null
          polish_prompt?: string | null
          summary_context?: string | null
          summary_prompt?: string | null
          system_prompts?: Json | null
          tags_context?: string | null
          tags_prompt?: string | null
          updated_at?: string | null
          user_id: string
          writing_context?: string | null
          writing_prompt?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_debug_mode?: boolean | null
          is_developer_mode?: boolean | null
          outline_context?: string | null
          outline_prompt?: string | null
          polish_context?: string | null
          polish_prompt?: string | null
          summary_context?: string | null
          summary_prompt?: string | null
          system_prompts?: Json | null
          tags_context?: string | null
          tags_prompt?: string | null
          updated_at?: string | null
          user_id?: string
          writing_context?: string | null
          writing_prompt?: string | null
        }
        Relationships: []
      }
      character_usage: {
        Row: {
          created_at: string
          id: string
          total_characters: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          total_characters?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          total_characters?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cloud_files: {
        Row: {
          content: Json
          created_at: string
          id: string
          name: string
          size: number
          subtype: string | null
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content: Json
          created_at?: string
          id?: string
          name: string
          size?: number
          subtype?: string | null
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: Json
          created_at?: string
          id?: string
          name?: string
          size?: number
          subtype?: string | null
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_writing_stats: {
        Row: {
          characters: number
          completed: boolean
          created_at: string
          date: string
          id: string
          target: number
          updated_at: string
          user_id: string
        }
        Insert: {
          characters?: number
          completed?: boolean
          created_at?: string
          date: string
          id?: string
          target?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          characters?: number
          completed?: boolean
          created_at?: string
          date?: string
          id?: string
          target?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      knowledge_base: {
        Row: {
          axis: string
          created_at: string | null
          examples: string | null
          explanation: string | null
          id: number
          tag: string
          updated_at: string | null
        }
        Insert: {
          axis: string
          created_at?: string | null
          examples?: string | null
          explanation?: string | null
          id?: number
          tag: string
          updated_at?: string | null
        }
        Update: {
          axis?: string
          created_at?: string | null
          examples?: string | null
          explanation?: string | null
          id?: number
          tag?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      novel_chapters: {
        Row: {
          content: string | null
          created_at: string | null
          id: string
          novel_id: string
          position: number
          title: string
          updated_at: string | null
          volume_id: string | null
        }
        Insert: {
          content?: string | null
          created_at?: string | null
          id?: string
          novel_id: string
          position: number
          title: string
          updated_at?: string | null
          volume_id?: string | null
        }
        Update: {
          content?: string | null
          created_at?: string | null
          id?: string
          novel_id?: string
          position?: number
          title?: string
          updated_at?: string | null
          volume_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "novel_chapters_novel_id_fkey"
            columns: ["novel_id"]
            isOneToOne: false
            referencedRelation: "novels"
            referencedColumns: ["id"]
          },
        ]
      }
      novel_volumes: {
        Row: {
          created_at: string | null
          id: string
          novel_id: string
          position: number
          title: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          novel_id: string
          position?: number
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          novel_id?: string
          position?: number
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      novels: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          outline: Json | null
          summary: string | null
          tags: Json | null
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          outline?: Json | null
          summary?: string | null
          tags?: Json | null
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          outline?: Json | null
          summary?: string | null
          tags?: Json | null
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          agent_code: string | null
          assigned_agent_code: string | null
          avatar_url: string | null
          created_at: string | null
          display_name: string | null
          id: string
          is_agent: boolean | null
          is_vip: boolean | null
          membership_start_date: string | null
          membership_tier: string | null
          phone: string | null
          storage_quota: number | null
          storage_used: number | null
          total_recharged: number | null
          updated_at: string | null
          user_code: string | null
          vip_expiry: string | null
          words_quota: number | null
        }
        Insert: {
          agent_code?: string | null
          assigned_agent_code?: string | null
          avatar_url?: string | null
          created_at?: string | null
          display_name?: string | null
          id: string
          is_agent?: boolean | null
          is_vip?: boolean | null
          membership_start_date?: string | null
          membership_tier?: string | null
          phone?: string | null
          storage_quota?: number | null
          storage_used?: number | null
          total_recharged?: number | null
          updated_at?: string | null
          user_code?: string | null
          vip_expiry?: string | null
          words_quota?: number | null
        }
        Update: {
          agent_code?: string | null
          assigned_agent_code?: string | null
          avatar_url?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string
          is_agent?: boolean | null
          is_vip?: boolean | null
          membership_start_date?: string | null
          membership_tier?: string | null
          phone?: string | null
          storage_quota?: number | null
          storage_used?: number | null
          total_recharged?: number | null
          updated_at?: string | null
          user_code?: string | null
          vip_expiry?: string | null
          words_quota?: number | null
        }
        Relationships: []
      }
      referrals: {
        Row: {
          created_at: string | null
          id: string
          membership_tier: string
          referred_id: string
          referrer_id: string
          reward_amount: number | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          membership_tier: string
          referred_id: string
          referrer_id: string
          reward_amount?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          membership_tier?: string
          referred_id?: string
          referrer_id?: string
          reward_amount?: number | null
        }
        Relationships: []
      }
      token_usage: {
        Row: {
          created_at: string
          id: string
          total_tokens: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          total_tokens?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          total_tokens?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          agent_code: string | null
          amount: number
          created_at: string | null
          id: string
          membership_tier: string
          payment_method: string | null
          referral_code: string | null
          user_id: string
          wechat_order_id: string | null
        }
        Insert: {
          agent_code?: string | null
          amount: number
          created_at?: string | null
          id?: string
          membership_tier: string
          payment_method?: string | null
          referral_code?: string | null
          user_id: string
          wechat_order_id?: string | null
        }
        Update: {
          agent_code?: string | null
          amount?: number
          created_at?: string | null
          id?: string
          membership_tier?: string
          payment_method?: string | null
          referral_code?: string | null
          user_id?: string
          wechat_order_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_wechat_order_id_fkey"
            columns: ["wechat_order_id"]
            isOneToOne: false
            referencedRelation: "wechat_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      wechat_orders: {
        Row: {
          body: string
          code_url: string | null
          created_at: string
          expires_at: string
          id: string
          membership_tier: string
          out_trade_no: string
          paid_at: string | null
          prepay_id: string | null
          status: string
          total_fee: number
          transaction_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          body: string
          code_url?: string | null
          created_at?: string
          expires_at: string
          id?: string
          membership_tier: string
          out_trade_no: string
          paid_at?: string | null
          prepay_id?: string | null
          status?: string
          total_fee: number
          transaction_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          code_url?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          membership_tier?: string
          out_trade_no?: string
          paid_at?: string | null
          prepay_id?: string | null
          status?: string
          total_fee?: number
          transaction_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      writing_goals: {
        Row: {
          created_at: string
          daily_target: number
          id: string
          monthly_target: number
          updated_at: string
          user_id: string
          weekly_target: number
        }
        Insert: {
          created_at?: string
          daily_target?: number
          id?: string
          monthly_target?: number
          updated_at?: string
          user_id: string
          weekly_target?: number
        }
        Update: {
          created_at?: string
          daily_target?: number
          id?: string
          monthly_target?: number
          updated_at?: string
          user_id?: string
          weekly_target?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_character_quota: {
        Args: { amount_param: number; user_id_param: string }
        Returns: undefined
      }
      add_token_quota: {
        Args: { amount_param: number; user_id_param: string }
        Returns: undefined
      }
      generate_padded_user_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
