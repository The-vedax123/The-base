# HeartBase 💕

A fully functional decentralized dating app built on Base blockchain with Supabase backend integration, featuring Zambian female profiles for demo purposes.

## Features

- 🔐 **User Authentication** - Secure sign up/sign in with Supabase Auth
- 👥 **Real-time Profiles** - Browse and manage user profiles (including Zambian female profiles)
- 💕 **Smart Matching** - Like profiles and get matched when both users like each other
- 💬 **Real-time Chat** - Instant messaging with your matches
- 📱 **Responsive Design** - Works perfectly on mobile, tablet, and desktop
- ⛓️ **Blockchain Integration** - OnchainKit integration for wallet connections
- 🔄 **Real-time Updates** - Live updates for matches and messages
- 🇿🇲 **Zambian Profiles** - Demo profiles featuring Zambian female users

## Demo Profiles

The app includes 10 Zambian female profiles for demonstration:

1. **Chisanga** (24) - Lusaka-based software developer passionate about tech and travel
2. **Mwamba** (26) - Marketing professional who loves music and dancing
3. **Tandiwe** (23) - University student studying business
4. **Namukolo** (28) - Nurse who loves helping people and staying active
5. **Mutinta** (25) - Teacher and artist passionate about Zambian culture
6. **Chilufya** (27) - Banking professional who enjoys fitness and healthy living
7. **Bwalya** (24) - Journalist and writer who loves storytelling
8. **Nkandu** (26) - Engineer who loves problem-solving and innovation
9. **Mwila** (29) - Entrepreneur running a small business
10. **Chanda** (22) - Recent graduate starting her career in marketing

## Tech Stack

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Real-time)
- **Blockchain**: Base, OnchainKit
- **Authentication**: Supabase Auth
- **Real-time**: Supabase Realtime subscriptions

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone <your-repo>
cd heartbase
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your project URL and anon key
3. Run the SQL schema from `supabase-schema.sql` in your Supabase SQL editor

### 3. Environment Variables

Create a `.env.local` file with your Supabase credentials:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# OnchainKit Configuration
NEXT_PUBLIC_ONCHAINKIT_PROJECT_NAME=HeartBase
NEXT_PUBLIC_URL=http://localhost:3000
NEXT_PUBLIC_ICON_URL=$NEXT_PUBLIC_URL/logo.png
NEXT_PUBLIC_ONCHAINKIT_API_KEY=your-onchainkit-api-key
```

### 4. Database Schema

Run the SQL commands from `supabase-schema.sql` in your Supabase SQL editor. This will create:

- `profiles` table for user profiles
- `likes` table for tracking likes
- `matches` table for mutual matches
- `messages` table for chat messages
- Row Level Security (RLS) policies
- Triggers for automatic match creation

### 5. Run the Application

```bash
npm run dev
```

Visit `http://localhost:3000` to see HeartBase in action!

## Usage

1. **Sign Up/Sign In** - Create an account or sign in with existing credentials
2. **Complete Profile** - Add your name, age, bio, interests, and photos
3. **Discover** - Browse potential matches in the Discover tab
4. **Swipe** - Use the Home tab to swipe through profiles
5. **Match** - When both users like each other, you'll get a match!
6. **Chat** - Start conversations with your matches in real-time

## Database Schema

### Profiles Table
- User information (name, age, gender, bio)
- Interests and photos arrays
- Verification status
- Location and distance

### Likes Table
- Tracks who liked whom
- Prevents duplicate likes
- Triggers match creation

### Matches Table
- Stores mutual matches
- Includes match timestamp
- Links to user profiles

### Messages Table
- Real-time chat messages
- Read status tracking
- Timestamps for ordering

## Real-time Features

- **Live Profile Updates** - See new profiles as they're created
- **Instant Matches** - Get notified immediately when you match
- **Real-time Chat** - Messages appear instantly without refresh
- **Online Status** - See when your matches are online

## Security

- Row Level Security (RLS) enabled on all tables
- Users can only access their own data and matches
- Secure authentication with Supabase Auth
- Input validation and sanitization

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Create an issue on GitHub
- Check the Supabase documentation
- Review the OnchainKit documentation

---

Built with ❤️ on Base blockchain using Supabase