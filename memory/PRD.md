# Servis Celularesh Muça - PRD

## Problem Statement
Web aplikacion për Servis Celularesh Muça - servis për riparim celularësh me funksionalitete:
- Xhirot ditore (shitjet e ditës me çmim si shënime)
- Sistem login (admin/servisi11@S)
- Menaxhim inventari
- Menaxhim klientësh/porosive për riparim
- Raporte financiare

## User Personas
- **Pronari/Administratori**: Menaxhon biznesin, sheh raporte, kontrollon inventarin
- **Stafi i servisit**: Regjistron shitje ditore, krijon porosi riparimi

## Core Requirements (Static)
1. Autentifikimi i sigurt me JWT
2. Regjistrimi i shitjeve ditore me kategori
3. Menaxhimi i inventarit me çmime blerje/shitje
4. Menaxhimi i klientëve
5. Ndjekja e riparimeve me statuse
6. Raporte dhe statistika financiare

## What's Been Implemented (January 2025)
- [x] Login page me split-screen design profesional
- [x] Dashboard me statistika real-time dhe grafikë
- [x] Xhirot Ditore - CRUD për shitje me kategori
- [x] Inventari - menaxhim produktesh me çmime
- [x] Klientët - regjistrimi dhe kërkimi
- [x] Riparimet - krijimi dhe ndjekja me statuse
- [x] Raportet - analiza financiare me grafikë
- [x] Dark theme profesional
- [x] Albanian language interface
- [x] Responsive design

## Technology Stack
- Frontend: React + Tailwind CSS + Shadcn/UI
- Backend: FastAPI + MongoDB
- Auth: JWT

## Prioritized Backlog
### P0 (Critical) - Completed
- Authentication system ✅
- Daily sales tracking ✅
- Basic inventory ✅

### P1 (High Priority) - Future
- Export raporte në PDF/Excel
- Printim faturash
- Backup automatik

### P2 (Medium Priority) - Future
- SMS/Email notifikime për klientët
- Integrimi me kontabilitet
- Multi-user me role të ndryshme

## Next Tasks
1. Shto export raporte në Excel
2. Printim kuponash për klientët
3. Dashboard analytics me më shumë detaje
