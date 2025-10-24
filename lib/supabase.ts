import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// Database types
export interface Profile {
  id: string
  user_id: string
  name: string
  age: number
  gender: 'male' | 'female'
  bio: string
  interests: string[]
  photos: string[]
  verified: boolean
  distance: number
  location: string
  created_at: string
  updated_at: string
}

export interface Match {
  id: string
  user1_id: string
  user2_id: string
  matched_at: string
  created_at: string
  otherUser?: Profile
}

export interface Message {
  id: string
  match_id: string
  sender_id: string
  content: string
  created_at: string
  is_read: boolean
}

export interface Like {
  id: string
  liker_id: string
  liked_id: string
  created_at: string
}
