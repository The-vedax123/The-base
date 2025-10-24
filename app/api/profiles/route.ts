import { NextResponse } from "next/server";

export async function GET() {
  // Mock profiles data
  const profiles = [
    {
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
    {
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
    {
      id: 3,
      name: "Sam",
      age: 30,
      bio: "Tech enthusiast who loves cooking and weekend adventures. Always up for trying new restaurants!",
      interests: ["Technology", "Cooking", "Travel", "Fitness"],
      photos: ["/hero.png"],
      verified: true,
      distance: 1,
      walletAddress: "0x3456789012345678901234567890123456789012"
    }
  ];

  return NextResponse.json({ profiles });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, profileData } = body;

    // In a real app, you would save this to a database
    console.log(`Creating profile for user ${userId}:`, profileData);

    return NextResponse.json({ 
      success: true, 
      message: "Profile created successfully",
      profileId: Date.now()
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 }
    );
  }
}
