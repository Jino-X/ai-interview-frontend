# AI Interview Platform - Frontend

A modern, responsive Next.js frontend for the AI Interview Platform with real-time collaboration, video conferencing, and comprehensive interview management.

## 🚀 Live Demo

**Live Application**: [https://frontend-chi-gilt-82.vercel.app](https://frontend-chi-gilt-82.vercel.app)

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui + Radix UI
- **State Management**: Zustand
- **Icons**: Lucide React
- **Code Editor**: Monaco Editor
- **Real-time**: Socket.io Client
- **Video/Audio**: WebRTC
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast
- **Theme**: next-themes (Dark/Light mode)
- **Deployment**: Vercel

## ✨ Features

### 🔐 Authentication & User Management
- Email/password authentication
- Google OAuth integration
- JWT token management with auto-refresh
- Role-based access (Candidate, Interviewer, Admin)
- User profile management

### 🎯 Interview Experience
- **Real-time Code Editor**: Monaco Editor with 10+ programming languages
- **Video Conferencing**: WebRTC peer-to-peer video/audio calls
- **Screen Sharing**: Share screen during interviews
- **Live Chat**: Real-time messaging during interviews
- **Question Display**: Dynamic question presentation
- **Code Submission**: Submit and evaluate code with AI

### 🤖 AI-Powered Features
- **Resume Upload & Parsing**: AI extracts skills, experience, education
- **Question Generation**: AI creates questions by type/difficulty/topic
- **Code Evaluation**: Real-time AI assessment with detailed feedback
- **Performance Analytics**: AI-driven insights and recommendations

### 📊 Dashboard & Analytics
- **Role-specific Dashboards**: Tailored views for each user type
- **Interview Management**: Create, schedule, and manage interviews
- **Performance Metrics**: Detailed analytics and progress tracking
- **Question Bank**: Browse and manage interview questions
- **Admin Panel**: User management and platform oversight

### 🎨 UI/UX Features
- **Responsive Design**: Mobile-first, works on all devices
- **Dark/Light Mode**: System-aware theme switching
- **Modern UI**: Clean, professional interface with shadcn/ui
- **Accessibility**: WCAG compliant components
- **Loading States**: Smooth loading indicators and skeletons

## 🏗️ Project Structure

```
frontend/
├── app/
│   ├── (auth)/                    # Authentication pages
│   │   ├── login/
│   │   ├── register/
│   │   └── auth/callback/
│   ├── (dashboard)/               # Protected dashboard pages
│   │   └── dashboard/
│   │       ├── page.tsx           # Main dashboard
│   │       ├── interviews/        # Interview management
│   │       ├── analytics/         # Analytics dashboard
│   │       ├── resume/            # Resume upload
│   │       ├── questions/         # Question bank
│   │       ├── profile/           # User profile
│   │       └── admin/             # Admin panel
│   ├── interview/[roomId]/        # Live interview room
│   ├── globals.css                # Global styles
│   ├── layout.tsx                 # Root layout
│   └── page.tsx                   # Landing page
├── components/
│   ├── ui/                        # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   └── ...
│   ├── interview/                 # Interview-specific components
│   │   ├── CodeEditor.tsx         # Monaco Editor wrapper
│   │   └── VideoPanel.tsx         # WebRTC video component
│   ├── layout/
│   │   └── DashboardLayout.tsx    # Dashboard layout
│   └── providers/                 # Context providers
│       ├── AuthProvider.tsx
│       └── ThemeProvider.tsx
├── lib/
│   ├── api.ts                     # API client & endpoints
│   ├── socket.ts                  # Socket.io client
│   └── utils.ts                   # Utility functions
├── store/
│   └── authStore.ts               # Zustand auth store
├── next.config.js                 # Next.js configuration
├── tailwind.config.ts             # Tailwind configuration
├── tsconfig.json                  # TypeScript configuration
└── vercel.json                    # Vercel deployment config
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Backend API running (see backend README)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/Jino-X/ai-interview-frontend.git
cd frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Environment Setup**
```bash
cp .env.example .env.local
```

4. **Configure Environment Variables**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

5. **Start Development Server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📱 Pages & Routes

### Public Routes
- `/` - Landing page with features and pricing
- `/login` - User login
- `/register` - User registration
- `/auth/callback` - OAuth callback handler

### Protected Routes (Dashboard)
- `/dashboard` - Main dashboard with stats and quick actions
- `/dashboard/interviews` - Interview list and management
- `/dashboard/interviews/new` - Create new interview
- `/dashboard/interviews/[id]` - Interview details and history
- `/dashboard/analytics` - Performance analytics and insights
- `/dashboard/resume` - Resume upload and AI parsing
- `/dashboard/questions` - Question bank browser
- `/dashboard/profile` - User profile and settings
- `/dashboard/admin` - Admin panel (admin only)

### Interview Routes
- `/interview/[roomId]` - Live interview room with video + code editor

## 🎨 UI Components

### Core Components (shadcn/ui)
- **Button** - Various button styles and sizes
- **Card** - Content containers with headers/footers
- **Input** - Form input fields
- **Select** - Dropdown selections
- **Tabs** - Tabbed content navigation
- **Badge** - Status and category indicators
- **Avatar** - User profile pictures
- **Progress** - Progress bars and indicators

### Custom Components
- **CodeEditor** - Monaco Editor with language selection
- **VideoPanel** - WebRTC video conferencing
- **DashboardLayout** - Responsive sidebar layout
- **AuthProvider** - Authentication context
- **ThemeProvider** - Dark/light mode management

## 🔌 API Integration

### Authentication
```typescript
// Login
const { data } = await authAPI.login({ email, password });

// Register
const { data } = await authAPI.register({ name, email, password, role });

// Get current user
const { data } = await authAPI.me();
```

### Interviews
```typescript
// Get interviews
const { data } = await interviewAPI.getInterviews();

// Create interview
const { data } = await interviewAPI.createInterview(interviewData);

// Start interview
const { data } = await interviewAPI.startInterview(interviewId);
```

### Real-time Features
```typescript
// Connect to Socket.io
const socket = getSocket();

// Join interview room
socket.emit('join-room', { roomId });

// Listen for code changes
socket.on('code-change', ({ code }) => setCode(code));

// Send code changes
socket.emit('code-change', { roomId, code });
```

## 🎯 State Management

### Zustand Auth Store
```typescript
const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  login: async (email, password) => { /* ... */ },
  logout: async () => { /* ... */ },
  updateUser: (userData) => { /* ... */ },
}));
```

### Usage in Components
```typescript
const { user, isAuthenticated, login, logout } = useAuthStore();
```

## 🚀 Deployment

### Vercel Deployment

1. **Connect Repository**
   - Import project from GitHub to Vercel
   - Or use Vercel CLI: `vercel --prod`

2. **Environment Variables**
   Set in Vercel dashboard or via CLI:
   ```bash
   vercel env add NEXT_PUBLIC_API_URL production
   vercel env add NEXT_PUBLIC_SOCKET_URL production
   ```

3. **Build Settings**
   - Framework: Next.js
   - Build Command: `npm run build`
   - Output Directory: `.next`
   - Install Command: `npm install`

### Production Environment Variables
```env
NEXT_PUBLIC_API_URL=https://your-backend-url.vercel.app/api
NEXT_PUBLIC_SOCKET_URL=https://your-backend-url.vercel.app
```

## 🧪 Development Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run start      # Start production server
npm run lint       # Run ESLint
npm run type-check # TypeScript type checking
```

## 🎨 Styling & Theming

### Tailwind CSS Configuration
- Custom color palette
- Dark/light mode support
- Responsive breakpoints
- Custom animations

### Theme Switching
```typescript
import { useTheme } from 'next-themes';

const { theme, setTheme } = useTheme();
```

### Custom CSS Variables
```css
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --primary: 221.2 83.2% 53.3%;
  /* ... */
}

[data-theme="dark"] {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  /* ... */
}
```

## 🔒 Security Features

- JWT token auto-refresh
- Protected routes with authentication
- Role-based access control
- XSS protection
- CSRF protection
- Secure cookie handling

## 📱 Responsive Design

- **Mobile First**: Optimized for mobile devices
- **Breakpoints**: sm (640px), md (768px), lg (1024px), xl (1280px)
- **Flexible Layouts**: CSS Grid and Flexbox
- **Touch Friendly**: Large touch targets and gestures

## 🧪 Testing

```bash
# Run tests (when configured)
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

**Backend Repository**: [AI Interview Platform Backend](https://github.com/Jino-X/ai-interview-backend)
