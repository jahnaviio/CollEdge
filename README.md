# Premium Full-Stack Task Tracker SaaS

A high-performance, visually stunning full-stack **Task Tracker Web Application** designed under premium SaaS guidelines inspired by modern digital products like Linear, Stripe, Notion, and Vercel.

---

## 🎨 Design Directions & Mood Board
- **Glassmorphic Elevations**: Translucent backdrop blur panels (`backdrop-blur-md bg-white/70`) paired with sharp boundaries and rounded margins.
- **Micro-Interactions**: Physics-based, staggered entry fade-ins, animated favorite star increments, and interactive checkboxes powered by **Framer Motion (`motion/react`)**.
- **Visual Completion Celebration**: Triggering responsive confetti bursts upon task completions.
- **Adaptive Contrast Dark Mode**: Fluid theme toggle mapping fully eye-safe charcoal backgrounds (`#0B0F19`) and high contrast labels.

---

## 🚀 Key Features

### 1. Unified Dashboard Center
- **Dynamic Welcome & Feedback**: Custom greeting block adapting to the current user's profile and completed work percentages.
- **Interactive Completion Ring**: A native, highly scalable SVG radial progress dial calculating live accomplishments.
- **Activity Log Streams**: Timestamps showing your recent actions.

### 2. Backlog Boards & Lists
- **Layout Switcher**: Toggle instantly between a multi-column Kanban grid-board and structured list rows.
- **Dynamic Highlights**: Instantly highlights matching characters inside task titles, descriptions, and tag matrices as you type in the search bar.
- **Advanced Querying**: Filter tasks instantly by categories, priorities, or progress status, then sort dynamically by deadlines, creation times, or title strings.

### 3. Analytics Matrix (Powered by Recharts)
- **Weekly Task Velocity**: An Area Chart grouping created vs resolved tasks over a sliding 7-day scale.
- **Task Category Spread**: A responsive donut chart displaying work allocations.
- **Priority Level Volume**: Custom rounded bar columns displaying volume densities.

### 4. Power-User Keyboard Shortcuts
Instantly manage tasks without lifting your fingers from the keys:
- `N` — Open Task Creation form
- `F` — Focus Search bar
- `D` — Switch to Dashboard
- `T` — Switch to Task backlog
- `A` — Switch to Analytics charts
- `S` — Switch to Settings Panel
- `⌘ + B` / `Ctrl + B` — Expand / Collapse sidebar navigation
- `ESC` — Dismiss forms / Clear search focus
- `?` — Show Keyboard Shortcuts Help guide

### 5. CSV Backup Utilities
- **Spreadsheet Export**: Single-click downloading of entire task archives to standard CSV files.
- **Spreadsheet Import**: A drag-and-drop CSV parser that allows seeding new schedules from spreadsheet templates.

---

## 🔌 Architecture & Fallback Resilience
Built with a modular **Full-Stack Express + React (Mite/Vite) MVC** design:
- **MongoDB Atlas Mode**: When a `MONGODB_URI` exists in the environment variables, the server loads Mongoose schemas to stream data from your live database.
- **Zero-Setup Local Mode (Default)**: If no database URL is set, the application automatically falls back to a high-performance local file-backed database store (`data_db.json`) inside the server environment. **This keeps the application fully operational in development immediately with zero configuration.**

---

## 🛠️ API Specifications

The server exposes a fully compliant, validated, and secure JSON REST API:

| Endpoint | Method | Action |
| :--- | :--- | :--- |
| `/api/tasks` | `GET` | Fetches all tasks |
| `/api/tasks/:id` | `GET` | Fetches a single task |
| `/api/tasks` | `POST` | Validates and creates a task |
| `/api/tasks/:id` | `PUT` | Updates specific properties (Status, Priorities, Favorites) |
| `/api/tasks/:id` | `DELETE` | Deletes a task |
| `/api/tasks/stats` | `GET` | Calculates calculated backlog statistics |
| `/api/tasks/logs` | `GET` | Fetches the recent operation history |
| `/api/tasks/import` | `POST` | Bulk imports parsed task arrays |
