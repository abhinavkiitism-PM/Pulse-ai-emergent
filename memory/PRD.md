# Pulse — AI Co-pilot for Product Managers

## Product Overview
Pulse transforms raw user feedback into actionable product decisions. It's an AI-powered research co-pilot built for product managers.

## Tech Stack
- **Frontend:** React 18 + Vite + Tailwind CSS + shadcn/ui
- **Backend:** FastAPI (Python) at /app/backend/server.py
- **Database:** MongoDB (pulse_db)
- **AI:** Claude claude-sonnet-4-20250514 via emergentintegrations LlmChat proxy
- **Routing:** React Router v6 with nested layouts

## Core Modules

### 1. Interview Copilot (/interview-copilot)
4 tabs:
- **Cohort Finder** — AI identifies 3-4 user cohorts with recruitment signals
- **Plan Interview** — Generates full interview script with questions, follow-ups, tips
- **Simulate** — Creates 2-3 persona responses to interview questions
- **Wrap-Up** — Synthesizes themes, action items, recommendations

### 2. Explore (/explore)
Two modes:
- **Review Analysis** — Sentiment themes, trend chart (Recharts LineChart)
- **Competitive Research** — SWOT, theme comparison chart, feature matrix

### 3. What's Next (/what-next)
- 4 textarea inputs + demo data button
- AI-ranked feature cards with star ratings, priority badges, impact/effort
- Expandable Implementation Plan per feature (PRD, UI mock, data model, dev tasks)
- Export MD/JSON

### 4. PMF Audit (/pmf-audit)
- SVG gauge showing 0-100 score
- 5 dimension bars (Social Proof, Problem Validation, Competition, Solution Fit, Risk)
- Color-coded: ≥80 green, 60-79 yellow, <60 red

### 5. Chat with Context
- Floating FAB (bottom-20 right-6, z-9999)
- Slide-in 380px panel with suggested starters per module type
- Injects current page's context as AI system prompt

## Key Routes
```
/                     → Marketing landing (standalone)
/auth                 → Sign in / Sign up / Guest
/app                  → Dashboard
/interview-copilot    → Interview Copilot (4 tabs)
/explore              → Explore (2 modes)
/what-next            → Feature Prioritization
/pmf-audit            → PMF Audit
/history              → Saved Sessions
/connections          → Slack & Jira webhooks
/shared/:shareId      → Public shared session
```

## Backend API Endpoints
```
POST /api/generate         → AI generation (all types)
POST /api/chat             → Chat with context
POST /api/check-context    → Context sufficiency check
POST /api/suggest-competitors → Competitor suggestions
GET/POST /api/sessions     → Session CRUD
DELETE /api/sessions/:id
POST /api/sessions/:id/share
GET /api/shared/:shareId
GET/POST /api/connections  → Webhook connections
DELETE /api/connections/:id
POST /api/connections/:id/test
```

## Design System
- Primary color: teal HSL(182 63% 34%) light / HSL(182 63% 45%) dark
- Background: HSL(210 20% 98%) light / HSL(200 25% 8%) dark
- Font: DM Sans
- Icons: Lucide React only

## Auth
- Guest mode: all AI features work, sessions in-memory only
- Signed-in: sessions saved to MongoDB
- LocalStorage for user persistence

## MVP Status: COMPLETE (Enhanced)
All 5 core modules + all requested enhancements implemented and tested.

## Recent Additions
- **Onboarding Tour** — 5-step modal tour, auto-shows on first visit, reopenable via header button or user menu
- **Dark Mode** — Full dark mode support across all components, persisted in localStorage
- **Send to Slack** — Slack button on all output pages (conditionally shown when webhook connected), formats context-specific Slack messages
- **Session Auto-Save** — All 7 AI-generating pages (CohortFinder, PlanInterview, WrapUp, Explore/Review, Explore/Competitive, WhatNext, PmfAudit) auto-save after generation
- **Real Logos** — Official Slack (4-color SVG) and Jira (blue gradient SVG) logos in Connections page
- **Backend** — Added `/api/connections/:id/send` endpoint for Slack/webhook message sending
