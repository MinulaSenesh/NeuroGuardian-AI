<div align="center">
  
# 🧠 NeuroGuardian AI
**An Enterprise-Grade, Predictive Mental Wellness Operating System.**

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.x-6DB33F?logo=spring)](https://spring.io/projects/spring-boot)
[![Capacitor](https://img.shields.io/badge/Capacitor-Android_APK-119EFF?logo=capacitor)](https://capacitorjs.com/)
[![Ollama](https://img.shields.io/badge/Local_AI-Ollama_Llama_3.2-white?logo=ollama)](https://ollama.ai/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon_DB-336791?logo=postgresql)](https://neon.tech/)

NeuroGuardian AI moves beyond static symptom tracking by monitoring behavioral patterns, emotional signals, and physiological trends to proactively predict burnout and stress escalation before they manifest. It acts as an ambient, emotionally intelligent companion.

---
</div>

## ✨ Core Features

- 🔮 **Predictive Resilience**: AI-driven burnout and stress escalation forecasting using longitudinal data analysis.
- 🧘 **Smart Interventions**: Automated, contextual nudges for cyclic breathing, journaling, and physiological breaks.
- 💬 **Context-Aware AI Companion**: A secure, local LLM (Ollama) agent offering "Soft Nudge" interventions and grounding exercises.
- 📊 **Holistic Wellness Dashboard**: Unified timeline of mood, sleep, energy, stress, and habits with zero-shift loading architecture.
- 🔒 **Privacy-First Architecture**: End-to-end encrypted journaling and local-first AI processing ensure maximum user data sovereignty.
- 📱 **Mobile-Native Experience**: Built on a modern "Glassmorphism 2.0" design framework with strict UI spatial rules and Capacitor-powered Android APK integration.

## 🏗️ System Architecture

NeuroGuardian AI operates on a **Modular Monolith** pattern alongside a distributed AI sidecar, designed to seamlessly scale from a personal utility to B2B enterprise deployments.

### 🌐 Frontend (The Interface)
- **Framework**: Next.js 14 (App Router) + React 19 
- **Language**: Strict TypeScript
- **Styling**: Tailwind CSS v4, Framer Motion (bespoke micro-animations)
- **State Management**: Zustand
- **Mobile**: Capacitor JS for bridging native Android biometric and push-notification APIs.

### ⚙️ Backend (The Core)
- **Framework**: Java Spring Boot 3.x
- **Database**: PostgreSQL (Hosted on Neon) + Spring Data JPA / Hibernate
- **Security**: Stateless JWT Authentication, Spring Security 6, Attribute-Level Encryption
- **Real-time**: Spring WebSockets (STOMP) for live analytical broadcasting and AI chat streaming.
- **Scheduling**: Automated, cron-based Push Notification triggers for daily check-ins.

### 🧠 Intelligence Layer
- **Engine**: Local/Hosted Ollama cluster running Llama 3.2.
- **Capabilities**: Asynchronous context-handling, sentiment extraction, and crisis-detection override architecture.

## 🚀 Deployment Strategy

- **Frontend Hosting**: Vercel (Edge Network)
- **Backend Hosting**: Azure App Service / Heroku
- **Database**: Neon (Serverless Postgres)

## 🛠️ Local Development Guide

### 1. Backend Setup
Ensure you have **Java 21+** and **Maven** installed.
```bash
cd backend
# Populate your application.yml with your Neon PostgeSQL URL & JWT Secret
mvn clean install
mvn spring-boot:run
```
*The server will start on `http://localhost:8080`.*

### 2. Frontend Setup
Ensure you have **Node 20+** installed.
```bash
cd frontend
npm install
npm run dev
```
*The web app will be available on `http://localhost:3000`.*

### 3. Android APK Compilation
To build the Capacitor Android app:
```bash
cd frontend
npm run build
npx cap sync android
```
Open the `android` folder in **Android Studio** and click **Build > Build Bundle(s) / APK(s)**.

---

<div align="center">
  <i>"NeuroGuardian AI prevents the Mental Health Crash by predicting it before it happens."</i>
</div>
