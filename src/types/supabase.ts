export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            habits: {
                Row: {
                    id: string
                    user_id: string
                    name: string
                    category: string
                    type: string
                    active: boolean
                    weight: number
                    minimum_version: string | null
                    unit: string | null
                    target: number | null
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    user_id: string // usually auto-filled by RLS if using specific functions, but mostly explicit in client
                    name: string
                    category: string
                    type: string
                    active?: boolean
                    weight?: number
                    minimum_version?: string | null
                    unit?: string | null
                    target?: number | null
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    name?: string
                    category?: string
                    type?: string
                    active?: boolean
                    weight?: number
                    minimum_version?: string | null
                    unit?: string | null
                    target?: number | null
                    created_at?: string
                    updated_at?: string
                }
            }
            daily_logs: {
                Row: {
                    id: string
                    user_id: string
                    date: string
                    is_rest_day: boolean
                    journal: string | null
                    score: number
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    user_id: string
                    date: string
                    is_rest_day?: boolean
                    journal?: string | null
                    score?: number
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    date?: string
                    is_rest_day?: boolean
                    journal?: string | null
                    score?: number
                    created_at?: string
                    updated_at?: string
                }
            }
            habit_entries: {
                Row: {
                    id: string
                    user_id: string
                    daily_log_id: string
                    habit_id: string
                    value_json: Json
                    created_at: string
                }
                Insert: {
                    id?: string
                    user_id: string
                    daily_log_id: string
                    habit_id: string
                    value_json: Json
                    created_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    daily_log_id?: string
                    habit_id?: string
                    value_json?: Json
                    created_at?: string
                }
            }
        }
    }
}
