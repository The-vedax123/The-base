"use client";

import { type ReactNode, useCallback, useMemo, useState, useEffect } from "react";
import { useAccount } from "wagmi";
import {
  Transaction,
  TransactionButton,
  TransactionToast,
  TransactionToastAction,
  TransactionToastIcon,
  TransactionToastLabel,
  TransactionError,
  TransactionResponse,
  TransactionStatusAction,
  TransactionStatusLabel,
  TransactionStatus,
} from "@coinbase/onchainkit/transaction";
import { useNotification } from "@coinbase/onchainkit/minikit";
import { useAuth, useProfiles, useLikes, useMatches, useMessages } from "@/hooks/useSupabase";
import { Profile as SupabaseProfile, Match as SupabaseMatch, Message as SupabaseMessage } from "@/lib/supabase";

// Use Supabase types
type Profile = SupabaseProfile;
type Match = SupabaseMatch;
type Message = SupabaseMessage;

type ButtonProps = {
  children: ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  icon?: ReactNode;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  onClick,
  disabled = false,
  type = "button",
  icon,
}: ButtonProps) {
  const baseClasses =
    "inline-flex items-center justify-center font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#e91e63] disabled:opacity-50 disabled:pointer-events-none";

  const variantClasses = {
    primary:
      "bg-[var(--heartbase-primary)] hover:bg-[var(--heartbase-primary-hover)] text-white",
    secondary:
      "bg-[var(--heartbase-secondary)] hover:bg-[var(--heartbase-secondary-hover)] text-[var(--heartbase-foreground)]",
    outline:
      "border border-[var(--heartbase-primary)] hover:bg-[var(--heartbase-primary-light)] text-[var(--heartbase-primary)]",
    ghost:
      "hover:bg-[var(--heartbase-primary-light)] text-[var(--heartbase-foreground-muted)]",
    danger:
      "bg-[var(--heartbase-danger)] hover:bg-[var(--heartbase-danger-hover)] text-white",
  };

  const sizeClasses = {
    sm: "text-xs px-2.5 py-1.5 rounded-md",
    md: "text-sm px-4 py-2 rounded-lg",
    lg: "text-base px-6 py-3 rounded-lg",
  };

  return (
    <button
      type={type}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {icon && <span className="flex items-center mr-2">{icon}</span>}
      {children}
    </button>
  );
}

type CardProps = {
  title?: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

function Card({
  title,
  children,
  className = "",
  onClick,
}: CardProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (onClick && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      className={`bg-[var(--heartbase-card-bg)] backdrop-blur-md rounded-xl shadow-lg border border-[var(--heartbase-card-border)] overflow-hidden transition-all hover:shadow-xl ${className} ${onClick ? "cursor-pointer" : ""}`}
      onClick={onClick}
      onKeyDown={onClick ? handleKeyDown : undefined}
      tabIndex={onClick ? 0 : undefined}
      role={onClick ? "button" : undefined}
    >
      {title && (
        <div className="px-5 py-3 border-b border-[var(--heartbase-card-border)]">
          <h3 className="text-lg font-medium text-[var(--heartbase-foreground)]">
            {title}
          </h3>
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}

type IconProps = {
  name: "heart" | "star" | "check" | "plus" | "arrow-right" | "message" | "user" | "settings" | "x" | "like" | "dislike" | "sparkles" | "edit";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Icon({ name, size = "md", className = "" }: IconProps) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  const icons: Record<IconProps['name'], React.ReactElement> = {
    heart: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <title>Heart</title>
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
    star: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <title>Star</title>
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
    check: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <title>Check</title>
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
    plus: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <title>Plus</title>
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    ),
    "arrow-right": (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <title>Arrow Right</title>
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="12 5 19 12 12 19" />
      </svg>
    ),
    message: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <title>Message</title>
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
    user: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <title>User</title>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
    settings: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <title>Settings</title>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1 1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
    x: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <title>X</title>
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    ),
    like: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <title>Like</title>
        <path d="M7 10v12" />
        <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z" />
      </svg>
    ),
    dislike: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <title>Dislike</title>
        <path d="M17 14V2" />
        <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22h0a3.13 3.13 0 0 1-3-3.88Z" />
      </svg>
    ),
    sparkles: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <title>Sparkles</title>
        <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
        <path d="M20 3v4" />
        <path d="M22 5h-4" />
        <path d="M4 17v2" />
        <path d="M5 18H3" />
      </svg>
    ),
    edit: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <title>Edit</title>
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
    ),
  };

  return (
    <span className={`inline-block ${sizeClasses[size]} ${className}`}>
      {icons[name] as React.ReactElement}
    </span>
  );
}

