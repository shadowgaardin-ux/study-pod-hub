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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      chat_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          message_id: string
          pod_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          message_id: string
          pod_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          message_id?: string
          pod_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "pod_discussions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_reactions_pod_id_fkey"
            columns: ["pod_id"]
            isOneToOne: false
            referencedRelation: "pods"
            referencedColumns: ["id"]
          },
        ]
      }
      flashcard_reviews: {
        Row: {
          card_id: string
          created_at: string
          due_at: string
          id: string
          rating: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          created_at?: string
          due_at?: string
          id?: string
          rating: string
          updated_at?: string
          user_id: string
        }
        Update: {
          card_id?: string
          created_at?: string
          due_at?: string
          id?: string
          rating?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "flashcard_reviews_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "flashcards"
            referencedColumns: ["id"]
          },
        ]
      }
      flashcards: {
        Row: {
          back: string
          course: string | null
          created_at: string
          created_by: string
          deck_name: string
          front: string
          id: string
          note_id: string | null
          pod_id: string | null
          semester: string | null
          source_note_ids: string[]
        }
        ComputedFields: never
        Insert: {
          back: string
          course?: string | null
          created_at?: string
          created_by: string
          deck_name: string
          front: string
          id?: string
          note_id?: string | null
          pod_id?: string | null
          semester?: string | null
          source_note_ids?: string[]
        }
        Update: {
          back?: string
          course?: string | null
          created_at?: string
          created_by?: string
          deck_name?: string
          front?: string
          id?: string
          note_id?: string | null
          pod_id?: string | null
          semester?: string | null
          source_note_ids?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "flashcards_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flashcards_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flashcards_pod_id_fkey"
            columns: ["pod_id"]
            isOneToOne: false
            referencedRelation: "pods"
            referencedColumns: ["id"]
          },
        ]
      }
      note_shares: {
        Row: {
          can_edit: boolean
          created_at: string
          note_id: string
          token_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          can_edit?: boolean
          created_at?: string
          note_id: string
          token_hash: string
          user_id: string
        }
        Update: {
          can_edit?: boolean
          created_at?: string
          note_id?: string
          token_hash?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "note_shares_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: true
            referencedRelation: "notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "note_shares_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notes: {
        Row: {
          audio_url: string | null
          course: string | null
          created_at: string
          created_by: string
          id: string
          pod_id: string | null
          semester: string | null
          summary: string | null
          title: string
          transcript: string | null
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          course?: string | null
          created_at?: string
          created_by: string
          id?: string
          pod_id?: string | null
          semester?: string | null
          summary?: string | null
          title: string
          transcript?: string | null
        }
        Update: {
          audio_url?: string | null
          course?: string | null
          created_at?: string
          created_by?: string
          id?: string
          pod_id?: string | null
          semester?: string | null
          summary?: string | null
          title?: string
          transcript?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notes_pod_id_fkey"
            columns: ["pod_id"]
            isOneToOne: false
            referencedRelation: "pods"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_activation_keys: {
        Row: {
          created_at: string
          key_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key_hash: string
        }
        Update: {
          created_at?: string
          key_hash?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          item: string
          months: number
          reference: string
          status: string
          tier: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          item: string
          months: number
          reference: string
          status?: string
          tier: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          item?: string
          months?: number
          reference?: string
          status?: string
          tier?: string
          user_id?: string
        }
        Relationships: []
      }
      pod_discussions: {
        Row: {
          attachment_name: string | null
          attachment_path: string | null
          attachment_size: number | null
          attachment_type: string | null
          created_at: string
          deleted_at: string | null
          duration_ms: number | null
          edited_at: string | null
          id: string
          kind: string
          message: string
          pinned_at: string | null
          pinned_by: string | null
          pod_id: string
          reply_to_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          attachment_type?: string | null
          created_at?: string
          deleted_at?: string | null
          duration_ms?: number | null
          edited_at?: string | null
          id?: string
          kind?: string
          message: string
          pinned_at?: string | null
          pinned_by?: string | null
          pod_id: string
          reply_to_id?: string | null
          user_id: string
        }
        Update: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          attachment_type?: string | null
          created_at?: string
          deleted_at?: string | null
          duration_ms?: number | null
          edited_at?: string | null
          id?: string
          kind?: string
          message?: string
          pinned_at?: string | null
          pinned_by?: string | null
          pod_id?: string
          reply_to_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pod_discussions_pod_id_fkey"
            columns: ["pod_id"]
            isOneToOne: false
            referencedRelation: "pods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pod_discussions_reply_to_id_fkey"
            columns: ["reply_to_id"]
            isOneToOne: false
            referencedRelation: "pod_discussions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pod_discussions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pod_join_requests: {
        Row: {
          created_at: string
          id: string
          message: string | null
          pod_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string | null
          pod_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string | null
          pod_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pod_join_requests_pod_id_fkey"
            columns: ["pod_id"]
            isOneToOne: false
            referencedRelation: "pods"
            referencedColumns: ["id"]
          },
        ]
      }
      pod_members: {
        Row: {
          id: string
          joined_at: string
          pod_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          joined_at?: string
          pod_id: string
          role?: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          pod_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pod_members_pod_id_fkey"
            columns: ["pod_id"]
            isOneToOne: false
            referencedRelation: "pods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pod_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pods: {
        Row: {
          course_code: string
          created_at: string
          created_by: string
          description: string | null
          id: string
          invite_code: string | null
          is_public: boolean
          name: string
          rules: string | null
        }
        ComputedFields: never
        Insert: {
          course_code?: string
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          invite_code?: string | null
          is_public?: boolean
          name: string
          rules?: string | null
        }
        Update: {
          course_code?: string
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          invite_code?: string | null
          is_public?: boolean
          name?: string
          rules?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pods_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      practice_quizzes: {
        Row: {
          course: string | null
          created_at: string
          id: string
          note_id: string | null
          picks: NonNullable<Json>
          questions: NonNullable<Json>
          ratings: NonNullable<Json>
          semester: string | null
          source_note_ids: string[]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course?: string | null
          created_at?: string
          id?: string
          note_id?: string | null
          picks?: NonNullable<Json>
          questions?: NonNullable<Json>
          ratings?: NonNullable<Json>
          semester?: string | null
          source_note_ids?: string[]
          user_id: string
        }
        Update: {
          course?: string | null
          created_at?: string
          id?: string
          note_id?: string | null
          picks?: NonNullable<Json>
          questions?: NonNullable<Json>
          ratings?: NonNullable<Json>
          semester?: string | null
          source_note_ids?: string[]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "practice_quizzes_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "practice_quizzes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          department: string | null
          full_name: string
          id: string
          interests: string[]
          notification_preferences: NonNullable<Json>
          program: string | null
          study_level: string | null
          study_profile_completed: boolean
          study_profile_skipped: boolean
          tier: string
          tier_expires_at: string | null
          trial_ends_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          department?: string | null
          full_name?: string
          id: string
          interests?: string[]
          notification_preferences?: NonNullable<Json>
          program?: string | null
          study_level?: string | null
          study_profile_completed?: boolean
          study_profile_skipped?: boolean
          tier?: string
          tier_expires_at?: string | null
          trial_ends_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          department?: string | null
          full_name?: string
          id?: string
          interests?: string[]
          notification_preferences?: NonNullable<Json>
          program?: string | null
          study_level?: string | null
          study_profile_completed?: boolean
          study_profile_skipped?: boolean
          tier?: string
          tier_expires_at?: string | null
          trial_ends_at?: string | null
        }
        Relationships: []
      }
      recording_chat_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          note_id: string
          request_id: string
          role: string
          sources: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          note_id: string
          request_id: string
          role: string
          sources?: NonNullable<Json>
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          note_id?: string
          request_id?: string
          role?: string
          sources?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recording_chat_messages_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recording_chat_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_verified_payment: {
        Args: { _item: string; _reference: string; _user_id: string }
        Returns: Json
      }
      apply_verified_payment_with_proof: {
        Args: {
          _item: string
          _proof: string
          _reference: string
          _user_id: string
        }
        Returns: Json
      }
      can_read_note_file: { Args: { _path: string }; Returns: boolean }
      can_request_pod: { Args: { _pod_id: string }; Returns: boolean }
      create_note_share: {
        Args: { _can_edit: boolean; _note_id: string; _token: string }
        Returns: undefined
      }
      discover_pods: {
        Args: { _search?: string }
        Returns: {
          course_code: string
          created_at: string
          description: string
          id: string
          is_public: boolean
          member_count: number
          name: string
          request_status: string
        }[]
      }
      edit_shared_note: {
        Args: {
          _summary: string
          _title: string
          _token: string
          _transcript: string
          _version: string
        }
        Returns: undefined
      }
      is_pod_admin: {
        Args: { _pod_id: string; _user_id: string }
        Returns: boolean
      }
      is_pod_member: {
        Args: { _pod_id: string; _user_id: string }
        Returns: boolean
      }
      join_pod_by_code: { Args: { _invite_code: string }; Returns: string }
      pod_join_request_profiles: {
        Args: { _pod_id: string }
        Returns: {
          avatar_url: string
          created_at: string
          full_name: string
          id: string
          message: string
          user_id: string
        }[]
      }
      pod_member_profiles: {
        Args: { _pod_id: string }
        Returns: {
          avatar_url: string
          full_name: string
          joined_at: string
          role: string
          user_id: string
        }[]
      }
      read_shared_note: {
        Args: { _token: string }
        Returns: {
          can_edit: boolean
          course: string
          created_at: string
          semester: string
          summary: string
          title: string
          transcript: string
          version: string
        }[]
      }
      request_pod_access: {
        Args: { _message?: string; _pod_id: string }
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
