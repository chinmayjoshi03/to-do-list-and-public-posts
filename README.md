# Posts & To Do App

A React Native application with Node.js backend that allows users to manage posts and personal to-do items with authentication powered by Supabase.

## Features

- **Authentication**: Email/password signup and login with Supabase
- **Posts Tab**: View all posts from all users, create/edit/delete your own posts
- **To Do Tab**: Manage your personal to-do items (private to each user)
- **Real-time Data**: Paginated lists with infinite scroll
- **Row Level Security**: Secure data access with Supabase RLS policies
- **Material Design**: Clean UI with Material Icons

## Tech Stack

### Frontend
- React Native with Expo
- TypeScript
- React Context for state management
- Material Icons
- AsyncStorage for session persistence

### Backend
- Node.js with Express
- TypeScript
- Supabase (Database + Authentication)
- CORS enabled for development

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- Supabase account
- Android Studio (for Android emulator) or Xcode (for iOS simulator)

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd my-app
```

### 2. Supabase Setup

1. **Create a Supabase Project**:
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Note down your project URL and anon key

2. **Create Database Tables**:

   Run these SQL commands in your Supabase SQL Editor:

   ```sql
   -- Create table_general for posts
   CREATE TABLE table_general (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     title TEXT NOT NULL,
     body TEXT NOT NULL,
     owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
     created_at TIMESTAMPTZ DEFAULT NOW()
   );

   -- Create table_rls for todos
   CREATE TABLE table_rls (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     title TEXT NOT NULL,
     body TEXT NOT NULL,
     user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
     created_at TIMESTAMPTZ DEFAULT NOW()
   );
   ```

3. **Enable Row Level Security**:

   ```sql
   -- Enable RLS for table_general
   ALTER TABLE table_general ENABLE ROW LEVEL SECURITY;

   -- Policies for table_general (Posts)
   CREATE POLICY "Anyone can view posts" ON table_general
     FOR SELECT USING (auth.role() = 'authenticated');

   CREATE POLICY "Users can insert own posts" ON table_general
     FOR INSERT WITH CHECK (auth.uid() = owner_id);

   CREATE POLICY "Users can update own posts" ON table_general
     FOR UPDATE USING (auth.uid() = owner_id);

   CREATE POLICY "Users can delete own posts" ON table_general
     FOR DELETE USING (auth.uid() = owner_id);

   -- Enable RLS for table_rls
   ALTER TABLE table_rls ENABLE ROW LEVEL SECURITY;

   -- Policies for table_rls (Todos)
   CREATE POLICY "Users can view own todos" ON table_rls
     FOR SELECT USING (auth.uid() = user_id);

   CREATE POLICY "Users can insert own todos" ON table_rls
     FOR INSERT WITH CHECK (auth.uid() = user_id);

   CREATE POLICY "Users can update own todos" ON table_rls
     FOR UPDATE USING (auth.uid() = user_id);

   CREATE POLICY "Users can delete own todos" ON table_rls
     FOR DELETE USING (auth.uid() = user_id);
   ```

4. **Add Sample Data** (Optional):

   ```sql
   -- Insert sample posts (replace 'your-user-id' with actual user ID after creating an account)
   INSERT INTO table_general (title, body, owner_id) VALUES
   ('Getting Started with React', 'This is a comprehensive guide covering the fundamental concepts and best practices.', 'your-user-id'),
   ('Understanding State Management', 'Learn about the key principles and how to apply them in real-world scenarios.', 'your-user-id'),
   ('Best Practices for TypeScript', 'Detailed explanation with examples and common pitfalls to avoid.', 'your-user-id');

   -- Insert sample todos
   INSERT INTO table_rls (title, body, user_id) VALUES
   ('Complete project documentation', 'Write comprehensive docs for the new feature implementation.', 'your-user-id'),
   ('Review pull requests', 'Go through pending PRs and provide feedback to team members.', 'your-user-id'),
   ('Update dependencies', 'Check for outdated packages and update to latest stable versions.', 'your-user-id');
   ```

### 3. Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create environment file**:
   ```bash
   cp .env.example .env
   ```

4. **Update `.env` file** with your Supabase credentials:
   ```env
   PROJECT_NAME="your-project-name"
   PROJECT_ID="your-project-id"
   ANON_KEY="your-supabase-anon-key"
   PROJECT_URL="https://your-project-id.supabase.co"
   PORT=3000
   ```

5. **Start the backend server**:
   ```bash
   npm run dev
   ```

   The server will start on `http://localhost:3000` and also be accessible via your network IP.

### 4. Frontend Setup

1. **Navigate back to root directory**:
   ```bash
   cd ..
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Update API URL** (if needed):
   
   In `src/services/authService.ts` and `src/services/dataService.ts`, update the `API_BASE_URL` to match your network IP:
   ```typescript
   const API_BASE_URL = 'http://YOUR_IP_ADDRESS:3000';
   ```

4. **Start the React Native app**:
   ```bash
   npm start
   ```

5. **Run on device/emulator**:
   - Press `a` for Android emulator
   - Press `i` for iOS simulator
   - Scan QR code with Expo Go app for physical device

## Project Structure

```
my-app/
├── backend/                 # Node.js backend
│   ├── src/
│   │   └── index.ts        # Express server with API endpoints
│   ├── .env                # Environment variables
│   └── package.json
├── src/
│   ├── components/         # Reusable UI components
│   ├── context/           # React Context (AuthContext)
│   ├── screens/           # Screen components
│   └── services/          # API service layers
├── App.tsx                # Main app component
└── package.json
```

## API Endpoints

### Authentication
- `POST /auth/signup` - Create new user account
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `GET /auth/user` - Get current user info

### Posts
- `GET /posts` - Get all posts (paginated)
- `POST /posts` - Create new post
- `PUT /posts/:id` - Update post (owner only)
- `DELETE /posts/:id` - Delete post (owner only)

### Todos
- `GET /todos` - Get user's todos (paginated)
- `POST /todos` - Create new todo
- `PUT /todos/:id` - Update todo (owner only)
- `DELETE /todos/:id` - Delete todo (owner only)

## Usage

1. **Sign Up**: Create a new account with email and password
2. **Email Verification**: Check your email and verify your account
3. **Sign In**: Log in with your credentials
4. **Posts Tab**: 
   - View all posts from all users
   - Create new posts with the "New Post" button
   - Edit/delete your own posts using the action icons
5. **To Do Tab**:
   - View only your personal todos
   - Create new todos with the "New To Do" button
   - Edit/delete your todos using the action icons
6. **Logout**: Use the logout icon in the header

## Development

### Running in Development Mode

1. **Backend**: `cd backend && npm run dev`
2. **Frontend**: `npm start`

### Building for Production

1. **Backend**: `cd backend && npm run build`
2. **Frontend**: `expo build` or `eas build`

## Troubleshooting

### Common Issues

1. **Network Connection Issues**:
   - Make sure your device/emulator can reach your computer's IP
   - Check firewall settings
   - Verify the API_BASE_URL in service files

2. **Supabase Connection Issues**:
   - Verify your Supabase credentials in `.env`
   - Check if RLS policies are correctly set up
   - Ensure tables exist with correct schema

3. **Authentication Issues**:
   - Check if email verification is required in Supabase settings
   - Verify JWT tokens are being stored correctly

### Getting Help

- Check the browser/Metro console for error messages
- Verify backend logs for API errors
- Check Supabase dashboard for database issues

## License

This project is for educational purposes.