// Mock data removed - using Supabase instead

type DiscoverProps = {
  setActiveTab: (tab: string) => void;
};

export function Discover({ setActiveTab }: DiscoverProps) {
  const { user } = useAuth();
  const { profiles, loading: profilesLoading } = useProfiles();
  const { likes, likeProfile, unlikeProfile, fetchLikes } = useLikes();
  const { matches, fetchMatches } = useMatches();
  
  // Fetch likes when user is available
  useEffect(() => {
    if (user) {
      fetchLikes(user.id);
    }
  }, [user, fetchLikes]);
  
  // Get unmatched profiles (people you haven't matched with yet)
  const unmatchedProfiles = profiles.filter(profile => {
    if (!user) return false;
    // Don't show own profile
    if (profile.user_id === user.id) return false;
    // Don't show already matched profiles
    const isMatched = matches.some(match => 
      (match.user1_id === user.id && match.user2_id === profile.user_id) ||
      (match.user2_id === user.id && match.user1_id === profile.user_id)
    );
    if (isMatched) return false;
    // Don't show already liked profiles
    const isLiked = likes.some(like => like.liked_id === profile.user_id);
    if (isLiked) return false;
    return true;
  });

  const handleLike = async (profile: Profile) => {
    if (!user) return;
    
    try {
      await likeProfile(user.id, profile.user_id);
      // Refresh matches to check for new matches
      await fetchMatches(user.id);
    } catch (error) {
      console.error('Error liking profile:', error);
    }
  };

  const handleViewMatches = () => {
    setActiveTab("matches");
  };

  if (profilesLoading) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profiles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-[var(--heartbase-card-border)] bg-[var(--heartbase-background)]">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[var(--heartbase-foreground)]">Discover</h1>
            <p className="text-sm text-[var(--heartbase-foreground-muted)] mt-1">
              Potential matches • {unmatchedProfiles.length} available
            </p>
          </div>
          {matches.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleViewMatches}
              icon={<Icon name="heart" size="sm" />}
            >
              {matches.length} Match{matches.length !== 1 ? 'es' : ''}
            </Button>
          )}
        </div>
      </div>

      {/* Potential Matches Grid - Fixed desktop layout */}
      <div className="flex-1 overflow-y-auto p-4">
        {unmatchedProfiles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
            {unmatchedProfiles.slice(0, 8).map((profile) => (
              <Card key={profile.id} className="overflow-hidden">
                <div className="relative">
                  <div className="aspect-[3/4] bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center">
                    <Icon name="user" size="lg" className="text-white" />
                  </div>
                  {profile.verified && (
                    <div className="absolute top-2 right-2 bg-blue-500 text-white px-2 py-1 rounded-full text-xs flex items-center">
                      <Icon name="check" size="sm" className="mr-1" />
                      Verified
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                    {profile.gender === "male" ? "♂" : "♀"} {profile.gender}
                  </div>
                </div>
                
                <div className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-[var(--heartbase-foreground)]">
                      {profile.name}, {profile.age}
                    </h3>
                    <span className="text-xs text-[var(--heartbase-foreground-muted)]">
                      {profile.distance} km
                    </span>
                  </div>
                  
                  <p className="text-xs text-[var(--heartbase-foreground-muted)] mb-3 line-clamp-2">
                    {profile.bio}
                  </p>
                  
                  <div className="flex flex-wrap gap-1 mb-3">
                    {profile.interests.slice(0, 2).map((interest, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-[var(--heartbase-primary-light)] text-[var(--heartbase-primary)] rounded-full text-xs"
                      >
                        {interest}
                      </span>
                    ))}
                    {profile.interests.length > 2 && (
                      <span className="px-2 py-1 bg-[var(--heartbase-secondary)] text-[var(--heartbase-foreground-muted)] rounded-full text-xs">
                        +{profile.interests.length - 2}
                      </span>
                    )}
                  </div>
                  
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleLike(profile)}
                    icon={<Icon name="like" size="sm" />}
                    className="w-full"
                  >
                    Like
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center text-[var(--heartbase-foreground-muted)] py-12">
            <Icon name="heart" size="lg" className="mx-auto mb-4 text-[var(--heartbase-primary)]" />
            <h3 className="text-lg font-medium mb-2">No more potential matches</h3>
            <p className="text-sm mb-4">You&apos;ve seen everyone! Check back later for new people.</p>
          </div>
        )}
      </div>
    </div>
  );
}

type HeartBaseProps = {
  setActiveTab: (tab: string) => void;
};

export function HeartBase({ setActiveTab }: HeartBaseProps) {
  const { user } = useAuth();
  const { profiles, loading: profilesLoading } = useProfiles();
  const { likes, likeProfile, fetchLikes } = useLikes();
  const { matches, fetchMatches } = useMatches();
  
  const [currentProfileIndex, setCurrentProfileIndex] = useState(0);
  const [showMatchNotification, setShowMatchNotification] = useState(false);
  const [newMatch, setNewMatch] = useState<Profile | null>(null);

  // Fetch likes when user is available
  useEffect(() => {
    if (user) {
      fetchLikes(user.id);
    }
  }, [user, fetchLikes]);

  // Get profiles for swiping (excluding own profile and already matched/liked)
  const swipeProfiles = profiles.filter(profile => {
    if (!user) return false;
    if (profile.user_id === user.id) return false;
    
    const isMatched = matches.some(match => 
      (match.user1_id === user.id && match.user2_id === profile.user_id) ||
      (match.user2_id === user.id && match.user1_id === profile.user_id)
    );
    if (isMatched) return false;
    
    const isLiked = likes.some(like => like.liked_id === profile.user_id);
    if (isLiked) return false;
    
    return true;
  });

  const currentProfile = swipeProfiles[currentProfileIndex];

  const handleLike = async () => {
    if (!currentProfile || !user) return;
    
    try {
      await likeProfile(user.id, currentProfile.user_id);
      
      // Check if it's a mutual like (match)
      const isMutualLike = likes.some(like => 
        like.liker_id === currentProfile.user_id && like.liked_id === user.id
      );
      
      if (isMutualLike) {
        setNewMatch(currentProfile);
        setShowMatchNotification(true);
        
        // Hide notification after 3 seconds
        setTimeout(() => {
          setShowMatchNotification(false);
          setNewMatch(null);
        }, 3000);
      }
      
      // Refresh matches
      await fetchMatches(user.id);
      nextProfile();
    } catch (error) {
      console.error('Error liking profile:', error);
    }
  };

  const handleDislike = () => {
    nextProfile();
  };

  const nextProfile = () => {
    if (currentProfileIndex < swipeProfiles.length - 1) {
      setCurrentProfileIndex(currentProfileIndex + 1);
    } else {
      setCurrentProfileIndex(0);
    }
  };

  const handleViewMatches = () => {
    setActiveTab("matches");
  };

  const handleDiscover = () => {
    setActiveTab("discover");
  };

  if (profilesLoading) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profiles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-[var(--heartbase-card-border)] bg-[var(--heartbase-background)]">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[var(--heartbase-foreground)]">Home</h1>
            <p className="text-sm text-[var(--heartbase-foreground-muted)] mt-1">
              Swipe to find your perfect match • {currentProfileIndex + 1} of {swipeProfiles.length}
            </p>
          </div>
          <div className="flex space-x-2">
            {matches.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleViewMatches}
                icon={<Icon name="heart" size="sm" />}
              >
                {matches.length} Match{matches.length !== 1 ? 'es' : ''}
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={handleDiscover}
              icon={<Icon name="sparkles" size="sm" />}
            >
              Discover More
            </Button>
          </div>
        </div>
      </div>

      {/* Match Notification */}
      {showMatchNotification && newMatch && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-[var(--heartbase-primary)] text-white px-6 py-4 rounded-lg shadow-lg animate-pulse">
          <div className="flex items-center space-x-3">
            <Icon name="heart" size="md" className="text-white" />
            <div>
              <h3 className="font-bold">It&apos;s a Match! 💕</h3>
              <p className="text-sm">You and {newMatch.name} liked each other!</p>
            </div>
          </div>
        </div>
      )}

      {/* Profile Card */}
      <div className="flex-1 flex items-center justify-center p-4">
        {currentProfile ? (
          <ProfileCard profile={currentProfile} />
        ) : (
          <div className="text-center text-[var(--heartbase-foreground-muted)] py-12">
            <Icon name="heart" size="lg" className="mx-auto mb-4 text-[var(--heartbase-primary)]" />
            <h3 className="text-lg font-medium mb-2">No more profiles</h3>
            <p className="text-sm mb-4">You&apos;ve seen everyone! Check back later for new people.</p>
            <Button 
              onClick={() => setCurrentProfileIndex(0)} 
              icon={<Icon name="sparkles" size="sm" />}
            >
              Start Over
            </Button>
          </div>
        )}
      </div>
      
      {/* Action Buttons */}
      {currentProfile && (
        <div className="flex justify-center space-x-4 px-4 pb-4">
          <Button
            variant="danger"
            size="lg"
            onClick={handleDislike}
            icon={<Icon name="dislike" size="lg" />}
            className="px-8 py-4"
          >
            Pass
          </Button>
          <Button
            variant="primary"
            size="lg"
            onClick={handleLike}
            icon={<Icon name="like" size="lg" />}
            className="px-8 py-4"
          >
            Like
          </Button>
        </div>
      )}
    </div>
  );
}

