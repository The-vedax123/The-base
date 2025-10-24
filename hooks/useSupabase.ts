import { useState, useEffect } from 'react'
import { supabase, Profile, Match, Message, Like } from '@/lib/supabase'
import { User } from '@supabase/supabase-js'

// Auth hooks
export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signUp = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })
    return { data, error }
  }

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    return { error }
  }

  return {
    user,
    loading,
    signUp,
    signIn,
    signOut,
  }
}

// Profile hooks
export function useProfiles() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProfiles()
  }, [])

  const fetchProfiles = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setProfiles(data || [])
    } catch (error) {
      console.error('Error fetching profiles:', error)
    } finally {
      setLoading(false)
    }
  }

  const createProfile = async (profileData: Omit<Profile, 'id' | 'created_at' | 'updated_at'>) => {
    const { data, error } = await supabase
      .from('profiles')
      .insert([profileData])
      .select()
      .single()

    if (error) throw error
    return data
  }

  const updateProfile = async (id: string, updates: Partial<Profile>) => {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  }

  return {
    profiles,
    loading,
    fetchProfiles,
    createProfile,
    updateProfile,
  }
}

// Likes hooks
export function useLikes() {
  const [likes, setLikes] = useState<Like[]>([])
  const [loading, setLoading] = useState(true)

  const fetchLikes = async (userId: string) => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('likes')
        .select('*')
        .eq('liker_id', userId)

      if (error) throw error
      setLikes(data || [])
    } catch (error) {
      console.error('Error fetching likes:', error)
      setLikes([])
    } finally {
      setLoading(false)
    }
  }

  const likeProfile = async (likerId: string, likedId: string) => {
    try {
      const { data, error } = await supabase
        .from('likes')
        .insert([{ liker_id: likerId, liked_id: likedId }])
        .select()
        .single()

      if (error) {
        console.error('Supabase error:', error)
        throw error
      }
      
      // Add the new like to the local state
      setLikes(prev => [...prev, data])
      
      return data
    } catch (error) {
      console.error('Error in likeProfile:', error)
      throw error
    }
  }

  const unlikeProfile = async (likerId: string, likedId: string) => {
    try {
      const { error } = await supabase
        .from('likes')
        .delete()
        .eq('liker_id', likerId)
        .eq('liked_id', likedId)

      if (error) {
        console.error('Supabase error:', error)
        throw error
      }
      
      // Remove the like from local state
      setLikes(prev => prev.filter(like => 
        !(like.liker_id === likerId && like.liked_id === likedId)
      ))
    } catch (error) {
      console.error('Error in unlikeProfile:', error)
      throw error
    }
  }

  return {
    likes,
    loading,
    fetchLikes,
    likeProfile,
    unlikeProfile,
  }
}

// Matches hooks
export function useMatches() {
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)

  const fetchMatches = async (userId: string) => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('matches')
        .select('*')
        .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
        .order('matched_at', { ascending: false })

      if (error) throw error
      
      // Fetch profile data for each match
      const matchesWithProfiles = await Promise.all(
        (data || []).map(async (match) => {
          const otherUserId = match.user1_id === userId ? match.user2_id : match.user1_id
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', otherUserId)
            .single()
          
          return {
            ...match,
            otherUser: profileData
          }
        })
      )
      
      setMatches(matchesWithProfiles)
    } catch (error) {
      console.error('Error fetching matches:', error)
      setMatches([])
    } finally {
      setLoading(false)
    }
  }

  return {
    matches,
    loading,
    fetchMatches,
  }
}

// Messages hooks
export function useMessages(matchId: string) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (matchId) {
      fetchMessages()
      subscribeToMessages()
    }
  }, [matchId])

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('match_id', matchId)
        .order('created_at', { ascending: true })

      if (error) throw error
      setMessages(data || [])
    } catch (error) {
      console.error('Error fetching messages:', error)
    } finally {
      setLoading(false)
    }
  }

  const subscribeToMessages = () => {
    const subscription = supabase
      .channel(`messages:${matchId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `match_id=eq.${matchId}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message])
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }

  const sendMessage = async (senderId: string, content: string) => {
    const { data, error } = await supabase
      .from('messages')
      .insert([{
        match_id: matchId,
        sender_id: senderId,
        content,
        is_read: false,
      }])
      .select()
      .single()

    if (error) throw error
    return data
  }

  const markAsRead = async (messageId: string) => {
    const { error } = await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('id', messageId)

    if (error) throw error
  }

  return {
    messages,
    loading,
    sendMessage,
    markAsRead,
  }
}

// Real-time subscription hook
export function useRealtimeProfiles() {
  const [profiles, setProfiles] = useState<Profile[]>([])

  useEffect(() => {
    const subscription = supabase
      .channel('profiles')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setProfiles((prev) => [payload.new as Profile, ...prev])
          } else if (payload.eventType === 'UPDATE') {
            setProfiles((prev) =>
              prev.map((profile) =>
                profile.id === payload.new.id ? payload.new as Profile : profile
              )
            )
          } else if (payload.eventType === 'DELETE') {
            setProfiles((prev) =>
              prev.filter((profile) => profile.id !== payload.old.id)
            )
          }
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  return profiles
}
