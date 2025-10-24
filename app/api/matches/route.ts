import { NextResponse } from "next/server";

export async function GET() {
  // Mock matches data
  const matches = [
    {
      id: 1,
      profile: {
        id: 1,
        name: "Alex",
        age: 28,
        bio: "Love hiking, coffee, and meaningful conversations. Looking for someone to explore the city with!",
        interests: ["Hiking", "Coffee", "Photography", "Travel"],
        photos: ["/hero.png"],
        verified: true,
        distance: 2,
        walletAddress: "0x1234567890123456789012345678901234567890"
      },
      matchedAt: new Date(Date.now() - 86400000).toISOString(),
      lastMessage: "Hey! How was your day?",
      unreadCount: 2
    },
    {
      id: 2,
      profile: {
        id: 2,
        name: "Jordan",
        age: 25,
        bio: "Artist and entrepreneur. Passionate about creating beautiful things and building connections.",
        interests: ["Art", "Business", "Music", "Yoga"],
        photos: ["/hero.png"],
        verified: false,
        distance: 5,
        walletAddress: "0x2345678901234567890123456789012345678901"
      },
      matchedAt: new Date(Date.now() - 172800000).toISOString(),
      lastMessage: "Thanks for the great conversation yesterday!",
      unreadCount: 0
    }
  ];

  return NextResponse.json({ matches });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, likedUserId } = body;

    // In a real app, you would check if both users liked each other
    // and create a match if they did
    console.log(`User ${userId} liked user ${likedUserId}`);

    // Simulate match creation
    const isMatch = Math.random() > 0.5;
    
    if (isMatch) {
      return NextResponse.json({ 
        success: true, 
        isMatch: true,
        message: "It's a match! 💕",
        matchId: Date.now()
      });
    } else {
      return NextResponse.json({ 
        success: true, 
        isMatch: false,
        message: "Like recorded!"
      });
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 }
    );
  }
}
