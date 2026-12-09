# EcoTrack: Software Requirements Specification (SRS)

|                        |                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------- |
| **File**               | `docs/SRS.md`                                                                         |
| **Version**            | **1.0 (baseline)**                                                                    |
| **Date**               | 10 December 2026                                                                      |
| **Status**             | Approved baseline for implementation. Changes only through the process in Section 0.4 |
| **Product**            | EcoTrack, a Smart Environmental Pollution Monitoring and Management System            |
| **Initial region**     | Chennai, India                                                                        |
| **Owner and approver** | The project developer (a beginner, and the final decision-maker)                      |
| **Contributors**       | Claude (drafted v0.1 and v1.0), ChatGPT (reviewed v0.1)                               |

> **Reading guide for a beginner.** You do not need to read this in one sitting. Read Sections 0 to 5 first (what we are building and the decisions made). Come back to the later sections when you reach the matching roadmap phase (Section 16). Tags used throughout: **[DECISION]** a choice that has been made, **[RISK]** something that could hurt the project, **[OPEN]** a question still to answer, **[VERIFY]** a fact that must be checked against current official documentation before it is relied on.

## Contents

- [0. About this document](#0-about-this-document)
- [1. Introduction](#1-introduction)
- [2. Product overview](#2-product-overview)
- [3. Decision register](#3-decision-register)
- [4. MVP definition and scope tiers](#4-mvp-definition-and-scope-tiers)
- [5. Users, roles and permissions](#5-users-roles-and-permissions)
- [6. Technology stack, hosting and supporting libraries](#6-technology-stack-hosting-and-supporting-libraries)
- [7. System architecture](#7-system-architecture)
- [8. Functional requirements](#8-functional-requirements)
- [9. Feature specifications](#9-feature-specifications)
- [10. Non-functional requirements](#10-non-functional-requirements)
- [11. Data model](#11-data-model)
- [12. API requirements](#12-api-requirements)
- [13. Security and privacy requirements](#13-security-and-privacy-requirements)
- [14. Data source plan for Chennai and verification](#14-data-source-plan-for-chennai-and-verification)
- [15. Engineering practices: Git, quality and secrets](#15-engineering-practices-git-quality-and-secrets)
- [16. Phased development roadmap](#16-phased-development-roadmap)
- [17. Risk register](#17-risk-register)
- [18. Open questions](#18-open-questions)
- [19. Glossary](#19-glossary)
- [Appendix A. CPCB National AQI reference](#appendix-a-cpcb-national-aqi-reference)
- [Appendix B. Noise and water reference limits](#appendix-b-noise-and-water-reference-limits)

---

## 0. About this document

### 0.1 Purpose

This SRS defines what EcoTrack must do, for whom, how well, and in what order it will be built. It is the single source of truth for the project. It contains no application code. Version 1.0 incorporates the review of v0.1 by ChatGPT and the developer's decisions listed in Section 3.

### 0.2 Working agreement for AI assistants (ChatGPT and Claude)

This file is shared between ChatGPT and Claude (and any future assistant). Every assistant working on EcoTrack must follow these rules:

1. **This SRS is the source of truth.** If a chat answer conflicts with it, the SRS wins until the developer approves a change.
2. **Never change a decision silently.** Propose the change, explain the trade-off in plain language, and wait for the developer's approval. Update the SRS first, then the code.
3. **The developer is a beginner.** Explain technical choices simply. Prefer the simplest option that meets the requirement. Never add a library, service or pattern without saying why.
4. **Respect phase boundaries.** Work only on the phase the developer says is active (Section 16), in small steps that can each be committed on their own. Do not design or generate features from later phases unless asked.
5. **Cite requirement IDs** (for example `FR-REP-03`) in plans, issues, pull requests and commit messages.
6. **Never request, accept, store or output real secrets** (API keys, passwords, tokens, database connection strings). Use placeholders such as `<SUPABASE_SERVICE_ROLE_KEY>`.
7. **Mark unverified facts with [VERIFY].** Never invent API endpoints, rate limits, prices, thresholds or legal rules. Check current official documentation.
8. **Do not fabricate progress.** Do not invent Git history, commit dates, test results or measurements.
9. **When assistants disagree,** present both options with trade-offs. The developer decides, and the decision is recorded in Section 3 with a date.
10. **Keep simulated data labelled everywhere** (see Section 9.1).

### 0.3 Conventions

**Requirement IDs** look like `FR-REP-03` (functional), `NFR-PERF-01` (non-functional), `SEC-04` (security), `API-02` (API), `DEC-07` (decision). Use them as GitHub issue titles so each task traces back to this document.

**Scope tiers** replace the Must/Should/Could labels used in v0.1:

| Tier    | Meaning                                                       | Roadmap phases |
| ------- | ------------------------------------------------------------- | -------------- |
| **MVP** | Required for the first working release                        | P0 to P4       |
| **V1**  | Needed before a public demo or launch                         | P5 and P8      |
| **ADV** | Advanced, innovative features. Built only after the MVP works | P6 and P7      |
| **FUT** | Optional, after v1.0                                          | None yet       |

**Numeric targets are goals.** Every performance, capacity, availability and AI-accuracy figure in this document is a **goal until it has been tested** (DEC-21). A goal becomes a verified requirement only after the validation described in Section 10 has been run and its result recorded.

### 0.4 Change process

- Edit this file through a pull request whose title starts with `docs:`.
- Update the version table and Section 0.5 in the same pull request.
- Version numbers: **1.0.1** for wording fixes, **1.1** for added or changed requirements, **2.0** for a scope change.

### 0.5 Change log (v0.1 to v1.0)

| Area                      | Change in v1.0                                                                                                                                                                                             |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Priorities                | Must/Should/Could replaced by scope tiers (MVP, V1, ADV, FUT). MVP is now the end of Phase 4 and includes the map and dashboards                                                                           |
| Region and standards      | Chennai, India. Indian National AQI (CPCB) is the air standard. Noise uses the Indian ambient noise limits. Water uses reference limits that are still to be confirmed                                     |
| Data                      | Added a data source register, a `data_sources` table with a separate simulated source, and a mandatory `unit` column on measurements. Real API availability is treated as unverified until a Phase 0 spike |
| Authorities               | Authority accounts are simulated. No official partnership is implied                                                                                                                                       |
| Roles                     | Single admin level. Field officers and admins can verify complaints. Officers see all complaints (no jurisdiction rules)                                                                                   |
| Database access           | Backend connects with a restricted database role, not an owner or service role. All authorisation is checked explicitly in Express. Row Level Security is a safety net                                     |
| Notifications and refresh | In-app notifications only. Periodic automatic refresh (polling) instead of live push                                                                                                                       |
| Hosting                   | Free-tier hosting wherever possible, with documented free-tier limits and mitigations                                                                                                                      |
| Advanced features         | Added specifications for hotspot detection, duplicate complaint detection, the virtual IoT sensor network, AI complaint classification and EcoAssist. Predictive ML is optional and later                  |
| AI                        | Provider is chosen later through a decision gate (DG-1). The AI layer is provider-agnostic                                                                                                                 |
| IDs                       | Reference tables use integer identity keys. Complaints, users and notifications keep UUIDs. High-volume `measurements` uses a bigint key                                                                   |
| Engineering               | Added Git commit rules, secret handling rules and a working agreement for AI assistants                                                                                                                    |
| Roadmap                   | Re-ordered into phases P0 to P8. Smart features without AI (P6) come before AI features (P7)                                                                                                               |

---

## 1. Introduction

### 1.1 Vision

Make pollution visible, reportable and fixable. EcoTrack shows people how polluted the air, water and noise levels are around them, gives them a trackable way to report problems, and gives (simulated) environmental authorities one place to verify, prioritise and resolve those reports. Virtual IoT sensors stand in for real devices today and keep the design ready for real ones.

### 1.2 Scope

**In scope for v1.0**

- Air, water and noise monitoring for Chennai (stations, measurements, CPCB National AQI)
- Citizen reporting with photos and map location (login required)
- Complaint verification, assignment, tracking and resolution
- Interactive pollution map and analytics dashboards with periodic automatic refresh
- Admin panel (single admin level) and simulated field officer accounts
- In-app notifications
- Advanced features, after the MVP: AI complaint classification, pollution hotspot detection, EcoAssist chatbot, virtual IoT sensor network, duplicate complaint detection

**Out of scope for v1.0**

- Native mobile apps (the website is mobile-friendly instead)
- Real IoT hardware and firmware
- Fines, enforcement, payments
- Email, SMS and push notifications
- Languages other than English
- Predictive ML analytics (optional, later)
- Multiple admin levels, regional admins, jurisdiction or ward boundaries
- Any claim of official status or government partnership

### 1.3 Positioning and disclaimer

- **[DECISION] EcoTrack is an independent prototype.** It is not affiliated with, endorsed by or operated by the Central Pollution Control Board (CPCB), the Tamil Nadu Pollution Control Board (TNPCB), the Greater Chennai Corporation or any other government body.
- **Authority accounts are simulated** (DEC-09). Complaint handling by "authorities" is a demonstration workflow.
- **AQI is calculated by EcoTrack** using the publicly documented CPCB National AQI method. It is not an official reading. Official information must come from the authorities.
- Do not use government logos, emblems or official-looking names. Use neutral names such as "EcoTrack Demo Authority".

| ID        | Requirement                                                                                                 | Tier | Phase |
| --------- | ----------------------------------------------------------------------------------------------------------- | ---- | ----- |
| FR-DIS-01 | Every page shows a footer note: independent prototype, not an official source, simulated authority accounts | MVP  | P2    |
| FR-DIS-02 | An About page explains data sources, how AQI is calculated, and what simulated means                        | MVP  | P4    |
| FR-DIS-03 | No page or document uses government logos or emblems                                                        | MVP  | P0    |

---

## 2. Product overview

### 2.1 Problems being solved

| Who                         | Problem today                                                                               | EcoTrack's answer                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Citizens                    | They cannot easily see local pollution levels, and reports disappear without feedback       | A public map plus trackable complaints with visible status                              |
| Authorities (simulated)     | Complaints arrive unstructured, are hard to verify and prioritise, and hotspots stay hidden | A verification queue, structured categories, hotspot and duplicate detection, analytics |
| Students, NGOs, researchers | Data is scattered across portals in different formats                                       | One consistent model with units, sources and labels                                     |

### 2.2 Core user journeys

1. **Report.** A citizen logs in, picks a category, describes the problem, attaches photos, drops a pin, submits, gets a tracking code, and sees the status change. A notification appears in the app when staff act.
2. **Verify and resolve.** An officer opens the queue, checks the report (and any AI suggestion or duplicate hint), verifies or rejects it, claims or is assigned the work, posts updates and resolves it with a note.
3. **Monitor.** Anyone opens the map, filters by air, water or noise, clicks a station, and sees the latest readings with units, the CPCB category, a trend chart and a "Simulated" badge where relevant.
4. **Ask.** A logged-in user asks EcoAssist what an AQI category means or how to report a problem (ADV).

### 2.3 Assumptions and constraints

- One beginner developer, part-time, so simplicity beats cleverness (DEC-23).
- The stack in Section 6 is fixed. Additions are listed with reasons.
- Free-tier hosting wherever possible (DEC-13). Free tiers have limits that are documented in Section 6.3.
- Most citizens use phones, so the design is mobile-first.
- Real data is uncertain. The product must be fully demonstrable with clearly labelled simulated data.

### 2.4 Success measures (goals, untested)

| Measure                                                                        | Goal                                        |
| ------------------------------------------------------------------------------ | ------------------------------------------- |
| MVP end-to-end scenario (Section 4.1) completes without developer intervention | All 10 steps pass                           |
| Median time from complaint submission to verification in the demo              | Tracked, no target set until there is usage |
| Reporter can finish the report form                                            | Under 3 minutes on a phone                  |
| Share of dashboard data labelled with source and unit                          | 100%                                        |

---

## 3. Decision register

All decisions are binding until changed through Section 0.4.

| ID     | Decision                                                                                                                                                                       | Status                    | Plain-language reason                                                      |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- | -------------------------------------------------------------------------- |
| DEC-01 | Monorepo: one GitHub repository containing `client/`, `server/`, `supabase/`, `tools/`, `docs/`                                                                                | Accepted (ChatGPT review) | One place for code and docs, simplest for a solo developer                 |
| DEC-02 | JavaScript technology stack as listed in Section 6.1                                                                                                                           | Accepted (ChatGPT review) | Fewer new concepts to learn. TypeScript can be adopted later file by file  |
| DEC-03 | Supabase Auth for accounts and Supabase Storage for images                                                                                                                     | Accepted (ChatGPT review) | Password security and file storage are risky to build yourself             |
| DEC-04 | PostgreSQL accessed from Express with parameterised SQL through the `pg` library. Schema changes are migration files in Git                                                    | Accepted (ChatGPT review) | SQL is a lasting skill, and parameterised queries stop SQL injection       |
| DEC-05 | Express REST API, versioned at `/api/v1`                                                                                                                                       | Accepted (ChatGPT review) | One place for business rules and permissions                               |
| DEC-06 | Initial region is Chennai, India                                                                                                                                               | Decided                   | Fixes map defaults, data sources and standards                             |
| DEC-07 | Air quality uses the Indian National AQI (CPCB)                                                                                                                                | Decided                   | The official Indian method, so numbers are comparable with CPCB categories |
| DEC-08 | Data comes from public APIs, government datasets and clearly labelled simulated data. API availability must be verified (Section 14)                                           | Decided                   | Real data is uncertain, simulated data keeps the product demonstrable      |
| DEC-09 | Environmental authority accounts are simulated. No official partnership                                                                                                        | Decided                   | Avoids implying government involvement                                     |
| DEC-10 | Login is required to report                                                                                                                                                    | Decided                   | Accountability and spam control                                            |
| DEC-11 | Both field officers and the admin can verify complaints                                                                                                                        | Decided                   | Verified reports are the only ones shown publicly                          |
| DEC-12 | English only at first. UI text is kept in resource files so languages can be added later                                                                                       | Decided                   | Keeps scope small                                                          |
| DEC-13 | Free-tier hosting wherever possible                                                                                                                                            | Decided                   | No running cost. Limits are listed in Section 6.3                          |
| DEC-14 | Single admin level. No super admin or regional admins                                                                                                                          | Decided                   | Simpler permission model                                                   |
| DEC-15 | Notifications are in-app only at first                                                                                                                                         | Decided                   | No email provider or domain setup needed                                   |
| DEC-16 | Periodic automatic refresh (polling) instead of live push                                                                                                                      | Decided                   | Much simpler than WebSockets and works on free tiers                       |
| DEC-17 | AI provider is selected later through decision gate DG-1 (Section 9.9). All AI calls sit behind a provider-neutral `aiService`                                                 | Deferred                  | Avoids early lock-in and cost                                              |
| DEC-18 | `measurements` has a mandatory `unit` column. Simulated data has its own `data_sources` row, and every record can be traced to its source                                      | Decided                   | Prevents unit mix-ups and mixing real with simulated data                  |
| DEC-19 | The backend connects to the database with a restricted role. Authorisation is checked explicitly in Express. Row Level Security blocks Supabase's built-in public roles        | Decided                   | Limits damage if the API has a bug or a credential leaks                   |
| DEC-20 | Innovative features: AI complaint classification, hotspot detection, EcoAssist, virtual IoT sensor network, duplicate complaint detection. Predictive ML is optional and later | Decided                   | Differentiators, but built only after the MVP                              |
| DEC-21 | Performance and AI-accuracy figures are goals until tested                                                                                                                     | Decided                   | Honest engineering                                                         |
| DEC-22 | Commit genuine, incremental work from the first setup step. Never commit secrets                                                                                               | Decided                   | Real history, safe repository                                              |
| DEC-23 | A working MVP comes before any advanced feature                                                                                                                                | Decided                   | Beginner-friendly, reduces the risk of stalling                            |
| DEC-24 | Locations are `latitude` and `longitude` number columns. PostGIS is an optional later upgrade                                                                                  | Carried from v0.1         | Easier to learn, enough for pins and bounding-box queries                  |
| DEC-25 | Roles are stored in a `profiles` table that only the server can change, never in user-editable Supabase metadata                                                               | Carried from v0.1         | Prevents self-promotion to admin                                           |
| DEC-26 | Images upload through Express (checked, resized, stripped of GPS metadata) into a private Supabase Storage bucket and are served through short-lived signed links              | Carried from v0.1         | Server-side validation and privacy                                         |
| DEC-27 | The Supabase service-role key is used only by the server, only for Auth admin and Storage operations, never for database queries                                               | New                       | Keeps the most powerful key as narrow as possible                          |

---

## 4. MVP definition and scope tiers

### 4.1 The MVP is done when this scenario works end to end

1. A visitor registers, verifies their email and logs in as a citizen.
2. The public map shows at least 5 stations (real or simulated) coloured by CPCB AQI category, with "Simulated" badges where applicable.
3. A station page shows the latest readings with units, the AQI and its category, and a 24-hour chart. Noise and water stations show readings compared with reference limits.
4. The citizen submits a complaint with a category, description, photo and pin, and receives a tracking code.
5. A simulated field officer logs in, verifies the complaint, claims it and moves it through the workflow to Resolved with a note.
6. The citizen sees the timeline and an in-app notification for each change.
7. An admin manages users, stations and complaint categories.
8. Dashboards show trends and complaint statistics, and refresh automatically every 60 seconds or less.
9. The public map shows only verified complaints, with approximate locations.
10. Permission tests pass, no secrets are in the repository, and the app runs on free-tier hosting.

### 4.2 Deliberately not in the MVP

AI classification, EcoAssist, hotspot detection, duplicate detection, the virtual sensor network (the MVP uses a one-off seed script for simulated data), scheduled imports from external APIs, threshold alerts, CSV exports, audit log viewer, admin multi-factor authentication, Google sign-in, account deletion screens, heatmaps, PostGIS, predictive analytics.

### 4.3 Feature tiers at a glance

| Feature                                                                                                         | Tier | Phase |
| --------------------------------------------------------------------------------------------------------------- | ---- | ----- |
| Accounts, roles, simulated authority accounts                                                                   | MVP  | P1    |
| Stations, measurements with units, CPCB AQI, noise and water reference labelling, seeded simulated data         | MVP  | P2    |
| Citizen reporting, verification, complaint workflow, in-app notifications                                       | MVP  | P3    |
| Public map, dashboards, periodic refresh, About and disclaimer pages                                            | MVP  | P4    |
| Scheduled import of verified public data, threshold alerts, CSV export, audit log viewer, response-time targets | V1   | P5    |
| Virtual IoT sensor network                                                                                      | ADV  | P6    |
| Pollution hotspot detection                                                                                     | ADV  | P6    |
| Duplicate complaint detection (rules first)                                                                     | ADV  | P6    |
| AI complaint classification                                                                                     | ADV  | P7    |
| EcoAssist chatbot                                                                                               | ADV  | P7    |
| Security review, accessibility pass, performance tests, backups, launch checklist                               | V1   | P8    |
| Predictive ML analytics, real IoT hardware, Tamil, email or SMS notifications, PostGIS                          | FUT  | None  |

---

## 5. Users, roles and permissions

| Role           | Who they are                      | Main goals                                                                          |
| -------------- | --------------------------------- | ----------------------------------------------------------------------------------- |
| Guest          | Anyone not logged in              | Browse the map, dashboards and About pages                                          |
| Citizen        | Registered member of the public   | Report pollution, track own complaints, use EcoAssist                               |
| Field Officer  | Simulated authority staff         | Verify complaints, claim and resolve them, enter manual readings                    |
| Admin          | The single administrator level    | Manage users, stations, categories and standards; assign complaints; see audit logs |
| Virtual Sensor | System actor with its own API key | Send simulated readings through the ingestion endpoint (ADV)                        |
| System/AI      | Backend automated actor           | Import data, detect hotspots and duplicates, classify complaints                    |

**Permission matrix** (✔ allowed, ✘ not allowed, ◐ limited as explained)

| Capability                                                               | Guest | Citizen  | Officer                            | Admin |
| ------------------------------------------------------------------------ | ----- | -------- | ---------------------------------- | ----- |
| View public map, readings, dashboards, verified complaints               | ✔     | ✔        | ✔                                  | ✔     |
| Submit a complaint                                                       | ✘     | ✔        | ✔                                  | ✔     |
| View own complaints                                                      | ✘     | ✔        | ✔                                  | ✔     |
| View all complaints (including unverified)                               | ✘     | ✘        | ✔                                  | ✔     |
| Verify, reject or mark a complaint as duplicate                          | ✘     | ✘        | ✔                                  | ✔     |
| Claim an unassigned verified complaint                                   | ✘     | ✘        | ✔                                  | ✔     |
| Assign or reassign complaints                                            | ✘     | ✘        | ✘                                  | ✔     |
| Change status of a complaint                                             | ✘     | ✘        | ◐ only complaints assigned to them | ✔     |
| Accept or override AI classification, confirm or dismiss duplicate hints | ✘     | ✘        | ✔                                  | ✔     |
| Dismiss or annotate a detected hotspot                                   | ✘     | ✘        | ✔                                  | ✔     |
| Enter or import manual readings                                          | ✘     | ✘        | ✔                                  | ✔     |
| Manage stations, parameters, standards, categories                       | ✘     | ✘        | ✘                                  | ✔     |
| Manage users and roles                                                   | ✘     | ✘        | ✘                                  | ✔     |
| See reporter name                                                        | ✘     | own only | ✔                                  | ✔     |
| See reporter email                                                       | ✘     | own only | ✘                                  | ✔     |
| View audit logs, system settings                                         | ✘     | ✘        | ✘                                  | ✔     |
| Use EcoAssist                                                            | ✘     | ✔        | ✔                                  | ✔     |
| Export data as CSV                                                       | ✘     | ✘        | ✔                                  | ✔     |

**Account rules**

| ID         | Requirement                                                                                                                                                        | Tier | Phase |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- | ----- |
| FR-ROLE-01 | New registrations are always `citizen`. Only an admin can change a role, through the API, and the change is audited                                                | MVP  | P1    |
| FR-ROLE-02 | The system refuses to deactivate or demote the last active admin                                                                                                   | MVP  | P1    |
| FR-ROLE-03 | The first admin is created once by a documented manual step (Supabase dashboard plus one SQL statement). There is no public admin sign-up and no credential in Git | MVP  | P1    |
| FR-ROLE-04 | Simulated authority accounts are flagged in `profiles` and shown as "Demo Authority" in the interface                                                              | MVP  | P1    |
| FR-ROLE-05 | Demo account credentials are shared out of band (not in Git, issues or chats with AI assistants)                                                                   | MVP  | P1    |
| FR-ROLE-06 | Officers have no area or jurisdiction restrictions in v1.0, because EcoTrack has no real jurisdiction data                                                         | MVP  | P3    |

---

## 6. Technology stack, hosting and supporting libraries

### 6.1 The specified stack (unchanged, accepted in review)

| Tool                            | Job in EcoTrack                                       | Notes for a beginner                                                              |
| ------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------- |
| React.js with Vite              | The browser interface, built from reusable components | Vite is the current standard build tool. Create React App is no longer maintained |
| JavaScript                      | Language for client and server                        | One language everywhere. ESLint and JSDoc comments catch mistakes early           |
| Tailwind CSS                    | Styling                                               | Quick responsive layouts                                                          |
| Node.js (LTS) and Express.js    | REST API holding all business rules                   | Express enforces no structure, so Section 7.4 defines one                         |
| PostgreSQL (hosted by Supabase) | Main database                                         | Relational data fits perfectly                                                    |
| Supabase Auth                   | Sign-up, login, password reset, tokens                | We never store passwords ourselves                                                |
| Supabase Storage                | Complaint and resolution photos                       | Private bucket, signed links                                                      |
| Leaflet                         | Interactive map                                       | Free, lightweight, plugins for clustering and heatmaps                            |
| Recharts                        | Charts                                                | Built for React, enough for line, bar and area charts                             |
| Git and GitHub                  | Version control, reviews, CI                          | Rules in Section 15                                                               |

### 6.2 Supporting libraries (adopt only when the phase needs them)

None of these replaces anything in Section 6.1. Add each one in the phase where it is first used, and explain it in the pull request.

| Library                                  | Why                                                                                          | First needed           |
| ---------------------------------------- | -------------------------------------------------------------------------------------------- | ---------------------- |
| react-router                             | Page navigation in the React app                                                             | P0                     |
| @supabase/supabase-js                    | Login in the browser. Token verification, Auth admin and Storage on the server               | P1                     |
| pg (node-postgres)                       | Runs parameterised SQL (DEC-04)                                                              | P0                     |
| Zod                                      | Validates every request body and query string                                                | P1                     |
| helmet, cors, express-rate-limit         | Security headers, cross-origin rules, request throttling                                     | P1                     |
| ESLint, Prettier                         | Consistent code, early error catching                                                        | P0                     |
| Vitest, React Testing Library, Supertest | Automated tests for client and API                                                           | P1                     |
| pino                                     | Structured logging                                                                           | P1                     |
| TanStack Query                           | Fetching, caching and periodic refetching of server data in React (used for polling, DEC-16) | P2                     |
| react-leaflet, leaflet.markercluster     | Leaflet inside React, marker clustering                                                      | P3                     |
| multer and sharp                         | Receive uploads, resize images, strip EXIF GPS data                                          | P3                     |
| leaflet.heat                             | Heatmap layer                                                                                | P8 or later (optional) |
| An AI provider SDK                       | Chosen at decision gate DG-1                                                                 | P7                     |

### 6.3 Free-tier hosting plan (DEC-13)

Facts below were taken from the vendors' public pages on 10 December 2026. **[VERIFY]** them again before relying on them, because free plans change.

| Component                  | Candidate                                                                           | Free-tier facts that matter                                                                                                                                                       | Mitigation                                                                                                                                                                                                                    |
| -------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database, Auth, Storage    | Supabase free plan                                                                  | 500 MB database, 1 GB file storage, 5 GB egress, 50,000 monthly active users, 2 active projects. Projects pause after 1 week of inactivity. No automatic backups on the free plan | Data-retention rules (NFR-CAP-01). Scheduled `pg_dump` backups to a private location. A weekly activity ping. Accept that the first request after a pause is slow                                                             |
| API server (Express)       | Render free web service                                                             | Spins down after 15 minutes without traffic, and takes up to about a minute to wake. 750 free instance hours per month. Ephemeral filesystem. May restart at any time             | Show a "waking up the server" state in the UI. Never store files on the server disk. Do not rely on in-process timers (Section 7.5). Do **not** use Render's free Postgres, which expires after 30 days. Use Supabase instead |
| Frontend                   | A free static host such as Vercel, Netlify, Cloudflare Pages or Render static sites | Free static hosting is offered by several providers                                                                                                                               | Pick one in P0 and record it in the decision register                                                                                                                                                                         |
| Scheduled jobs             | GitHub Actions schedules and/or Supabase `pg_cron`                                  | Actions has monthly free minutes that depend on repository visibility. `pg_cron` availability on the free plan must be checked                                                    | Decision in P5 (Section 7.5)                                                                                                                                                                                                  |
| CAPTCHA                    | Cloudflare Turnstile or similar                                                     | Free CAPTCHA options exist                                                                                                                                                        | Choose in P3                                                                                                                                                                                                                  |
| Map tiles                  | A tile provider with a free tier                                                    | The public OpenStreetMap tile servers have a usage policy that discourages heavy or commercial use                                                                                | Use a provider free tier or OpenStreetMap for development only, with attribution. Decide in P4                                                                                                                                |
| Geocoding (address search) | A provider with a free tier                                                         | The public Nominatim service has strict limits                                                                                                                                    | Keep address search optional. Decide in P3                                                                                                                                                                                    |
| AI provider                | Chosen at DG-1                                                                      | Many providers have free or low-cost tiers with rate limits                                                                                                                       | Quotas, a spending cap and a fallback mode (Section 9.9)                                                                                                                                                                      |

**[RISK]** A free tier can disappear or change. Keep the code portable: standard SQL, migrations in Git, and thin wrappers around Auth and Storage calls.

---

## 7. System architecture

### 7.1 Overview

```mermaid
flowchart LR
    subgraph Browser
        SPA["React app<br/>Vite, Tailwind, Leaflet, Recharts"]
    end
    subgraph Hosting["Free-tier hosting"]
        API["Express REST API<br/>/api/v1"]
        JOBS["Scheduled jobs<br/>import, AQI, hotspots, retention"]
    end
    subgraph Supabase
        AUTH["Supabase Auth"]
        DB[("PostgreSQL<br/>restricted role ecotrack_api")]
        STORE["Storage<br/>private bucket"]
    end
    subgraph External
        PUB["Public APIs and government datasets<br/>unverified, see Section 14"]
        LLM["AI provider<br/>chosen later, DG-1"]
        TILES["Map tile provider"]
    end
    VS["Virtual sensor simulator<br/>tools/virtual-sensors"]
    SPA -->|"login only"| AUTH
    SPA -->|"HTTPS and Bearer token"| API
    SPA --> TILES
    API -->|"verify token"| AUTH
    API -->|"parameterised SQL"| DB
    API -->|"uploads and signed links"| STORE
    API --> LLM
    JOBS --> DB
    JOBS --> PUB
    VS -->|"device API key"| API
```

### 7.2 Layers

| Layer        | Component                                           | Responsibility                                                                 |
| ------------ | --------------------------------------------------- | ------------------------------------------------------------------------------ |
| Presentation | React app                                           | Screens, forms, maps, charts. No business rules                                |
| API          | Express                                             | Checks identity, enforces permissions, validates input, applies business rules |
| Data         | PostgreSQL (Supabase)                               | System of record. Accessed only by the restricted role `ecotrack_api`          |
| Identity     | Supabase Auth                                       | Accounts, sessions, tokens                                                     |
| Files        | Supabase Storage                                    | Complaint and resolution images (private bucket)                               |
| Jobs         | Scheduled tasks                                     | Imports, AQI snapshots, aggregates, retention, hotspot detection               |
| Integrations | Public data APIs, AI provider, map tiles, geocoding | Called from the server (tiles are loaded by the browser)                       |
| Simulation   | Virtual sensor simulator                            | Posts simulated readings the same way a real device would (ADV)                |

### 7.3 Request flow: submitting a complaint

1. The citizen signs in through Supabase Auth and receives a signed token (a JWT).
2. The browser sends the form and photos to Express with `Authorization: Bearer <token>`.
3. Middleware verifies the token and loads the user's role from `profiles`.
4. Zod validates the fields. multer and sharp check each image, strip metadata and resize it.
5. A policy function confirms this user may create a complaint (explicit authorisation check, SEC-03).
6. Images go to the private bucket. The complaint row is inserted with status `submitted`, a tracking code and a first status-history row.
7. (ADV) A duplicate scan runs, then an AI classification is queued. If either fails, the complaint simply waits for manual review.
8. The API replies with the tracking code. Staff see the complaint in the verification queue. Notifications are created when status changes.

### 7.4 Code organisation

**Repository layout (monorepo, DEC-01)**

```
ecotrack/
├── client/                    React app (Vite)
│   ├── src/
│   │   ├── features/          complaints, map, dashboard, admin, assistant
│   │   ├── components/        shared UI pieces
│   │   ├── hooks/
│   │   ├── locales/en.json    all UI text (ready for more languages)
│   │   └── lib/api.js         the only place that calls the backend
│   └── .env.example
├── server/                    Express API
│   ├── src/
│   │   ├── routes/            URL definitions only
│   │   ├── controllers/       read request, call a service, send response
│   │   ├── services/          business rules (lifecycle, AQI, AI, duplicates)
│   │   ├── policies/          explicit authorisation checks
│   │   ├── db/                SQL queries
│   │   ├── middleware/        auth, roles, validation, rate limit, errors
│   │   ├── validators/        Zod schemas
│   │   ├── jobs/              scheduled job handlers
│   │   └── config/            environment loading
│   └── .env.example
├── supabase/migrations/       numbered SQL files (schema, roles, grants, seed standards)
├── tools/virtual-sensors/     simulator (ADV)
├── docs/                      SRS.md, data-source-spike.md, validation/
├── .github/workflows/         automated checks
├── .gitignore
└── README.md
```

**Backend rule:** route, then controller, then service, then database. Each layer talks only to the next one. Authorisation lives in `policies/` and is called from controllers or services, never skipped.

**Frontend rule:** organised by feature. Components never call `fetch` directly. They use `lib/api.js` and TanStack Query hooks.

### 7.5 Periodic refresh (DEC-16)

| ID        | Requirement                                                                                                                | Tier | Phase |
| --------- | -------------------------------------------------------------------------------------------------------------------------- | ---- | ----- |
| FR-REF-01 | The map and dashboards refetch every 60 seconds by default (configurable through `VITE_REFRESH_INTERVAL_MS`)               | MVP  | P4    |
| FR-REF-02 | Refreshing pauses while the browser tab is hidden and resumes when it is visible again                                     | MVP  | P4    |
| FR-REF-03 | The notification badge refreshes every 60 seconds. An open complaint page and the staff queue refresh every 30 seconds     | MVP  | P3    |
| FR-REF-04 | Every data view shows "Data as of <time>" and the data source, so users can tell source freshness from page refresh        | MVP  | P4    |
| FR-REF-05 | Read endpoints send `Cache-Control` and `ETag` headers so unchanged data costs almost nothing                              | V1   | P5    |
| FR-REF-06 | If the server is asleep or unreachable, the interface shows a clear "reconnecting" state and keeps the last data on screen | MVP  | P4    |

Source data may update only hourly, so polling faster than the source is a courtesy to the user interface, not a data improvement.

### 7.6 Scheduled jobs

| Job                    | Purpose                                                     | Default schedule               | Tier | Phase                               |
| ---------------------- | ----------------------------------------------------------- | ------------------------------ | ---- | ----------------------------------- |
| AQI snapshot           | Compute CPCB AQI per air station                            | Hourly                         | MVP  | P2 (manual trigger), P5 (scheduled) |
| Daily aggregates       | Fill `daily_aggregates` for fast charts                     | Nightly                        | V1   | P5                                  |
| Retention purge        | Delete expired raw simulated and real readings (NFR-CAP-01) | Nightly                        | V1   | P5                                  |
| Public data import     | Pull verified public data (Section 14)                      | Hourly or as the source allows | V1   | P5                                  |
| Virtual sensor posting | Simulated readings via the ingestion endpoint               | Every 15 minutes               | ADV  | P6                                  |
| Hotspot detection      | Update the `hotspots` table                                 | Hourly                         | ADV  | P6                                  |
| AI retry sweeper       | Retry failed or pending AI classifications                  | Every 10 minutes               | ADV  | P7                                  |

**[DECISION] Scheduler approach (provisional, final in P5).** Free API hosts sleep, so timers inside the Express process are unreliable. Options: (a) GitHub Actions scheduled workflows that call a protected endpoint `POST /internal/jobs/:name` using a shared job secret, (b) Supabase `pg_cron` for pure-SQL jobs **[VERIFY free-plan availability]**, (c) an external cron or uptime service **[VERIFY]**. Rules for every job: idempotent (safe to run twice), protected by the job secret, rate-limited, and logged.

### 7.7 Configuration and secrets

| Variable                                                             | Used by                   | Secret?                      |
| -------------------------------------------------------------------- | ------------------------- | ---------------------------- |
| `SUPABASE_URL`                                                       | server and client         | No                           |
| `SUPABASE_ANON_KEY`                                                  | client (public by design) | No, but treat as semi-public |
| `SUPABASE_SERVICE_ROLE_KEY`                                          | server only               | **Yes**                      |
| `DATABASE_URL` (restricted role `ecotrack_api`, pooler connection)   | server only               | **Yes**                      |
| `CORS_ALLOWED_ORIGINS`                                               | server                    | No                           |
| `JOB_SECRET`                                                         | server and scheduler      | **Yes**                      |
| `DATA_GOV_IN_API_KEY`, `OPENAQ_API_KEY`                              | server, jobs              | **Yes**                      |
| `AI_PROVIDER`, `AI_API_KEY`, `AI_MONTHLY_BUDGET`                     | server                    | `AI_API_KEY` is **Yes**      |
| `VITE_API_BASE_URL`, `VITE_REFRESH_INTERVAL_MS`, `VITE_MAP_TILE_URL` | client                    | No                           |

Everything prefixed `VITE_` is bundled into the public website. **Never put a secret in a `VITE_` variable.** Only `.env.example` files (names only, no values) are committed.