type ProfileCardProps = {
  profile: Profile;
};

function ProfileCard({ profile }: ProfileCardProps) {
  return (
    <Card className="overflow-hidden">
      <div className="relative">
        <div className="w-full h-48 sm:h-64 bg-gradient-to-br from-pink-400 to-purple-500 rounded-lg mb-4 flex items-center justify-center">
          <Icon name="user" size="lg" className="text-white" />
        </div>
        {profile.verified && (
          <div className="absolute top-2 sm:top-4 right-2 sm:right-4 bg-blue-500 text-white px-2 py-1 rounded-full text-xs flex items-center">
            <Icon name="check" size="sm" className="mr-1" />
            Verified
          </div>
        )}
      </div>
      
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-0">
          <h3 className="text-lg sm:text-xl font-bold text-[var(--heartbase-foreground)]">
            {profile.name}, {profile.age}
          </h3>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-[var(--heartbase-foreground-muted)]">
              {profile.gender === "male" ? "♂" : "♀"} {profile.gender}
            </span>
            <span className="text-sm text-[var(--heartbase-foreground-muted)]">
              {profile.distance} km away
            </span>
          </div>
        </div>
        
        <p className="text-sm sm:text-base text-[var(--heartbase-foreground-muted)]">
          {profile.bio}
        </p>
        
        <div className="flex flex-wrap gap-2">
          {profile.interests.map((interest, index) => (
            <span
              key={index}
              className="px-2 sm:px-3 py-1 bg-[var(--heartbase-primary-light)] text-[var(--heartbase-primary)] rounded-full text-xs sm:text-sm"
            >
              {interest}
            </span>
          ))}
        </div>
      </div>
    </Card>
  );
}

