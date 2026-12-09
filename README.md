# CodeTrack

## Monitor, track, and complete your Data Structures & Algorithms practice systematically.

[![GitHub Riteshawadhiya9](https://img.shields.io/badge/GitHub-Riteshawadhiya9-181717?style=for-the-badge&logo=github)](https://github.com/Riteshawadhiya9)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Ritesh%20Awadiya-0077b5?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/ritesh-awadhiya-ba97a23a2/)
[![Twitter](https://img.shields.io/badge/Twitter-@RiteshAwadhiya-1DA1F2?style=for-the-badge&logo=twitter)](https://x.com/RiteshAwadhiya)

<img src="https://img.shields.io/badge/Project-CodeTrack_CRUD-181717?style=for-the-badge" alt="CodeTrack CRUD">

<a href="https://github.com/Riteshawadhiya9/CodeTrack">
  <img src="https://img.shields.io/badge/Repository-View%20on%20GitHub-8D6E63?style=for-the-badge" alt="View on GitHub">
</a>

<a href="https://github.com/Riteshawadhiya9/CodeTrack/stargazers">
  <img src="https://img.shields.io/badge/Stars-37-fbbc05?style=for-the-badge" alt="Stars">
</a>
<a href="https://github.com/Riteshawadhiya9/CodeTrack/network/members">
  <img src="https://img.shields.io/badge/Forks-0-7159c1?style=for-the-badge" alt="Forks">
</a>
<a href="https://github.com/Riteshawadhiya9/CodeTrack/pulls">
  <img src="https://img.shields.io/badge/PRs-Welcome-84cc16?style=for-the-badge" alt="PRs Welcome">
</a>

---

## Project Overview

**CodeTrack** is a full-stack web application designed to help developers systematically track, practice, and complete Data Structures and Algorithms problems. The platform provides a structured environment where users can register, authenticate, and maintain a personal collection of DSA problems with progress tracking, topic categorization, and comprehensive analytics.

### Purpose

Built to solve the common problem of losing track of practiced problems, forgetting previously studied topics, and lacking visibility into personal progress. CodeTrack provides a persistent, organized system where every problem solved contributes to a measurable learning journey.

### Problem It Solves

- ❌ **Forgotten practice**: Problems solved but never revisited
- ❌ **Topic confusion**: Unclear which topics have been covered
- ❌ **Progress blindness**: No visibility into learning velocity
- ❌ **Disorganized notes**: Scattered notes across multiple platforms
- ❌ **No authentication**: Inability to maintain personal history

### How It Works

1. **Register/Login**: Users create an account or sign in via Google OAuth
2. **Add Problems**: Submit DSA problems with full metadata (title, platform, difficulty, topics, complexity analysis)
3. **Track Progress**: Mark problems as "Solved" with completion timestamps
4. **Categorize by Topics**: Organize problems by related concepts (arrays, trees, graphs, etc.)
5. **Visualize Progress**: View statistics, charts, and focus areas
6. **Continue Learning**: Search and filter problems by topic, difficulty, or status

### Who Benefits

- **Students**: Structured DSA learning path with progress tracking
- **Job Seekers**: Demonstrate systematic problem-solving practice
- **Self-taught Developers**: Accountability and measurable growth
- **Interview Preparers**: Track preparation across topics and difficulty levels

---

## Key Features

| Feature | Description |
|---------|-------------|
| **User Authentication** | Secure email/password and Google OAuth 2.0 integration with JWT sessions |
| **Problem CRUD** | Create, read, update, and delete DSA problems with full metadata |
| **Topic Management** | Organize problems by related concepts; add/remove topics dynamically |
| **Progress Tracking** | Mark problems as solved; automatic timestamps; status-based filtering |
| **Advanced Search** | Filter problems by topic, difficulty, platform, or status |
| **Progress Analytics** | Visual charts showing focus areas, completion rates, and topic mastery |
| **Responsive UI** | Fully responsive design working on mobile, tablet, and desktop |
| **Dark/Light Mode** | Automatic theme adaptation based on system preference |
| **Google OAuth** | One-click sign-in with profile image and name population |
| **Password Security** | bcrypt hashing with 12 rounds; never stored in plaintext |

---

## Technology Stack

### Frontend

| Category | Technologies |
|----------|------------|
| **Framework** | Next.js 16.4.6 (App Router) |
| **Language** | TypeScript 5.x |
| **UI Library** | React 19 + Lucide Icons |
| **Styling** | Tailwind CSS 4.3.3 |
| **Charts** | Chart.js via react-chartjs-2 |
| **State Management** | React Hooks (useState, useEffect, useContext) |
| **HTTP Client** | Fetch API with custom api.ts utilities |
| **Forms** | React Hook Forms |
| **Animations** | CSS transitions, custom keyframes |

### Backend

| Category | Technologies |
|----------|------------|
| **Runtime** | Node.js 20.x |
| **Framework** | Express.js 5.x |
| **Language** | JavaScript (ESM) |
| **Database** | MongoDB (mongoose ODM) |
| **Authentication** | JSON Web Tokens (jsonwebtoken) + bcryptjs |
| **OAuth** | Google OAuth2.0 (google-auth-library) |
| **Environment** | dotenv configuration |
| **Utility** | dotenv, cors, express.json |

### Development & Tools

| Category | Technologies |
|----------|------------|
| **Version Control** | Git + GitHub |
| **Package Manager** | npm |
| **Development** | nodemon (server), Next.js Turbopack (client) |
| **Linting** | ESLint 9.x |
| **Type Checking** | TypeScript Compiler |
| **Build** | Next.js `next build`, `next start` |

### Architecture Diagram (Mermaid)

```mermaid
graph TD
    subgraph Client ["Browser (Next.js 16)"]
        direction TB
        UI["React Components\n(Tailwind CSS)"]
        Routes["Next.js Pages & API Routes\n(Next Router)"]
        State["React State & Context"]
        Charts["Chart.js Visualizations"]
    end

    subgraph Server ["Node.js + Express"] 
        direction TB
        Auth["Authentication Middleware\n(bcrypt + JWT)"]
        Controllers["Route Controllers\n(app.js)"]
        Models["Mongoose Models\n(user, topic, problem)"]
        DB["MongoDB Atlas\nCRUD_APP Database"]
    end

    subgraph External ["External Services"]
        direction TB
        Google["Google OAuth 2.0"]
        Vercel["Vercel Deployment"]
    end

    UI <--> Routes <--> State
    Routes <--> Auth <--> Models
    Models <--> DB
    Routes <--> Google
    Routes <--> Vercel
```

### Database Relationship Diagram (Mermaid)

```mermaid
erDiagram
    USER ||--|{ PROBLEM : "creates"
    USER ||--|{ TOPIC : "tracks"
    
    PROBLEM {
        ObjectId _id PK
        String title
        String platform
        String problemLink
        String difficulty
        Array topics FK
        String status
        Date solvedAt
        ObjectId userId
        Date createdAt
        Date updatedAt
    }
    
    TOPIC {
        ObjectId _id PK
        String name
        String description
        Date createdAt
    }
    
    USER {
        ObjectId _id PK
        String name
        String email UNIQUE
        String password
        String profileImage
        String authProvider
        Date createdAt
        Date updatedAt
    }
```

---

## Project Architecture

### Folder Structure

```text
CRUD_/
├── README.md                    # Project documentation
├── Server/                      # Backend Express.js API
│   ├── .env                     # Environment variables (CONFIDENTIAL - not committed)
│   ├── .gitignore               # Git exclusion rules
│   ├── package.json             # Server dependencies
│   ├── package-lock.json        # Lockfile for reproducible installs
│   ├── Server.js                # Server entry point
│   └── Src/
│       ├── app.js               # Express configuration + all routes
│       ├── config/
│       │   └── db.js            # MongoDB connection
│       ├── models/
│       │   ├── user.model.js    # User schema with auth
│       │   ├── topic.model.js   # Topic schema
│       │   └── problem.model.js # Problem schema
│   └── .gitignore               # Excludes node_modules, .env, credentials
│
└── Client/                      # Frontend Next.js React app
    ├── .gitignore               # Git exclusion rules
    ├── package.json             # Client dependencies
    ├── package-lock.json        # Lockfile for reproducible installs
    ├── next.config.ts           # Next.js configuration
    ├── tsconfig.json            # TypeScript configuration
    ├── eslint.config.mjs        # ESLint configuration
    ├── .env.local               # Local env vars (development only)
    ├── public/
    │   ├── file.svg             # Application favicon icons
    │   ├── globe.svg
    │   ├── next.svg
    │   ├── vercel.svg
    │   └── window.svg
    └── src/
        ├── app/
        │   ├── layout.tsx         # Root layout with providers
        │   └── page.tsx         # Homepage with hero section
        ├── components/
        │   ├── HeroSection.tsx      # Hero display
        │   ├── Header.tsx           # Navigation
        │   ├── AuthModal.tsx        # Sign in/up modal
        │   ├── AddProblemModal.tsx  # Add new problem
        │   ├── AddTopicModal.tsx    # Add new topic
        │   ├── RecentProblems.tsx   # Recently added problems
        │   ├── ProgressChart.tsx    # Analytics chart
        │   ├── TopicProgress.tsx    # Topic tracking
        │   ├── StatCards.tsx        # Statistics summary
        │   ├── SettingsModal.tsx    # User preferences
        │   └── Sidebar.tsx          # Navigation sidebar
        ├── lib/
        │   └── api.ts             # API utility functions
        └── types/
            └── index.ts           # TypeScript type definitions
```

### Data Flow

```mermaid
sequenceDiagram
    participant U as User
    participant C as Client (Next.js)
    participant A as Auth Middleware
    participant S as Server (Express)
    participant M as MongoDB

    U->>C: Navigate to /login or /register
    C->>C: Render Auth UI
    U->>C: Submit credentials
    C->>S: POST /api/auth/login/register
    S->>S: Validate input
    S->>S: hash password (bcrypt) / verify password
    S->>S: generate JWT token
    S-->>C: Return token + user data
    C->>C: Store token in localStorage
    U->>C: Navigate to protected routes
    C->>C: Verify token via authMiddleware
    C->>S: GET /api/problems (with auth header)
    S->>M: Find problems by userId
    M-->>S: Return filtered problems
    S-->>C: JSON response with problems
    C->>C: Render problem list with UI
```

### Component Interaction

```mermaid
flowchart TD
    subheader "User Workflow"
    
    A[Landing Page] --> B[Login/Register]
    B --> C[Dashboard]
    C --> D[Add Problem]
    C --> E[Add Topic]
    C --> F[View Problems]
    C --> G[View Progress]
    F --> H[Filter by Topic/Difficulty]
    G --> I[Analytics Charts]
    
    style A fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    style B fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px
```

---

## Installation and Getting Started

### Prerequisites

- **Node.js** >= 20.x
- **npm** >= 10.x
- **MongoDB Atlas account** (or local MongoDB)
- **Git** >= 2.0.x

### 1. Clone the Repository

```bash
git clone https://github.com/Riteshawadhiya9/CodeTrack.git
cd CodeTrack
```

### 2. Install Dependencies

#### Server (Backend)

```bash
cd Server
npm install
```

#### Client (Frontend)

```bash
cd Client/client
npm install
```

### 3. Environment Configuration

#### Server

Create a `.env` file in the `Server/` directory:

```env
# Server Configuration
PORT=8000

# MongoDB Connection
MONGO_URI="mongodb+srv://<username>:<password>@cluster0.nhjbt5n.mongodb.net/CRUD_APP"

# JWT Authentication
JWT_SECRET="your-256-bit-secret-key-minimum"

# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id-from-cloud-console"
```

**⚠️ Never commit `.env` files. The `.gitignore` excludes all `*.env` files.**

#### Client

Create a `.env.local` file in the `Client/client/` directory:

```env
# NEXTAUTH Configuration
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Optional: Google Client ID (if using NextAuth)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id
```

### 4. Running the Project

#### Start the Server

```bash
cd Server
npm run dev
# Server runs on http://localhost:8000
```

#### Start the Client

```bash
cd Client/client
npm run dev
# Client runs on http://localhost:3000
```

#### Full Stack (Both)

```bash
# From project root
npm run dev  # in Server/ AND Client/client separately
# Or use concurrently: concurrently "cd Server && npm run dev" "cd Client/client && npm run dev"
```

### 5. Access the Application

Open your browser and navigate to:

- **http://localhost:3000** - Client application (Next.js development server)
- **http://localhost:8000** - Server API (Express development server)

Test the authentication flow:
1. Click "Sign In with Google" or "Create Account"
2. Register with email/password
3. Add your first DSA problem
4. Track progress and view analytics

### 6. Running Tests

```bash
# Server tests (if any)
cd Server
npm test

# Client tests (if any)
cd Client/client
npm test
```

---

## Usage

### User Authentication

#### Sign Up

1. Navigate to the application
2. Click **"Create Account"** 
3. Enter name, email, and password (minimum 6 characters)
4. Submit the form
5. Your account is created and you're automatically logged in

#### Sign In with Google

1. Click **"Continue with Google"**
2. Google authentication popup appears
3. Grant permission to share basic profile information
4. You're logged in with your Google profile data

#### Sign Out

1. Access the settings modal
2. Click **"Sign Out"** 
3. Local storage is cleared; you're redirected to login

### Adding a New Problem

1. Navigate to the dashboard after logging in
2. Click **"Add Problem"** button or access via sidebar
3. Fill in the problem details:

| Field | Description |
|-------|-------------|
| **Title** | Problem name (e.g., "Two Sum") |
| **Platform** | LeetCode, Codeforces, HackerRank, etc. |
| **Problem Link** | URL to the problem |
| **Problem Number** | Optional platform-specific number |
| **Difficulty** | Easy, Medium, or Hard |
| **Topics** | Select related topics (arrays, trees, graphs, etc.) |
| **Status** | Unsolved / Solved |
| **Solution Link** | URL to your solution |
| **Time Complexity** | Big O notation (e.g., O(n)) |
| **Space Complexity** | Big O notation (e.g., O(1)) |
| **Notes** | Personal notes or observations |

4. Click **"Create Problem"**
5. The problem appears in your personal collection

### Filtering and Search

- Use the **sidebar** to filter by topic
- Use the **difficulty filter** to view problems by difficulty level
- Use the **status filter** to view unsolved vs. solved problems
- Search problems by name or platform in the search bar

### Viewing Progress Analytics

1. Navigate to the **"Progress"** section in the sidebar
2. View statistics cards showing:
   - Total problems solved
   - Topics mastered
   - Daily focus streak
   - Completion rate
3. Interact with the **Progress Chart** to visualize progress over time
4. Review **Topic Progress** to see which concepts need more practice

---

## Problem Index (Topic-wise)

The application organizes problems by topics. Here's the current topic structure:

| Topic | Approach | Time Complexity | Space Complexity | Problems |
|-------|----------|-----------------|------------------|----------|
| **Arrays** | Brute force, Two pointers, Sliding window | Varies by problem | Varies by problem | Available in app |
| **Two Pointers** | Standard pattern, Fast/slow pointers | O(n) typical | O(1) typical | Available in app |
| **Three Sum** | Sorting + two pointers, Hash set | O(n²) typical | O(1) typical | Available in app |
| **Strings** | Two pointers, Hash map, Regex | O(n) typical | O(n) typical | Available in app |
| **Palindrome** | Expand around center, Manacher's | O(n) typical | O(1) typical | Available in app |
| **Binary Search** | Standard, Rotated, Range search | O(log n) typical | O(1) typical | Available in app |
| **Sorting** | Merge sort, Quick sort, Heap sort | O(n log n) typical | O(log n) or O(n) | Available in app |
| **Searching** | Binary search, Interpolation | O(log n) typical | O(1) typical | Available in app |
| **Trees** | DFS, BFS, Height calculation | Varies | Varies | Available in app |
| **Graphs** | BFS, DFS, Shortest path | Varies | Varies | Available in app |

*Note: Complexity values vary by specific implementation. Check individual problem files for verified values.*

---

## API Documentation

### Base URL

```
http://localhost:8000/api
```

### Authentication

All protected routes require an `Authorization: Bearer <token>` header.

### Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|-------------|
| `POST` | `/api/auth/register` | Register new user | No |
| `POST` | `/api/auth/login` | User login | No |
| `POST` | `/api/auth/google` | Google OAuth sign-in | No |
| `GET` | `/api/auth/me` | Get current user profile | Yes |
| `POST` | `/api/auth/logout` | User logout | Yes |

#### Problems

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|-------------|
| `POST` | `/api/problems` | Create new problem | Yes |
| `GET` | `/api/problems` | Get all problems (filtered by user) | Yes |
| `GET` | `/api/problems/:id` | Get single problem by ID | Yes |
| `PATCH` | `/api/problems/:id` | Update problem | Yes |
| `DELETE` | `/api/problems/:id` | Delete problem | Yes |

#### Topics

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|-------------|
| `GET` | `/api/topics` | Get all topics | No |
| `POST` | `/api/topics` | Create new topic | Yes |
| `DELETE` | `/api/topics/:id` | Delete topic | Yes |

#### Users

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|-------------|
| `GET` | `/api/users` | Get all users (legacy) | Yes |
| `GET` | `/api/users/:id` | Get user by ID | Yes |
| `PATCH` | `/api/users/:id` | Update user | Yes |
| `DELETE` | `/api/users/:id` | Delete user | Yes |

### Request/Response Examples

#### Create Problem

**Request:**

```http
POST /api/problems
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "title": "Two Sum",
  "platform": "LeetCode",
  "problemLink": "https://leetcode.com/problems/two-sum/",
  "problemNumber": "1",
  "difficulty": "Easy",
  "topics": ["62f0a0b9e4d6e812345678a1", "62f0a0b9e4d6e812345678a2"],
  "status": "Solved",
  "solutionLink": "https://github.com/user/solutions/two-sum",
  "timeComplexity": "O(n)",
  "spaceComplexity": "O(n)",
  "notes": "Used hash map approach for single-pass solution"
}
```

**Response (201):**

```json
{
  "success": true,
  "message": "Problem created successfully",
  "data": {
    "_id": "62f0a0b9e4d6e812345678a3",
    "title": "Two Sum",
    "platform": "LeetCode",
    "problemLink": "https://leetcode.com/problems/two-sum/",
    "problemNumber": "1",
    "difficulty": "Easy",
    "topics": ["62f0a0b9e4d6e812345678a1", "62f0a0b9e4d6e812345678a2"],
    "status": "Solved",
    "solutionLink": "https://github.com/user/solutions/two-sum",
    "timeComplexity": "O(n)",
    "spaceComplexity": "O(n)",
    "notes": "Used hash map approach for single-pass solution",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Login

**Request:**

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "your-password"
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6ikpXVCJ9...",
  "user": {
    "_id": "62f0a0b9e4d6e812345678a3",
    "name": "Ritesh Awadhiya",
    "email": "user@example.com",
    "profileImage": "https://lh3.googleusercontent.com/...",
    "authProvider": "local"
  }
}
```

---

## Contribution Guidelines

### Adding New Features

1. Fork the repository
2. Create a new branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Reporting Issues

1. Use the [GitHub Issues](https://github.com/Riteshawadhiya9/CodeTrack/issues) tab
2. Provide a clear title and description
3. Include reproduction steps if it's a bug
4. Mention your environment (OS, Node.js version, browser)

### Development Setup

1. Clone the fork
2. Install dependencies: `npm install` (both Server and Client)
3. Set up `.env` files with your credentials
4. Run development servers: `npm run dev` (both)
5. Test changes locally
6. Commit and push to your fork
7. Open a Pull Request

---

## Design Decisions

### Technology Choices

1. **Next.js 16.4.6 + App Router**: Leveraged the latest Next.js features including server components, improved routing, and better TypeScript integration.

2. **React 19**: Latest React version with improved performance, new APIs, and better developer experience.

3. **MongoDB + Mongoose**: Flexible schema for varying problem metadata; document-oriented model matches the problem-tracking use case naturally.

4. **Express.js**: Minimal, unopinionative framework that provides the essential features needed without overhead.

5. **Google OAuth**: Chosen for seamless authentication; users already have Google accounts, reducing friction.

6. **Tailwind CSS**: Utility-first CSS framework that enables rapid UI development with consistent design tokens.

7. **TypeScript**: End-to-end type safety from database schemas to React components, catching errors at compile time.

### Architecture Decisions

1. **Single Express file (`Src/app.js`)**: All routes defined in one file for simplicity and ease of understanding; suitable for the project scope.

2. **Auth middleware applied globally**: Simplifies security; every route automatically checks authentication except auth routes.

3. **User-owned data filtering**: Problems are automatically filtered by `userId`; users can only access their own data (except legacy admin accounts).

4. **Topic-based organization**: Topics provide flexible categorization without rigid schema constraints; supports dynamic topic management.

5. **Client-side routing with Next.js**: Seamless page transitions without full reloads; optimal SEO and performance.

---

## Author

<div align="center">

**Ritesh Awadhiya**

[![GitHub](https://img.shields.io/badge/GitHub-@Riteshawadhiya9-181717?style=for-the-badge&logo=github)](https://github.com/Riteshawadhiya9)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-ritesh%20awadhiya-ba97a23a2-0077b5?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/ritesh-awadhiya-ba97a23a2/)
[![Twitter](https://img.shields.io/badge/Twitter-@RiteshAwadhiya-1DA1F2?style=for-the-badge&logo=twitter)](https://x.com/RiteshAwadhiya)

</div>

---

## License

This project is for personal/educational use. No formal license is assigned.

&copy; 2024-2026 Ritesh Awadhiya. All rights reserved.

---

## Acknowledgments

- **Next.js Team** for the remarkable framework
- **React Team** for React 19 and TypeScript support
- **MongoDB** for the flexible, scalable database
- **Express.js** for the minimal web framework
- **Tailwind CSS** for the utility-first styling approach
- **Lucide Icons** for the beautiful icon set
- **Font Awesome** inspiration for the design language

---

<div align="center">

**Made with ❤️ for the developer community**

</div>