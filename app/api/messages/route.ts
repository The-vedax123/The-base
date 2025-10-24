import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const matchId = searchParams.get('matchId');

  if (!matchId) {
    return NextResponse.json({ error: "Match ID is required" }, { status: 400 });
  }

  // Mock messages data
  const messages = [
    {
      id: 1,
      senderId: 1,
      content: "Hey! How was your day?",
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      isRead: true
    },
    {
      id: 2,
      senderId: 0, // Current user
      content: "It was great! Just finished a hike. How about you?",
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      isRead: true
    },
    {
      id: 3,
      senderId: 1,
      content: "That sounds amazing! I love hiking too. We should go together sometime!",
      timestamp: new Date(Date.now() - 900000).toISOString(),
      isRead: false
    }
  ];

  return NextResponse.json({ messages });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { matchId, senderId, content } = body;

    if (!matchId || !senderId || !content) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // In a real app, you would save this message to a database
    console.log(`New message in match ${matchId}:`, { senderId, content });

    const newMessage = {
      id: Date.now(),
      senderId,
      content,
      timestamp: new Date().toISOString(),
      isRead: false
    };

    return NextResponse.json({ 
      success: true, 
      message: newMessage
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 }
    );
  }
}
