# NeuroGuardian AI - Master Design Specification

## 1. Product Brief
NeuroGuardian AI is a production-grade predictive mental wellness operating system. It moves beyond static tracking by monitoring behavioral patterns and emotional signals to predict burnout and stress escalation. The platform serves as a proactive, emotionally intelligent companion for students and professionals.

## 2. Core Features List
- **Auth & Identity**: Secure JWT-based registration and login with role support (USER/ADMIN).
- **Multimodal Tracking**: Log mood, stress, sleep, energy, focus, and habits daily.
- **AI Companion**: Context-aware wellness assistant with multiple emotional modes.
- **Risk Prediction**: AI-driven burnout and stress escalation forecasting.
- **Smart Interventions**: Automated nudges for breathing, journaling, and physiological breaks.
- **Wellness Dashboard**: Holistic view of stability, focus scores, and progress trends.
- **Secure Journaling**: Private, sentiment-analyzed reflection space.
- **Crisis Detection**: Safety-first architecture to redirect users to professional help in emergencies.

## 3. User Roles
- **USER**: Full access to personal wellness tools and AI interaction.
- **ADMIN**: Access to system health, anonymized platform metrics, and feature flags.
- **COUNSELOR (Future)**: B2B interface for university/corporate wellness oversight.

## 4. Detailed System Architecture
```mermaid
graph LR
    Frontend[Next.js Frontend] <--> API[Spring Boot API Gateway]
    API <--> DB[(PostgreSQL)]
    API <--> Cache[(Redis)]
    API <--> AISvc[FastAPI AI Service]
```
The system uses a **modular monolith** style for the backend with a **sidecar AI service** to handle heavy NLP and ML prediction tasks asynchronously or via lean REST calls.

## 5. Folder Structure for Frontend
```text
/frontend
  /app (Routes: dashboard, mood, journal, chat, settings)
  /components
    /ui (Primitives: button, input, card, modal)
    /wellness (MoodPicker, WellnessChart, HabitList)
    /chat (MessageList, ChatInput, CompanionAvatar)
  /hooks (useAuth, useWellnessData, useAI)
  /services (apiClient, authService, aiService)
  /store (Zustand: authStore, wellnessStore)
  /styles (Tailwind globals, glassmorphism utils)
```

## 6. Folder Structure for Backend
```text
/backend/src/main/java/com/neuroguardian
  /auth (SecurityConfig, JWTFilter, AuthController)
  /user (UserEntity, UserRepository, UserDTO)
  /mood (MoodEntry, MoodService, MoodController)
  /journal (JournalEntry, JournalAnalysisService)
  /wellness (RiskPredictionEngine, AnalyticsDTOs)
  /intervention (InterventionLogic, TriggerService)
  /shared (CommonResponse, ExceptionHandler)
```

## 7. Folder Structure for AI Service
```text
/ai-service
  /app
    /api (Routes: sentiment, risk, chat)
    /services (NLPService, MLService)
    /models (ScoringLogic, PredictionPipes)
    /schemas (Pydantic models for validation)
  main.py
```

## 8. Database Schema
| Table | Primary Columns | Constraints/Notes |
|-------|-----------------|-------------------|
| `users` | id, email, pass_hash, role | Unique email, indexed |
| `user_profiles` | user_id, name, occupation_type | 1:1 with users |
| `mood_entries` | id, user_id, score, energy, timestamp | N:1 with users |
| `stress_logs` | id, user_id, level, triggers | N:1 with users |
| `journal_entries`| id, user_id, content, sentiment | Encrypted at rest |
| `risk_predictions`| id, user_id, burnout_prob, focus_score | Generated daily |
| `interventions` | id, user_id, type, completion_status | N:1 with users |

## 9. ERD Explanation
The `users` table acts as the source of truth for all relationships. Most data tables (`mood_entries`, `stress_logs`) are linked via a `user_id` foreign key with cascading deletes for privacy. The `ai_conversations` table groups messages into logical sessions for context management.

## 10. API Specification (REST)
- `POST /api/v1/auth/login`: Issue JWT.
- `PATCH /api/v1/profile`: Update wellness thresholds.
- `POST /api/v1/moods`: Save daily mood and metadata.
- `GET /api/v1/dashboard/summary`: Retrieve AI-aggregated insight JSON.
- `POST /api/v1/ai/chat`: Stream or fetch AI response.

## 11. AI Service Contract Definitions
Request (Forwarded by Spring Boot):
```json
{
  "user_id": "uuid",
  "text_content": "Feeling overwhelmed with finals.",
  "recent_metrics": {"mood": 2, "sleep": 4}
}
```
Response:
```json
{
  "sentiment": "anxious",
  "burnout_risk": 0.85,
  "action": "TRIGGER_BREATHING_EXERCISE",
  "ai_response": "I hear your stress. Let's take a moment..."
}
```

## 12. UI Design System Guide
- **Concept**: "The Digital Sanctuary"
- **Colors**: `#0F172A` (Nigh), `#818CF8` (Iris), `#2DD4BF` (Teal), `#FB7185` (Coral).
- **Design Tokens**: `blur-3xl` for backgrounds, `rounded-3xl` for cards, `border-white/10` for glass effects.

## 13. Main User Journeys
1. **The Check-In**: User logs mood -> Dashboard updates -> AI offers a "Power Up" tip.
2. **The Prediction**: System detects 3 days of low sleep + high stress -> Nudges user to skip non-essential tasks.
3. **The Companion**: User talks to AI -> AI provides grounding exercises based on real-time sentiment.

## 14. Security Design
- **Auth**: Spring Security 6 with stateless JWT filter.
- **Privacy**: End-to-end encryption for journal entries (future).
- **Resilience**: Rate limiting on API endpoints to prevent cost/compute spikes.

## 15. Safety and Ethical Response Design
- **Disclaimer**: Every page includes a "Not a therapist" disclaimer.
- **Detection**: Keyword-based & NLP-based crisis detection.
- **Override**: If crisis detected, standard AI is replaced by emergency contact cards.

## 16. Step-by-step Development Roadmap
1. **Phase 1**: Backend Auth + Docker + Postgres.
2. **Phase 2**: Frontend Dashboard Layout + Tracking Forms.
3. **Phase 3**: FastAPI Sentiment + Scoring Integration.
4. **Phase 4**: Prediction Logic + Intervention Triggers.
5. **Phase 5**: UI Polish + Deployment Scripts.

## 17. Deployment Architecture
- **CI/CD**: GitHub Actions.
- **Hosting**: Backend on Railway/AWS, Frontend on Vercel.
- **Storage**: Managed RDS (PostgreSQL).

## 18. MVP vs Future Roadmap
- **MVP**: Core mood/stress tracking + Basic AI Chat + Simple Dashboard.
- **Future**: Integration with Apple Health/Google Fit, B2B Admin for Schools.

## 19. Suggested Monetization Model
- **B2C**: Subscription ($9.99/mo) for deep analytics and custom companion modes.
- **B2B**: Licensing for schools to provide free access to students (SaaS per-head model).

## 20. Investor-ready Product Summary
NeuroGuardian AI solves the "Mental Health Crash" problem by predicting it before it happens. With a scalable architecture and a specialized AI engine, we are building the first proactive wellness OS for the next generation of digital-first users.
