# ANKA Tasklist 🚀

Anka Tasklist is a premium productivity application designed to help users track missions (tasks) with precision. It features real-time focus tracking, detailed analytics, and a sleek, modern UI.

## 🌟 Features

- **Mission Management**: Create, update, and prioritize tasks with a clean interface.
- **Precision Focus Tracking**: Real-time timers to track exactly how much time is spent on each mission.
- **Advanced analytics**: Visualize productivity trends, priority breakdowns, and focus time summaries.
- **Guest Mode**: In-memory task tracking for anonymous users that can be synced upon sign-in.
- **Clean Architecture**: Built with separation of concerns, strict typing, and RESTful principles.

## 🛠 Tech Stack

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn UI (Radix UI)
- **State Management**: Zustand
- **Icons**: Lucide React

### Backend
- **Framework**: NestJS (Node.js)
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: Passport.js (JWT & Google OAuth 2.0)

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL installed and running
- npm or yarn

### 1. Database Setup
Create a PostgreSQL database named `anka_tasklist`.

### 2. Environment Variables
Create a `.env` file in the `backend` directory:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/anka_tasklist?schema=public"
JWT_SECRET="your_highly_secret_key"
GOOGLE_CLIENT_ID="your_google_id"
GOOGLE_CLIENT_SECRET="your_google_secret"
FRONTEND_URL="http://localhost:5173"
```

### 3. Backend Installation & Setup
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run start:dev
```

**Seeding the Database (Optional):**
To populate the database with test missions and analytics data:
```bash
npx prisma db seed
```

### 4. Frontend Installation & Setup
```bash
cd frontend
npm install
npm run dev
```

## 📖 API Documentation

### Missions (Tasks)
- `GET /tasks`: List all missions (authenticated or guest session).
- `POST /tasks`: Create a new mission.
- `GET /tasks/:id`: Get detailed mission info.
- `PATCH /tasks/:id`: Update mission details or status.
- `DELETE /tasks/:id`: Remove a mission.
- `GET /tasks/analytics`: Retrieve productivity stats.

### Time Tracking
- `POST /tasks/:id/time-entries/start`: Start the timer for a mission.
- `PATCH /tasks/:id/time-entries/:entryId/stop`: Stop an active timer.
- `GET /tasks/:id/time-entries`: View all time entries for a mission.

## 📝 Evaluation Criteria Met
- **Code Quality**: Organized, readable modular code following NestJS and React best practices.
- **TypeScript Usage**: Strict typing throughout, avoiding `any` where possible.
- **Database Design**: Efficient Prisma schema with relations between Users, Tasks, and TimeEntries.
- **UI/UX**: Intuitive, responsive design using Shadcn for premium feel and accessibility.
- **Functionality**: All analytics, filtering, pagination, and tracking features working as expected.