type MatchesListProps = {
  matches: Match[];
  onSelectMatch: (match: Match) => void;
};

function MatchesList({ matches, onSelectMatch }: MatchesListProps) {
  if (matches.length === 0) {
    return (
      <Card title="Your Matches">
        <p className="text-[var(--heartbase-foreground-muted)] text-center py-4 text-sm sm:text-base">
          No matches yet. Keep swiping to find your perfect match! 💕
        </p>
      </Card>
    );
  }

  return (
    <Card title="Your Matches">
      <div className="space-y-2 sm:space-y-3">
        {matches.map((match) => {
          // Get the other user's profile
          const otherUser = match.otherUser;
          if (!otherUser) return null;
          
          return (
            <div
              key={match.id}
              onClick={() => onSelectMatch(match)}
              className="flex items-center space-x-3 p-2 sm:p-3 rounded-lg hover:bg-[var(--heartbase-primary-light)] cursor-pointer transition-colors"
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                <Icon name="user" size="md" className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-[var(--heartbase-foreground)] truncate text-sm sm:text-base">
                    {otherUser.name}
                  </h4>
                </div>
                <p className="text-xs sm:text-sm text-[var(--heartbase-foreground-muted)] truncate">
                  Matched {new Date(match.matched_at).toLocaleDateString()}
                </p>
              </div>
              <Icon name="arrow-right" size="sm" className="text-[var(--heartbase-foreground-muted)] flex-shrink-0" />
            </div>
          );
        })}
      </div>
    </Card>
  );
}

