# EventHub — Smart Event Management System

A full-stack event management platform built with React, TypeScript, Supabase, and Tailwind CSS. Users can discover, create, and manage events with ticketing, revenue tracking, notifications, and an admin dashboard.

## 🚀 Live Demo

> Coming soon — deploying to Vercel

## ✨ Features

- **Landing Page** — Browse and filter events by category and city
- **Authentication** — Email/password sign-up and login via Supabase Auth
- **Admin Dashboard** — Stats, charts (events over time, events by category), quick actions
- **Event Management** — Create, edit, delete events with banner upload, ticket types, deadlines
- **Ticketing** — Book tickets, track purchases, view booking history
- **Revenue Tracking** — Per-event revenue breakdown
- **Notifications** — Real-time alerts for event updates
- **User Management** — View and manage registered users
- **Dark Mode** — System-aware theme toggle

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router v7 |
| Backend / DB | Supabase (PostgreSQL + Auth + Storage) |
| Charts | Recharts |
| Forms | React Hook Form + Yup |
| Icons | Lucide React |
| Deployment | Vercel (frontend) |

## 📦 Local Setup

### Prerequisites
- Node.js 18+
- A [Supabase](https://supabase.com) account (free tier)

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/eventhub.git
cd eventhub
```

### 2. Install dependencies
```bash
npm install
```

### 3. Create a Supabase project
- Go to [supabase.com](https://supabase.com) and create a new project
- In the SQL Editor, run the contents of `supabase/schema.sql`

### 4. Configure environment variables
```bash
cp .env.example .env
```
Fill in your values:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 5. Run the dev server
```bash
npm run dev
```
App runs at `http://localhost:5173`

## 🗄 Database Schema

All tables are defined in `supabase/schema.sql`:

- `profiles` — user accounts and roles
- `events` — event listings with ticket config
- `categories` — event categories
- `tickets` — ticket bookings
- `revenues` — revenue records per event
- `notifications` — user notifications
- `feedback` — post-event ratings and comments
- `questions` — Q&A per event

Row Level Security (RLS) is enabled on all tables.

## 🌐 Deployment

### Vercel (Frontend)
1. Push repo to GitHub
2. Import project at [vercel.com](https://vercel.com)
3. Set environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy

## 📝 License

MIT