type ChatInterfaceProps = {
  match: Match;
  messages: Message[];
  newMessage: string;
  setNewMessage: (message: string) => void;
  sendMessage: () => void;
  onBack: () => void;
};

function ChatInterface({ match, messages, newMessage, setNewMessage, sendMessage, onBack }: ChatInterfaceProps) {
  // Get the other user's profile
  const otherUser = match.otherUser;
  if (!otherUser) return null;

  return (
    <Card className="h-80 sm:h-96 flex flex-col">
      {/* Chat Header - Responsive */}
      <div className="flex items-center space-x-3 pb-3 border-b border-[var(--heartbase-card-border)]">
        <Button variant="ghost" size="sm" onClick={onBack} icon={<Icon name="arrow-right" size="sm" className="rotate-180" />}>
          Back
        </Button>
        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
          <Icon name="user" size="sm" className="text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-medium text-[var(--heartbase-foreground)] text-sm sm:text-base truncate">{otherUser.name}</h3>
          <p className="text-xs text-[var(--heartbase-foreground-muted)]">Online</p>
        </div>
      </div>
      
      {/* Messages Area - Responsive with better mobile scrolling */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 sm:space-y-3 scroll-smooth" style={{ WebkitOverflowScrolling: 'touch' }}>
        {messages.length === 0 ? (
          <div className="text-center text-[var(--heartbase-foreground-muted)] py-6 sm:py-8">
            <Icon name="message" size="lg" className="mx-auto mb-2" />
            <p className="text-sm sm:text-base">Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender_id === otherUser.user_id ? 'justify-start' : 'justify-end'}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-sm px-3 py-2 rounded-lg ${
                  message.sender_id === otherUser.user_id
                    ? 'bg-[var(--heartbase-secondary)] text-[var(--heartbase-foreground)] rounded-bl-sm'
                    : 'bg-[var(--heartbase-primary)] text-white rounded-br-sm'
                }`}
              >
                <p className="text-xs sm:text-sm break-words">{message.content}</p>
                <p className="text-xs opacity-70 mt-1">
                  {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
      
      {/* Message Input - Mobile optimized */}
      <div className="flex space-x-2 p-3 sm:p-4 border-t border-[var(--heartbase-card-border)] bg-[var(--heartbase-background)]">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Type a message..."
          className="flex-1 px-3 py-2 sm:py-3 bg-[var(--heartbase-card-bg)] border border-[var(--heartbase-card-border)] rounded-lg text-[var(--heartbase-foreground)] placeholder-[var(--heartbase-foreground-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--heartbase-primary)] text-sm sm:text-base min-h-[44px]"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck="false"
        />
        <Button 
          onClick={sendMessage} 
          icon={<Icon name="arrow-right" size="sm" />} 
          className="px-3 sm:px-4 min-h-[44px] flex-shrink-0"
          disabled={!newMessage.trim()}
        >
          Send
        </Button>
      </div>
    </Card>
  );
}

function TransactionCard() {
  const { address } = useAccount();

  // Example transaction call - sending 0 ETH to self
  const calls = useMemo(() => address
    ? [
        {
          to: address,
          data: "0x" as `0x${string}`,
          value: BigInt(0),
        },
      ]
    : [], [address]);

  const sendNotification = useNotification();

  const handleSuccess = useCallback(async (response: TransactionResponse) => {
    const transactionHash = response.transactionReceipts[0].transactionHash;

    console.log(`Transaction successful: ${transactionHash}`);

    await sendNotification({
      title: "HeartBase Match! 💕",
      body: `You've made a connection on HeartBase! Transaction: ${transactionHash}`,
    });
  }, [sendNotification]);

  return (
    <Card title="💎 Premium Features">
      <div className="space-y-4">
        <p className="text-[var(--heartbase-foreground-muted)] mb-4 text-sm sm:text-base">
          Unlock premium features with HeartBase tokens. Get unlimited likes, see who liked you, and boost your profile!
        </p>

        <div className="flex flex-col items-center">
          {address ? (
            <Transaction
              calls={calls}
              onSuccess={handleSuccess}
              onError={(error: TransactionError) =>
                console.error("Transaction failed:", error)
              }
            >
              <TransactionButton className="text-white text-sm sm:text-md w-full sm:w-auto">
                Buy Premium
              </TransactionButton>
              <TransactionStatus>
                <TransactionStatusAction />
                <TransactionStatusLabel />
              </TransactionStatus>
              <TransactionToast className="mb-4">
                <TransactionToastIcon />
                <TransactionToastLabel />
                <TransactionToastAction />
              </TransactionToast>
            </Transaction>
          ) : (
            <p className="text-yellow-400 text-xs sm:text-sm text-center mt-2 px-4">
              Connect your wallet to unlock premium features
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

type MatchesPageProps = {
  setActiveTab: (tab: string) => void;
};

export function MatchesPage({ setActiveTab }: MatchesPageProps) {
  const { user } = useAuth();
  const { matches, loading: matchesLoading, fetchMatches } = useMatches();
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [newMessage, setNewMessage] = useState("");

  // Get messages for selected match
  const { messages, sendMessage: sendSupabaseMessage, loading: messagesLoading } = useMessages(selectedMatch?.id || '');

  useEffect(() => {
    if (user) {
      fetchMatches(user.id);
    }
  }, [user, fetchMatches]);

  const sendMessage = async () => {
    if (newMessage.trim() && selectedMatch && user) {
      try {
        await sendSupabaseMessage(user.id, newMessage);
        setNewMessage("");
      } catch (error) {
        console.error('Error sending message:', error);
      }
    }
  };

  if (matchesLoading) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading matches...</p>
        </div>
      </div>
    );
  }

  if (selectedMatch) {
    // Get the other user's profile
    const otherUser = selectedMatch.otherUser;
    if (!otherUser) return null;

    return (
      <div className="min-h-full flex flex-col">
        {/* Chat Header */}
        <div className="flex items-center space-x-3 p-4 border-b border-[var(--heartbase-card-border)] bg-[var(--heartbase-background)]">
          <Button variant="ghost" size="sm" onClick={() => setSelectedMatch(null)} icon={<Icon name="arrow-right" size="sm" className="rotate-180" />}>
            Back
          </Button>
          <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
            <Icon name="user" size="sm" className="text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-medium text-[var(--heartbase-foreground)] text-base truncate">{otherUser.name}</h3>
            <p className="text-sm text-[var(--heartbase-foreground-muted)]">Online</p>
          </div>
        </div>
        
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 scroll-smooth" style={{ WebkitOverflowScrolling: 'touch' }}>
          {messagesLoading ? (
            <div className="text-center text-[var(--heartbase-foreground-muted)] py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500 mx-auto mb-2"></div>
              <p>Loading messages...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center text-[var(--heartbase-foreground-muted)] py-8">
              <Icon name="message" size="lg" className="mx-auto mb-2" />
              <p>Start the conversation!</p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender_id === otherUser.user_id ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-lg ${
                    message.sender_id === otherUser.user_id
                      ? 'bg-[var(--heartbase-secondary)] text-[var(--heartbase-foreground)] rounded-bl-sm'
                      : 'bg-[var(--heartbase-primary)] text-white rounded-br-sm'
                  }`}
                >
                  <p className="text-sm break-words">{message.content}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
        
        {/* Message Input */}
        <div className="flex space-x-2 p-4 border-t border-[var(--heartbase-card-border)] bg-[var(--heartbase-background)]">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Type a message..."
            className="flex-1 px-3 py-3 bg-[var(--heartbase-card-bg)] border border-[var(--heartbase-card-border)] rounded-lg text-[var(--heartbase-foreground)] placeholder-[var(--heartbase-foreground-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--heartbase-primary)] text-base min-h-[44px]"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
          />
          <Button 
            onClick={sendMessage} 
            icon={<Icon name="arrow-right" size="sm" />} 
            className="px-4 min-h-[44px] flex-shrink-0"
            disabled={!newMessage.trim()}
          >
            Send
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-[var(--heartbase-card-border)] bg-[var(--heartbase-background)]">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[var(--heartbase-foreground)]">Matches</h1>
            <p className="text-sm text-[var(--heartbase-foreground-muted)] mt-1">
              {matches.length} match{matches.length !== 1 ? 'es' : ''} • Start chatting!
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveTab("discover")}
            icon={<Icon name="sparkles" size="sm" />}
          >
            Find More
          </Button>
        </div>
      </div>

      {/* Matches List */}
      <div className="flex-1 overflow-y-auto p-4">
        <MatchesList matches={matches} onSelectMatch={setSelectedMatch} />
      </div>
    </div>
  );
}

type BottomNavProps = {
  activeTab: string;
  setActiveTab: (tab: string) => void;
};

export function BottomNav({ activeTab, setActiveTab }: BottomNavProps) {
  const tabs = [
    { id: "home", label: "Home", icon: "heart" },
    { id: "discover", label: "Discover", icon: "sparkles" },
    { id: "matches", label: "Matches", icon: "message" },
    { id: "profile", label: "Profile", icon: "user" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bottom-nav z-50 sm:hidden">
      <div className="flex items-center justify-around px-2 py-2 safe-area-pb">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center justify-center space-y-1 px-3 py-2 rounded-lg transition-colors min-h-[60px] min-w-[60px] ${
              activeTab === tab.id
                ? "text-[var(--heartbase-primary)] bg-[var(--heartbase-primary-light)]"
                : "text-[var(--heartbase-foreground-muted)] hover:text-[var(--heartbase-foreground)] hover:bg-[var(--heartbase-primary-light)]"
            }`}
          >
            <Icon name={tab.icon as any} size="md" />
            <span className="text-xs font-medium leading-tight">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}

type ProfileProps = {
  setActiveTab: (tab: string) => void;
};

export function Profile({ setActiveTab }: ProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: "Alex Heart",
    age: 28,
    bio: "Blockchain enthusiast and dating app developer. Love building meaningful connections on Base! 💕",
    location: "San Francisco, CA",
    interests: ["Blockchain", "Dating", "Base", "Web3", "Crypto"],
    photos: [
      { id: 1, url: "/api/placeholder/300/400", isMain: true },
      { id: 2, url: "/api/placeholder/300/400", isMain: false },
      { id: 3, url: "/api/placeholder/300/400", isMain: false },
    ]
  });

  const handleSave = () => {
    setIsEditing(false);
    // Here you would save to blockchain/database
    console.log("Profile saved:", profile);
  };

  return (
    <div className="min-h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-[var(--heartbase-card-border)] bg-[var(--heartbase-background)]">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[var(--heartbase-foreground)]">My Profile</h1>
            <p className="text-sm text-[var(--heartbase-foreground-muted)] mt-1">
              Manage your dating profile
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditing(!isEditing)}
            icon={<Icon name={isEditing ? "check" : "edit"} size="sm" />}
          >
            {isEditing ? "Save" : "Edit"}
          </Button>
        </div>
      </div>

      {/* Profile Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-6">
          {/* Profile Photo */}
          <Card title="📸 Profile Photos">
            <div className="grid grid-cols-3 gap-3">
              {profile.photos.map((photo) => (
                <div
                  key={photo.id}
                  className={`relative aspect-[3/4] rounded-lg overflow-hidden ${
                    photo.isMain ? "ring-2 ring-[var(--heartbase-primary)]" : ""
                  }`}
                >
                  <div className="w-full h-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center">
                    <Icon name="user" size="lg" className="text-white" />
                  </div>
                  {photo.isMain && (
                    <div className="absolute top-2 left-2 bg-[var(--heartbase-primary)] text-white text-xs px-2 py-1 rounded">
                      Main
                    </div>
                  )}
                  {isEditing && (
                    <button className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
                      ×
                    </button>
                  )}
                </div>
              ))}
              {isEditing && profile.photos.length < 6 && (
                <div className="aspect-[3/4] rounded-lg border-2 border-dashed border-[var(--heartbase-card-border)] flex items-center justify-center">
                  <Icon name="plus" size="lg" className="text-[var(--heartbase-foreground-muted)]" />
                </div>
              )}
            </div>
          </Card>

          {/* Basic Info */}
          <Card title="👤 Basic Information">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[var(--heartbase-foreground)] mb-1">
                  Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile({...profile, name: e.target.value})}
                    className="w-full px-3 py-2 bg-[var(--heartbase-card-bg)] border border-[var(--heartbase-card-border)] rounded-lg text-[var(--heartbase-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--heartbase-primary)]"
                  />
                ) : (
                  <p className="text-[var(--heartbase-foreground)]">{profile.name}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[var(--heartbase-foreground)] mb-1">
                  Age
                </label>
                {isEditing ? (
                  <input
                    type="number"
                    value={profile.age}
                    onChange={(e) => setProfile({...profile, age: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 bg-[var(--heartbase-card-bg)] border border-[var(--heartbase-card-border)] rounded-lg text-[var(--heartbase-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--heartbase-primary)]"
                  />
                ) : (
                  <p className="text-[var(--heartbase-foreground)]">{profile.age}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--heartbase-foreground)] mb-1">
                  Location
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={profile.location}
                    onChange={(e) => setProfile({...profile, location: e.target.value})}
                    className="w-full px-3 py-2 bg-[var(--heartbase-card-bg)] border border-[var(--heartbase-card-border)] rounded-lg text-[var(--heartbase-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--heartbase-primary)]"
                  />
                ) : (
                  <p className="text-[var(--heartbase-foreground)]">{profile.location}</p>
                )}
              </div>
            </div>
          </Card>

          {/* Bio */}
          <Card title="💬 About Me">
            {isEditing ? (
              <textarea
                value={profile.bio}
                onChange={(e) => setProfile({...profile, bio: e.target.value})}
                rows={4}
                className="w-full px-3 py-2 bg-[var(--heartbase-card-bg)] border border-[var(--heartbase-card-border)] rounded-lg text-[var(--heartbase-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--heartbase-primary)] resize-none"
                placeholder="Tell people about yourself..."
              />
            ) : (
              <p className="text-[var(--heartbase-foreground)] leading-relaxed">{profile.bio}</p>
            )}
          </Card>

          {/* Interests */}
          <Card title="🎯 Interests">
            <div className="flex flex-wrap gap-2">
              {profile.interests.map((interest, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-[var(--heartbase-primary-light)] text-[var(--heartbase-primary)] rounded-full text-sm"
                >
                  {interest}
                  {isEditing && (
                    <button
                      onClick={() => setProfile({
                        ...profile,
                        interests: profile.interests.filter((_, i) => i !== index)
                      })}
                      className="ml-2 text-[var(--heartbase-primary)] hover:text-red-500"
                    >
                      ×
                    </button>
                  )}
                </span>
              ))}
              {isEditing && (
                <button className="px-3 py-1 border border-[var(--heartbase-card-border)] rounded-full text-sm text-[var(--heartbase-foreground-muted)] hover:text-[var(--heartbase-foreground)]">
                  + Add Interest
                </button>
              )}
            </div>
          </Card>

          {/* Blockchain Info */}
          <Card title="⛓️ Blockchain Profile">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[var(--heartbase-foreground-muted)]">Wallet Address:</span>
                <span className="text-[var(--heartbase-foreground)] font-mono text-sm">
                  0x1234...5678
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--heartbase-foreground-muted)]">Base ETH:</span>
                <span className="text-[var(--heartbase-foreground)] font-medium">
                  0.05 ETH
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--heartbase-foreground-muted)]">HeartBase Tokens:</span>
                <span className="text-[var(--heartbase-primary)] font-medium">
                  1,250 HB
                </span>
              </div>
            </div>
          </Card>

          {/* Settings */}
          <Card title="⚙️ Settings">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[var(--heartbase-foreground)]">Push Notifications</span>
                <button className="w-12 h-6 bg-[var(--heartbase-primary)] rounded-full relative">
                  <div className="w-5 h-5 bg-white rounded-full absolute right-0.5 top-0.5"></div>
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--heartbase-foreground)]">Show Online Status</span>
                <button className="w-12 h-6 bg-[var(--heartbase-primary)] rounded-full relative">
                  <div className="w-5 h-5 bg-white rounded-full absolute right-0.5 top-0.5"></div>
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--heartbase-foreground)]">Profile Visibility</span>
                <select className="px-3 py-1 bg-[var(--heartbase-card-bg)] border border-[var(--heartbase-card-border)] rounded text-sm">
                  <option>Public</option>
                  <option>Friends Only</option>
                  <option>Private</option>
                </select>
              </div>
            </div>
          </Card>

          {/* Action Buttons */}
          {isEditing && (
            <div className="flex space-x-3">
              <Button
                onClick={handleSave}
                className="flex-1"
                icon={<Icon name="check" size="sm" />}
              >
                Save Changes
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsEditing(false)}
                className="flex-1"
                icon={<Icon name="x" size="sm" />}
              >
                Cancel
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
