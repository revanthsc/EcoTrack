# EcoTrack: Software Requirements Specification (SRS)

|                        |                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------- |
| **File**               | `docs/SRS.md`                                                                         |
| **Version**            | **1.1**                                                                               |
| **Date**               | 14 December 2026                                                                      |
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

### 0.6 Change log (v1.0 to v1.1)

| Area                  | Change in v1.1                                                                                                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hosting               | Hosting platforms recorded as DEC-28 (resolves DG-2, refines DEC-13). Section 6.3 updated. New Section 6.4 with justification, verified limits, assumptions, risks and requirements NFR-HOST-01 to NFR-HOST-17 |
| Environment variables | The client API variable is named `VITE_API_URL` in Section 7.7, matching the implementation; the server CORS variable is `CLIENT_URL`                                                                          |
| Risks and questions   | R-07 updated, R-23 and R-24 added, OQ-01 moved to the new Section 18.3                                                                                              |
| Roadmap               | DG-2 marked decided. The P0 description points to DEC-28                                                                                                             |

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
| DEC-28 | Hosting platforms (resolves DG-2, refines DEC-13): frontend on Vercel Hobby, API on a Render free web service, database, Auth and Storage on the Supabase free plan, code on GitHub, automated checks on GitHub Actions. Hosting does not change the architecture rules of DEC-05, DEC-19, DEC-26 and DEC-27 | Decided | All of them have free plans, work with the existing stack without code changes, and keep running cost at zero. Limits, risks and mitigations are in Sections 6.3 and 6.4 |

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

Hosting platforms were fixed in DEC-28 (12 December 2026). Facts marked **Verified** were read from the vendors' official pages on that date. Everything marked **[VERIFY]** is an assumption that must be confirmed against current official documentation before it is relied on, because free plans change. Justification, assumptions and requirements are in Section 6.4.

| Component                  | Platform or candidate                                                                           | Free-tier facts that matter                                                                                                                                                       | Mitigation                                                                                                                                                                                                                    |
| -------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend (React app) | **Vercel Hobby** (DEC-28) | Free for non-commercial personal use only. Vercel may change or end the Hobby plan | Keep the build portable (static `dist/` output, no Vercel-specific features). Re-check eligibility if the project's purpose changes (OQ-13). Section 6.4 |
| API server (Express) | **Render free web service** (DEC-28) | Spins down after 15 minutes without traffic and takes about a minute to wake. 750 free instance hours per month. Ephemeral filesystem. May restart at any time | Show a "waking up the server" state (FR-REF-06). Never store files on the server disk. Do not rely on in-process timers (Section 7.6). Do **not** use Render's free Postgres, which expires after 30 days. Use Supabase instead |
| Database, Auth, Storage | **Supabase free plan** (DEC-28) | 500 MB database, 1 GB file storage, 5 GB egress, 50,000 monthly active users, 2 active projects. Projects pause after 1 week of inactivity. No automatic backups | Retention rules (NFR-CAP-01). Manual `pg_dump` backups (NFR-REL-01, NFR-HOST-12). Regular activity check (NFR-HOST-13). Pooler connection (NFR-HOST-09) |
| Source control and CI | **GitHub and GitHub Actions** (DEC-28) | Standard GitHub-hosted runner minutes are free for public repositories. A private repository gets a monthly allowance instead | Keep workflows short. If the repository ever becomes private, watch the allowance |
| Scheduled jobs             | GitHub Actions schedules and/or Supabase `pg_cron`                                  | Actions has monthly free minutes that depend on repository visibility. `pg_cron` availability on the free plan must be checked                                                    | Decision in P5 (Section 7.6)                                                                                                                                                                                                  |
| CAPTCHA                    | Cloudflare Turnstile or similar                                                     | Free CAPTCHA options exist                                                                                                                                                        | Choose in P3                                                                                                                                                                                                                  |
| Map tiles                  | A tile provider with a free tier                                                    | The public OpenStreetMap tile servers have a usage policy that discourages heavy or commercial use                                                                                | Use a provider free tier or OpenStreetMap for development only, with attribution. Decide in P4                                                                                                                                |
| Geocoding (address search) | A provider with a free tier                                                         | The public Nominatim service has strict limits                                                                                                                                    | Keep address search optional. Decide in P3                                                                                                                                                                                    |
| AI provider                | Chosen at DG-1                                                                      | Many providers have free or low-cost tiers with rate limits                                                                                                                       | Quotas, a spending cap and a fallback mode (Section 9.9)                                                                                                                                                                      |

**[RISK]** A free tier can disappear or change. Keep the code portable: standard SQL, migrations in Git, and thin wrappers around Auth and Storage calls.

### 6.4 Hosting decision record (DEC-28)

**[DECISION]** On 12 December 2026 the hosting platforms were fixed. This resolves decision gate DG-2 and turns DEC-13 ("free-tier hosting wherever possible") into named platforms.

| Layer                  | Platform                                  |
| ---------------------- | ----------------------------------------- |
| Frontend (React app)   | Vercel Hobby plan                         |
| API server (Express)   | Render free web service                   |
| Database               | Supabase PostgreSQL, free plan            |
| Authentication         | Supabase Auth                             |
| File storage           | Supabase Storage (private bucket)         |
| Source control         | GitHub                                    |
| Continuous integration | GitHub Actions                            |

**Hosting decides where things run, not how they are built.** These architecture rules are unchanged by DEC-28:

| Rule that must not change                                                                                                  | Defined in                   |
| -------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| All application data goes through the Express API. The browser uses Supabase only for login                                | DEC-05, Sections 7.1 to 7.3  |
| Express connects to PostgreSQL only as the restricted role `ecotrack_api`. The owner role and the service-role key are never used for application queries | DEC-19, DEC-27, SEC-04, Section 11.5 |
| Row Level Security is enabled on every table, and `anon` and `authenticated` have no privileges on EcoTrack tables         | DEC-19, Section 11.5         |
| Authorisation is checked explicitly in Express                                                                             | SEC-03                       |
| Images go through Express into a private bucket and are served by short-lived signed links                                 | DEC-26, SEC-08               |
| Secrets are never in Git or in `VITE_` variables                                                                           | SEC-09, Section 7.7          |

**Why these platforms**

| Platform | Justification | Watch out for |
| --- | --- | --- |
| Vercel Hobby | Free. Serves the static output of the Vite build, so the React app needs no changes. Supports Node.js 24 for builds. Deploys from GitHub | Hobby is for non-commercial personal use only. Not used for the API, because running Express on Vercel would change the architecture (serverless functions, database connections, file uploads) |
| Render free web service | Free. Runs the existing Express app as a normal long-running Node.js server, so the `pg` connection pool, upload handling and CORS work as designed with no code changes. Gives the API a public HTTPS address | Sleeps when idle, ephemeral disk, 750 free hours per month |
| Supabase free plan | Already chosen in DEC-03 and DEC-04. One project provides PostgreSQL, Auth and Storage. Supports custom roles and RLS, and offers an IPv4-compatible pooler | Pauses when inactive, no automatic backups, 500 MB database, 1 GB files |
| GitHub | Already chosen in DEC-01 and DEC-22 | A public repository exposes everything committed, so SEC-09 matters |
| GitHub Actions | Already running the frontend and backend checks. Free runner minutes for public repositories | Scheduled workflows can be delayed **[VERIFY]**. Runners are IPv4-only, so they must reach the database through the pooler |

**Verified platform facts** (read from official pages on 12 December 2026)

| Platform | Verified fact | Official page |
| --- | --- | --- |
| Vercel | The Hobby plan is restricted to non-commercial personal use | Vercel fair use guidelines, Hobby plan page |
| Vercel | Vercel may change or end the Hobby plan and may terminate Hobby projects without notice | Vercel Terms of Service |
| Vercel | The Terms say content on Hobby plans may be used to train AI models. EcoTrack therefore puts only public code and public settings on Vercel | Vercel Terms of Service |
| Vercel | Node.js 24.x is a supported version and can be set with `engines.node` in `package.json` or in project settings | Vercel supported Node.js versions |
| Render | A free web service spins down after 15 minutes without inbound traffic and takes about one minute to start again. Browsers see a loading page meanwhile | Render free instances, Render FAQ |
| Render | Each workspace gets 750 free instance hours per month. One service kept awake around the clock uses nearly all of them, and two would exceed them. When the hours run out, free web services are suspended until the next month | Render free instances, Render cold-start article |
| Render | The filesystem is ephemeral (lost on restart, redeploy and spin-down), and Render may restart a free service at any time | Render free instances |
| Render | Free Render Postgres databases expire after 30 days (EcoTrack does not use them) | Render free instances |
| Render | The default Node.js version for services created from 21 October 2026 is 24.x, and the `NODE_VERSION` variable overrides it | Render Node.js version page |
| Supabase | Free plan: 500 MB database, 1 GB file storage, 5 GB egress, 50,000 monthly active users, 2 active projects | Supabase pricing |
| Supabase | Free projects pause after 1 week of inactivity | Supabase pricing |
| Supabase | Automatic backups and point-in-time recovery are not included in the free plan | Supabase pricing |
| Supabase | The direct database connection uses IPv6 on the free plan. The shared pooler is IPv4-compatible on every plan, and session mode (port 5432) suits persistent backends | Supabase connection documentation |
| Supabase | Through the shared pooler, a custom role connects with the user name `[ROLE].[PROJECT-REF]` | Supabase connection strings reference |
| Supabase | Auth builds email links from the Site URL and checks redirect addresses against the Redirect URLs allow-list. Exact paths are recommended in production, and wildcards are meant for preview URLs | Supabase redirect URLs documentation |
| Supabase | Vercel and GitHub Actions are listed as IPv4-only services, so they cannot use the direct connection | Supabase network compatibility article |
| GitHub | Standard GitHub-hosted runners are free for public repositories. Private repositories get a monthly minutes allowance (2,000 on GitHub Free) | GitHub Actions billing documentation |

**Assumptions that need verification [VERIFY]**

| ID | Assumption | How to confirm | By |
| --- | --- | --- | --- |
| HA-01 | Vercel builds the monorepo with Root Directory `client`, the Vite preset, build command `npm run build`, output `dist` and Node.js 24 | Create the project and read the first build log | P0 |
| HA-02 | A Vercel rewrite that sends every path that is not a file to `/index.html` fixes React Router deep links. This is widely reported by users but was not read in Vercel's official documentation | Read the Vercel rewrites documentation, add the configuration, then open `/dashboard` directly and refresh | P0 |
| HA-03 | Render deploys from the `server` folder with the existing start script, and its health-check path setting accepts `/api/v1/health` | Render documentation and the first deploy | P0 |
| HA-04 | Render's free instance has little memory and CPU (one third-party source reports 512 MB RAM and 0.1 CPU) | Render documentation, and watch memory during upload tests | P3 |
| HA-05 | While Render wakes a sleeping service, a browser request fails or returns a non-JSON page instead of waiting | Test after the first deploy and design the retry in FR-REF-06 to match | P0 |
| HA-06 | Normal API or database use counts as activity that prevents Supabase pausing, and a paused project can be restored from the dashboard | Supabase documentation on pausing and restoring | P2 |
| HA-07 | The free plan's pooled connection limit requires a small `pg` pool (goal: at most 5 connections) | Supabase documentation and connection monitoring | P2 |
| HA-08 | Supabase caps a single upload on the free plan (a third-party source reports 50 MB) and may make the database read-only above 500 MB | Supabase documentation | P3 |
| HA-09 | `pg_dump` saves database content but not the image files in Storage, so images need a separate export | Supabase backup and Storage documentation | P5 |
| HA-10 | Supabase and Render regions near Chennai exist (for example Mumbai and Singapore), and a Supabase project's region cannot be changed later | Both dashboards, before creating projects | P0 |
| HA-11 | Changing a `VITE_` variable on Vercel needs a new deployment, because Vite writes the values into the built files | Vite and Vercel environment variable documentation | P0 |
| HA-12 | Render restarts a service when its environment variables change | Render documentation | P0 |
| HA-13 | Render can wait for GitHub Actions checks before deploying automatically | Render documentation | P0 |
| HA-14 | Supabase's built-in Auth emails are rate-limited (see R-13) | Supabase documentation | P1 |

**Limitations, risks and mitigations by topic**

| Topic | Limitation or risk | Mitigation | Requirement |
| --- | --- | --- | --- |
| Backend cold starts | The first request after 15 idle minutes can take about a minute. The first page load may look broken | "Waking up" state in the UI. No keep-alive pinger by default, because one always-awake service uses almost all free hours. Warm the service a minute before demos | NFR-HOST-11, FR-REF-06, NFR-PERF-05 |
| Database backups | No automatic backups on the Supabase free plan | Manual `pg_dump` before each phase tag, weekly from P5. Schema is already recoverable from migrations in Git. Dumps are stored privately and never committed | NFR-HOST-12, NFR-REL-01 |
| Storage limitations | 1 GB of files and 500 MB of database. Render's disk is ephemeral | Images resized to about 500 KB, never written to Render's disk. Size budget checked monthly | NFR-HOST-10, NFR-HOST-14, NFR-CAP-01 |
| Project inactivity | Supabase pauses a free project after 1 week without activity | A scheduled check at least every 3 days (goal) from P2 | NFR-HOST-13 |
| Environment variables | Secrets in the wrong place, or a changed `VITE_` variable that is not yet in the build | Secrets only in Render and GitHub secret settings. Only public values on Vercel. Redeploy after changing a `VITE_` variable | NFR-HOST-08 |
| CORS | The API rejects the real frontend address, or accepts too many origins | One exact origin per environment, no `*`. No trailing slash. Preview deployments are not allowed to call the production API | NFR-HOST-06 |
| React Router SPA routing | Opening or refreshing `/dashboard` directly returns a 404 on Vercel | A rewrite rule in `client/` sending all non-file paths to `/index.html`. Tested after the first deploy | NFR-HOST-04 |
| Free hours and plan terms | Render suspends free services when the 750 hours run out. Vercel Hobby is non-commercial only and can change | Do not keep services awake needlessly. Keep the build portable. Re-check terms if the purpose changes | NFR-HOST-11, NFR-HOST-15, R-23 |

**Hosting requirements**

| ID | Requirement | Tier | Phase |
| --- | --- | --- | --- |
| NFR-HOST-01 | Two-factor authentication is enabled on the GitHub, Vercel, Render and Supabase accounts | MVP | P0 |
| NFR-HOST-02 | Node.js 24 LTS is declared in `package.json` (`engines`) and set on Vercel and Render, so CI and both hosts run the same major version | MVP | P0 |
| NFR-HOST-03 | The Vercel project uses Root Directory `client`, the Vite build and output `dist` (HA-01) | MVP | P0 |
| NFR-HOST-04 | `client/` contains a Vercel rewrite rule that sends every path that is not a file to `/index.html`, so React Router routes work on refresh and direct links. It is tested after the first deploy (HA-02) | MVP | P0 |
| NFR-HOST-05 | The Render service uses Root Directory `server` and the existing start script. Its health-check path is `/api/v1/health`, and that endpoint checks backend availability only, never the database (HA-03) | MVP | P0 |
| NFR-HOST-06 | The API's allowed-origins setting (Section 7.7) contains exactly the production Vercel origin (scheme and host, no trailing slash, no path), and the local development origin only in development. `*` is never used | MVP | P0 |
| NFR-HOST-07 | Supabase Auth Site URL is the production frontend address. The Redirect URLs allow-list contains exact production callback paths plus the local development address, with no broad wildcards in production | MVP | P1 |
| NFR-HOST-08 | Secrets exist only in Render's environment settings and GitHub Actions secrets. Vercel holds only public `VITE_` values. After a `VITE_` variable changes, the frontend is redeployed (HA-11) | MVP | P0 |
| NFR-HOST-09 | Render connects to PostgreSQL through the Supabase shared pooler in session mode (IPv4-compatible), as the restricted role `ecotrack_api` with user name `ecotrack_api.<project-ref>`. The `pg` pool is small (goal: at most 5 connections). The service-role key is used only as stated in DEC-27 | MVP | P2 |
| NFR-HOST-10 | Uploads are held in memory, checked, resized and sent to Supabase Storage. Nothing is written to Render's disk. Upload size and count limits stay as in FR-REP-03 (HA-04) | MVP | P3 |
| NFR-HOST-11 | There is no keep-alive pinger by default. Until the full UI behaviour arrives in P4, the dashboard health check shows a "checking" state and tolerates a wake-up of about one minute | MVP | P0 |
| NFR-HOST-12 | Manual `pg_dump` backups are taken before each phase tag once the database holds data, and weekly from P5. Dumps are stored privately and never committed. Storage image files need their own export (HA-09). One restore is rehearsed before launch (NFR-REL-01) | MVP | P2 |
| NFR-HOST-13 | From P2, a scheduled check (for example a GitHub Actions workflow calling a public readiness endpoint through the API) runs at least every 3 days (goal), so Supabase sees activity. It uses no secrets and never connects to the database directly (HA-06) | MVP | P2 |
| NFR-HOST-14 | Database size and storage size are checked monthly against the budget in NFR-CAP-01 (database 350 MB, files 700 MB) | V1 | P5 |
| NFR-HOST-15 | The frontend stays portable: a static build with no Vercel-specific features. Only public code and public settings are deployed to Vercel. If the project's purpose becomes commercial (OQ-13), the Hobby plan is re-evaluated | MVP | P0 |
| NFR-HOST-16 | Deployments come only from `main`, and changes reach `main` through pull requests that pass the GitHub Actions checks. Automatic deploy is configured accordingly (HA-13) | MVP | P0 |
| NFR-HOST-17 | The Supabase project and the Render service are created in regions as close to each other and to Chennai as are available, before any data exists (HA-10) | MVP | P0 |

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
| `CLIENT_URL`                                               | server                    | No                           |
| `JOB_SECRET`                                                         | server and scheduler      | **Yes**                      |
| `DATA_GOV_IN_API_KEY`, `OPENAQ_API_KEY`                              | server, jobs              | **Yes**                      |
| `AI_PROVIDER`, `AI_API_KEY`, `AI_MONTHLY_BUDGET`                     | server                    | `AI_API_KEY` is **Yes**      |
| `VITE_API_URL`, `VITE_REFRESH_INTERVAL_MS`, `VITE_MAP_TILE_URL`      | client                    | No                           |

Everything prefixed `VITE_` is bundled into the public website. **Never put a secret in a `VITE_` variable.** Only `.env.example` files (names only, no values) are committed.

---

## 8. Functional requirements

Each row reads: **the system shall (or lets the user) ...**. Tier and Phase follow Sections 0.3 and 16.

### 8.1 Authentication and accounts (AUTH)

| ID         | Requirement                                                                                      | Tier | Phase |
| ---------- | ------------------------------------------------------------------------------------------------ | ---- | ----- |
| FR-AUTH-01 | Users register with email and password. Email verification is required before submitting reports | MVP  | P1    |
| FR-AUTH-02 | Users log in, log out and stay signed in across visits (token refresh handled by Supabase)       | MVP  | P1    |
| FR-AUTH-03 | Users reset a forgotten password by email                                                        | MVP  | P1    |
| FR-AUTH-04 | Every protected API route verifies the token and loads the role from `profiles`                  | MVP  | P1    |
| FR-AUTH-05 | Users edit their display name. An avatar is optional                                             | MVP  | P1    |
| FR-AUTH-06 | Users request export or deletion of their personal data                                          | V1   | P8    |
| FR-AUTH-07 | Admin accounts use multi-factor authentication                                                   | V1   | P8    |
| FR-AUTH-08 | Google sign-in                                                                                   | FUT  | None  |

### 8.2 Pollution monitoring (MON)

| ID        | Requirement                                                                                                                                                                                 | Tier | Phase |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ----- |
| FR-MON-01 | Admins create, edit and deactivate stations: name, type (air, water, noise, multi), noise zone type, latitude, longitude, address, default data source, `is_virtual` flag, status           | MVP  | P2    |
| FR-MON-02 | A parameters catalogue defines each measured parameter with its canonical unit and the list of allowed units                                                                                | MVP  | P2    |
| FR-MON-03 | Every measurement stores value, **mandatory unit**, timestamp (UTC), station, parameter, data source and a quality flag                                                                     | MVP  | P2    |
| FR-MON-04 | A measurement whose unit is not allowed for its parameter is rejected. Only defined lossless conversions (for example mg/m³ to µg/m³) are applied, and the original value and unit are kept | MVP  | P2    |
| FR-MON-05 | Air parameters: PM2.5, PM10, NO2, SO2, CO, O3. NH3 and Pb are optional                                                                                                                      | MVP  | P2    |
| FR-MON-06 | CPCB AQI is computed per Section 9.2 and stored as a snapshot with category and dominant pollutant                                                                                          | MVP  | P2    |
| FR-MON-07 | Noise: dB(A) readings classified against the day or night limit for the station's zone type (Section 9.4)                                                                                   | MVP  | P2    |
| FR-MON-08 | Water: pH, turbidity, total dissolved solids, dissolved oxygen, temperature. BOD and coliform are optional. Each is labelled against reference limits (Section 9.4)                         | MVP  | P2    |
| FR-MON-09 | Standards (breakpoints, limits, health messages) live in the database, are versioned, and are never hard-coded in application code                                                          | MVP  | P2    |
| FR-MON-10 | Readings are validated for plausible range, not in the future, and not a duplicate. Suspicious values are flagged, not silently dropped                                                     | MVP  | P2    |
| FR-MON-11 | Officers and admins enter readings manually                                                                                                                                                 | MVP  | P2    |
| FR-MON-12 | A seed script loads clearly labelled simulated stations and readings (DEC-08)                                                                                                               | MVP  | P2    |
| FR-MON-13 | CSV import with a preview and per-row error messages                                                                                                                                        | V1   | P5    |
| FR-MON-14 | A scheduled job imports readings from each source that passed verification (Section 14)                                                                                                     | V1   | P5    |
| FR-MON-15 | Admins receive an in-app alert when a reading reaches a configured category (for example AQI Poor or worse)                                                                                 | V1   | P5    |

### 8.3 Citizen reporting (REP)

| ID        | Requirement                                                                                                                                                                | Tier | Phase |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ----- |
| FR-REP-01 | Logged-in users submit a report with category, title, description and incident date and time (default: now)                                                                | MVP  | P3    |
| FR-REP-02 | Location is set by dropping a pin or using device GPS. Pins outside a configurable Chennai bounding box trigger a warning and are not accepted. Address search is optional | MVP  | P3    |
| FR-REP-03 | Up to 5 images per report (JPEG, PNG or WebP, up to 5 MB each). File type is checked by content, GPS metadata is removed, and images are resized                           | MVP  | P3    |
| FR-REP-04 | Each report gets a unique readable tracking code such as `ECO-2026-000123`                                                                                                 | MVP  | P3    |
| FR-REP-05 | Users see their own reports with status, and a detail page with a timeline                                                                                                 | MVP  | P3    |
| FR-REP-06 | Submissions are rate-limited per user (goal: 10 per day)                                                                                                                   | MVP  | P3    |
| FR-REP-07 | Users add comments or extra photos while a report is open, and a CAPTCHA protects submission                                                                               | V1   | P5    |
| FR-REP-08 | Users confirm a resolution or reopen a report within 7 days, with a reason                                                                                                 | V1   | P5    |
| FR-REP-09 | At submission the form shows similar nearby verified reports (see FR-DUP-04)                                                                                               | ADV  | P6    |

### 8.4 Complaint verification and handling (CMP)

| ID        | Requirement                                                                                                                               | Tier | Phase |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ---- | ----- |
| FR-CMP-01 | Complaints follow the lifecycle in Section 9.3. Invalid transitions are refused                                                           | MVP  | P3    |
| FR-CMP-02 | Every status change is stored with who, when and a note. History is append-only                                                           | MVP  | P3    |
| FR-CMP-03 | Officers and admins see a verification queue (oldest unverified first), filterable by status, category, date                              | MVP  | P3    |
| FR-CMP-04 | Officers and admins verify, reject (reason required, shown to the reporter) or mark as duplicate (link to the primary complaint required) | MVP  | P3    |
| FR-CMP-05 | Officers claim an unassigned verified complaint. Admins assign or reassign to any officer                                                 | MVP  | P3    |
| FR-CMP-06 | Staff write internal notes (staff only) and public updates (visible to the reporter)                                                      | MVP  | P3    |
| FR-CMP-07 | Resolving requires a resolution note. A proof photo is optional                                                                           | MVP  | P3    |
| FR-CMP-08 | Only verified complaints appear on the public map, at a rounded location (Section 9.3)                                                    | MVP  | P4    |
| FR-CMP-09 | Target response and resolution times per category with overdue highlighting                                                               | V1   | P5    |
| FR-CMP-10 | Resolved complaints close automatically after 7 days without reopening                                                                    | V1   | P5    |

### 8.5 Interactive map (MAP)

| ID        | Requirement                                                                                                                      | Tier | Phase |
| --------- | -------------------------------------------------------------------------------------------------------------------------------- | ---- | ----- |
| FR-MAP-01 | A Leaflet map centred on Chennai shows stations coloured by status (CPCB AQI category for air, limit status for noise and water) | MVP  | P4    |
| FR-MAP-02 | A layer shows verified complaints at rounded locations                                                                           | MVP  | P4    |
| FR-MAP-03 | Filters: pollution type, complaint category, status, real or simulated data                                                      | MVP  | P4    |
| FR-MAP-04 | Nearby markers cluster. The API returns only items inside the visible map area                                                   | MVP  | P4    |
| FR-MAP-05 | A station popup shows the latest readings with units, category, source and time, and links to the station page                   | MVP  | P4    |
| FR-MAP-06 | A legend, a "Simulated" badge, and status shown with text or icons as well as colour                                             | MVP  | P4    |
| FR-MAP-07 | A locate-me button and place search on the main map                                                                              | V1   | P5    |
| FR-MAP-08 | A hotspot layer (FR-HOT-04)                                                                                                      | ADV  | P6    |
| FR-MAP-09 | A heatmap layer                                                                                                                  | FUT  | None  |

### 8.6 Analytics dashboards (ANA)

| ID        | Requirement                                                                                                 | Tier | Phase |
| --------- | ----------------------------------------------------------------------------------------------------------- | ---- | ----- |
| FR-ANA-01 | A public dashboard shows current AQI by station, and 24-hour, 7-day and 30-day trends per pollution type    | MVP  | P4    |
| FR-ANA-02 | A staff dashboard shows complaints by category, status and time, plus average time to verify and to resolve | MVP  | P4    |
| FR-ANA-03 | All aggregation is done in SQL on the server, never by sending raw rows to the browser                      | MVP  | P4    |
| FR-ANA-04 | Charts keep real and simulated data separate, or label each series (SIM-03)                                 | MVP  | P4    |
| FR-ANA-05 | Export filtered data as CSV, including source and unit columns                                              | V1   | P5    |
| FR-ANA-06 | Compare stations or time periods                                                                            | FUT  | None  |

### 8.7 Admin panel (ADM)

| ID        | Requirement                                                                                     | Tier | Phase |
| --------- | ----------------------------------------------------------------------------------------------- | ---- | ----- |
| FR-ADM-01 | User management: search, change role, activate or deactivate                                    | MVP  | P1    |
| FR-ADM-02 | Manage stations, parameters and complaint categories                                            | MVP  | P2    |
| FR-ADM-03 | Manage all complaints, including assignment and reassignment                                    | MVP  | P3    |
| FR-ADM-04 | Overview with key numbers: unverified complaints, open complaints, stations without recent data | MVP  | P4    |
| FR-ADM-05 | Data source register with status (unverified, verified, unavailable) and verification date      | V1   | P5    |
| FR-ADM-06 | Audit log viewer                                                                                | V1   | P5    |
| FR-ADM-07 | Editable system settings: rate limits, duplicate radius, hotspot thresholds, AI kill switch     | V1   | P5    |
| FR-ADM-08 | Edit standards (breakpoints, limits, messages) with version history                             | V1   | P5    |

### 8.8 In-app notifications (NOT)

| ID        | Requirement                                                                                                              | Tier | Phase |
| --------- | ------------------------------------------------------------------------------------------------------------------------ | ---- | ----- |
| FR-NOT-01 | The reporter gets an in-app notification when a complaint is verified, rejected, assigned, updated, resolved or reopened | MVP  | P3    |
| FR-NOT-02 | A notification centre shows an unread count and lets users mark items as read                                            | MVP  | P3    |
| FR-NOT-03 | Staff see a badge for new unverified complaints                                                                          | MVP  | P3    |
| FR-NOT-04 | Admins receive threshold alerts (FR-MON-15)                                                                              | V1   | P5    |
| FR-NOT-05 | Notifications older than 90 days are deleted                                                                             | V1   | P8    |

### 8.9 Smart features (ADV)

| ID                              | Requirement                                                                                                                                  | Tier | Phase |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ----- |
| **Hotspot detection**           | Specification in Section 9.5                                                                                                                 |      |       |
| FR-HOT-01                       | Detect complaint-based hotspots from verified complaints                                                                                     | ADV  | P6    |
| FR-HOT-02                       | Detect reading-based hotspots from sustained poor readings at stations                                                                       | ADV  | P6    |
| FR-HOT-03                       | A hotspot needs several distinct reporters, so one person cannot create one alone                                                            | ADV  | P6    |
| FR-HOT-04                       | Hotspots appear as a separate map layer labelled "Detected by EcoTrack rules" with the evidence count                                        | ADV  | P6    |
| FR-HOT-05                       | Staff dismiss, annotate or mark a hotspot as acted on. Each action is audited                                                                | ADV  | P6    |
| FR-HOT-06                       | Detection parameters (radius, window, minimum counts) are editable settings                                                                  | ADV  | P6    |
| **Duplicate detection**         | Specification in Section 9.6                                                                                                                 |      |       |
| FR-DUP-01                       | On submission and on verification, find candidate duplicates by distance, time and category                                                  | ADV  | P6    |
| FR-DUP-02                       | Each candidate has a score and a plain-language reason                                                                                       | ADV  | P6    |
| FR-DUP-03                       | Text similarity (PostgreSQL `pg_trgm`) refines the score                                                                                     | ADV  | P6    |
| FR-DUP-04                       | The report form shows similar nearby **verified** reports without reporter identity. The user can still submit                               | ADV  | P6    |
| FR-DUP-05                       | Staff confirm or dismiss candidates. Confirming links the complaint to the primary, sets status `duplicate` and notifies the reporter        | ADV  | P6    |
| FR-DUP-06                       | Duplicates raise the primary complaint's report count and still count as separate reporters for hotspots                                     | ADV  | P6    |
| FR-DUP-07                       | Embedding-based similarity using an AI provider                                                                                              | FUT  | None  |
| **Virtual IoT sensor network**  | Specification in Section 9.7                                                                                                                 |      |       |
| FR-VIOT-01                      | Virtual stations and sensors are flagged virtual and use the simulated data source                                                           | ADV  | P6    |
| FR-VIOT-02                      | A simulator posts readings through the same ingestion endpoint a real device would use, with a per-device API key                            | ADV  | P6    |
| FR-VIOT-03                      | Simulation profiles: baseline, daily pattern, random noise, pollution spikes, outages, slow drift. A fixed random seed gives repeatable data | ADV  | P6    |
| FR-VIOT-04                      | The ingestion endpoint validates payloads and units, stores only hashed keys, supports revoking a key, and is rate-limited                   | ADV  | P6    |
| FR-VIOT-05                      | Device status shows last-seen time. A sensor silent for 3 intervals is marked offline                                                        | ADV  | P6    |
| FR-VIOT-06                      | Real IoT hardware                                                                                                                            | FUT  | None  |
| **AI complaint classification** | Specification in Section 9.8                                                                                                                 |      |       |
| FR-AI-01                        | Suggest category, severity, department, summary and confidence for each new complaint                                                        | ADV  | P7    |
| FR-AI-02                        | AI never changes status. Staff accept or override, and every decision is stored                                                              | ADV  | P7    |
| FR-AI-03                        | If AI fails or is slow, the complaint proceeds to manual review                                                                              | ADV  | P7    |
| FR-AI-04                        | Model output is validated against a strict schema before it is stored                                                                        | ADV  | P7    |
| FR-AI-05                        | Per-user and global quotas, a monthly spending cap, and an admin kill switch                                                                 | ADV  | P7    |
| FR-AI-06                        | Only complaint text, category and a coarse area name go to the provider. No names, emails, exact coordinates or photos                       | ADV  | P7    |
| FR-AI-07                        | Prompt version and model name are stored with every classification                                                                           | ADV  | P7    |
| FR-AI-08                        | AI is not made the default until the evaluation in NFR-AIQ-01 has run                                                                        | ADV  | P7    |
| **EcoAssist chatbot**           | Specification in Section 9.9                                                                                                                 |      |       |
| FR-ECO-01                       | A chat screen for logged-in users                                                                                                            | ADV  | P7    |
| FR-ECO-02                       | Answers about readings come from server-side data tools, not from model memory                                                               | ADV  | P7    |
| FR-ECO-03                       | Health precautions come from the seeded CPCB category messages, not free-form model advice                                                   | ADV  | P7    |
| FR-ECO-04                       | Every data answer states source, time and whether the data is simulated                                                                      | ADV  | P7    |
| FR-ECO-05                       | Out-of-scope requests are declined politely. A "not medical advice" notice is shown                                                          | ADV  | P7    |
| FR-ECO-06                       | If AI is unavailable or capped, EcoAssist switches to a fixed FAQ mode                                                                       | ADV  | P7    |
| FR-ECO-07                       | Users view and delete their own chat history                                                                                                 | ADV  | P7    |
| FR-ECO-08                       | Ask about the status of one's own complaints                                                                                                 | FUT  | None  |
| **Predictive analytics**        | Optional, see Section 9.10                                                                                                                   |      |       |
| FR-PRED-01                      | Experimental AQI forecast per station, labelled experimental                                                                                 | FUT  | None  |

---

## 9. Feature specifications

### 9.1 Simulated data labelling rules (SIM)

| ID     | Rule                                                                                                                                                                       |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SIM-01 | Anything derived from a data source with `is_simulated = true` shows a visible **Simulated** badge wherever it appears: map, charts, tables, exports and EcoAssist answers |
| SIM-02 | API responses for stations and measurements include the data source (`code`, `name`, `kind`, `is_simulated`). CSV exports include source and unit columns                  |
| SIM-03 | Aggregates, averages and dashboards never silently mix real and simulated data. They are grouped by source kind, or every series is labelled                               |
| SIM-04 | Hotspots derived from simulated readings are labelled simulated. Complaints created by the seed script carry `is_demo = true` and are labelled **Demo**                    |
| SIM-05 | The `kind` of a data source cannot be changed after measurements exist for it                                                                                              |
| SIM-06 | Real data is never overwritten by simulated data, and the reverse                                                                                                          |
| SIM-07 | If no verified real source exists for a pollution type, the app says so plainly and shows simulated data only                                                              |

### 9.2 CPCB National AQI calculation (air)

Reference: CPCB National Air Quality Index (launched 2014). Breakpoints are in Appendix A. **[VERIFY]** Appendix A against the CPCB report before seeding the database (task in P2).

1. **Averaging.** Use the 24-hour average for PM10, PM2.5, NO2, SO2, NH3 and Pb. Use the 8-hour average for CO and O3.
2. **Sub-index per pollutant** by linear interpolation inside the matching breakpoint band:
   `Ip = ((IHi − ILo) / (BPHi − BPLo)) × (Cp − BPLo) + ILo`
   where `Cp` is the averaged concentration, `BPLo` and `BPHi` bound its band, and `ILo` and `IHi` are the AQI values of that band.
3. **Overall AQI = the highest sub-index.** The pollutant with the highest sub-index is the **dominant (prominent) pollutant**.
4. **Sufficiency rules** (CPCB, **[VERIFY]**): at least three pollutants must be available, at least one of them PM2.5 or PM10, and a 24-hour average needs at least 16 hours of data. If these are not met, the station shows "Insufficient data" and no AQI.
5. **Categories:** Good (0 to 50), Satisfactory (51 to 100), Moderate (101 to 200), Poor (201 to 300), Very Poor (301 to 400), Severe (401 to 500). CPCB's 2014 report calls the third band "Moderately Polluted" and its bulletins call it "Moderate". EcoTrack displays "Moderate".
6. **Units:** all concentrations are in µg/m³ except CO in mg/m³ (FR-MON-04).

| ID        | Requirement                                                                                                             | Tier | Phase |
| --------- | ----------------------------------------------------------------------------------------------------------------------- | ---- | ----- |
| FR-AQI-01 | The AQI function is a pure, separately tested module that reads breakpoints from the database                           | MVP  | P2    |
| FR-AQI-02 | Unit tests cover every band edge, the sufficiency rules and at least three worked examples taken from CPCB documents    | MVP  | P2    |
| FR-AQI-03 | The AQI snapshot stores sub-indices, dominant pollutant, category, window end time, and whether any input was simulated | MVP  | P2    |
| FR-AQI-04 | The interface labels the value "AQI (CPCB method, calculated by EcoTrack, 24-hour rolling)"                             | MVP  | P2    |

### 9.3 Complaint lifecycle and verification

```mermaid
stateDiagram-v2
    [*] --> submitted
    submitted --> under_review
    submitted --> verified
    under_review --> verified
    submitted --> rejected
    under_review --> rejected
    submitted --> duplicate
    under_review --> duplicate
    verified --> duplicate
    verified --> assigned
    assigned --> in_progress
    in_progress --> resolved
    resolved --> closed
    resolved --> reopened
    reopened --> in_progress
    rejected --> [*]
    duplicate --> [*]
    closed --> [*]
```

| From                              | To           | Who                                                | Note                                             |
| --------------------------------- | ------------ | -------------------------------------------------- | ------------------------------------------------ |
| submitted                         | under_review | Officer, Admin                                     | Optional (for example "asked for clarification") |
| submitted, under_review           | verified     | Officer, Admin                                     | Optional                                         |
| submitted, under_review           | rejected     | Officer, Admin                                     | Reason required, shown to the reporter           |
| submitted, under_review, verified | duplicate    | Officer, Admin                                     | Link to the primary complaint required           |
| verified                          | assigned     | Admin assigns, or Officer claims                   | None                                             |
| assigned                          | in_progress  | Assigned officer, Admin                            | Optional                                         |
| in_progress                       | resolved     | Assigned officer, Admin                            | Resolution note required                         |
| resolved                          | closed       | Officer, Admin, or automatically after 7 days (V1) | Optional                                         |
| resolved                          | reopened     | Reporter within 7 days (V1)                        | Reason required                                  |
| reopened                          | in_progress  | Assigned officer, Admin                            | Optional                                         |

Any other transition is refused with HTTP 409.

**Public visibility rule.** A complaint appears on the public map only while its status is `verified`, `assigned`, `in_progress`, `resolved` or `reopened`. The public sees category, status, date and a location rounded to roughly 100 metres. The public never sees description, photos, reporter identity or internal notes. Closed, rejected and duplicate complaints are hidden from the map but remain in analytics.

### 9.4 Noise and water reference labelling

**Noise.** Limits come from the Noise Pollution (Regulation and Control) Rules, 2000 (Appendix B). Day is 06:00 to 22:00 and night is 22:00 to 06:00, in Asia/Kolkata time.

- Compare `LAeq` with the limit for the station's zone type and the current period.
- **Average noise correctly:** decibels cannot be averaged arithmetically. Use `Leq = 10 × log10( mean( 10^(L/10) ) )`.
- EcoTrack display labels (an EcoTrack rule, not a CPCB category): **Within limit**, **Above limit** (up to 5 dB over), **Well above limit** (more than 5 dB over).
- A single instantaneous reading is shown as "current level" with a note that official limits apply to period averages.

**Water.** There is no single official water index in the MVP. For each parameter the station page shows the value, unit, and a reference label: **Within acceptable limit**, **Within permissible limit** or **Exceeds permissible limit**, using the reference values in Appendix B. **[VERIFY]** all water values in P2. A composite water quality index is FUT.

### 9.5 Pollution hotspot detection (ADV, P6)

A hotspot is a place where evidence of pollution keeps accumulating. The first version uses plain rules and SQL, not machine learning.

**Complaint-based hotspots**

1. Take verified, non-duplicate complaints of the same pollution type created within a window (default: 14 days).
2. For each complaint, count other complaints within a radius (default: 300 m) using the haversine distance. Duplicates linked to a primary count as extra reporters.
3. It becomes a hotspot candidate when it has at least **5 reports** from at least **3 distinct reporters** (defaults).
4. Overlapping candidates are merged into one hotspot with a centre and radius.
5. **Score** = sum of report weights, where weight = severity weight × recency weight (newer counts more).

**Reading-based hotspots.** A station becomes a hotspot candidate when its AQI is Poor or worse (or noise is Well above limit) for at least 6 hours in the last 24 hours (defaults). Hotspots from simulated readings are labelled simulated (SIM-04).

**Lifecycle.** Status: `active`, `acted_on`, `dismissed`, `expired`. A hotspot expires when evidence falls below thresholds. All thresholds are admin settings (FR-HOT-06). The job runs hourly and is idempotent. Upgrading to PostGIS clustering is a FUT option.

### 9.6 Duplicate complaint detection (ADV, P6)

**Stage 1: rules.** For a new complaint, look at open complaints (not rejected, duplicate or closed) of the same pollution type and compute:

- `distance_score`: 1 at 0 m, falling to 0 at the radius limit (default: 150 m)
- `time_score`: 1 for the same hour, falling to 0 at the time window (default: 48 hours)
- `category_score`: 1 for the same category, 0.5 for the same pollution type

`score = 0.5 × distance_score + 0.3 × time_score + 0.2 × category_score`. Candidates at or above 0.6 (default) are recorded in `duplicate_candidates` with distance, time difference and a one-line reason.

**Stage 2: text similarity.** Add `pg_trgm` trigram similarity of titles and descriptions as a fourth term. **[VERIFY]** the extension is available on the chosen Supabase plan.

**Stage 3 (FUT):** embeddings from an AI provider.

**Behaviour.** The reporter sees only similar _verified_ reports without identity and may still submit. Staff see candidates in the verification screen and confirm or dismiss them. Confirmation sets `duplicate_of`, status `duplicate`, increments the primary's report count and notifies the reporter. Duplicates still count as separate reporters for hotspot detection (FR-DUP-06).

### 9.7 Virtual IoT sensor network (ADV, P6)

The virtual network proves the future IoT design without hardware.

- **Network:** about 8 to 12 virtual stations placed around Chennai, each with the sensors for its type (air, noise or water). They are always flagged virtual and use the data source `SIMULATED_VIRTUAL_IOT`.
- **Simulator:** a Node script in `tools/virtual-sensors/` that is not part of the API process. It sends readings to `POST /api/v1/ingest/readings` with a per-device API key, exactly as real hardware would.
- **Realism profiles per parameter:** baseline level, daily pattern (for example traffic peaks), random noise, occasional spikes, outages, and slow sensor drift. A fixed random seed gives repeatable data for tests.
- **Default interval:** 15 minutes. At 10 stations and 6 parameters this is about 130,000 rows a month, which fits the free database budget only together with the retention rule NFR-CAP-01.
- **Scheduling:** see Section 7.6. It can also be run manually during demos.
- **Never presented as real.** Station names say "Virtual sensor", and every view shows the Simulated badge.

### 9.8 AI complaint classification (ADV, P7)

**Purpose:** help staff triage, not replace them.

**Input to the provider:** complaint title and description, the category chosen by the reporter, and a coarse area name. Nothing else (FR-AI-06).

**Output (validated against a strict schema):**

| Field                  | Meaning                                                          |
| ---------------------- | ---------------------------------------------------------------- |
| `pollution_type`       | air, water, noise, waste, other, or not_environmental            |
| `category_code`        | one of the configured complaint categories                       |
| `severity`             | low, medium, high or critical                                    |
| `suggested_department` | one of the configured simulated departments                      |
| `summary`              | one sentence, at most 200 characters                             |
| `confidence`           | number from 0 to 1                                               |
| `flags`                | for example `possible_health_hazard`, `unclear`, `possible_spam` |

**Rules**

- AI output is advice. It never changes a status, never rejects a complaint and never closes one (FR-AI-02).
- Confidence below a configurable threshold (default 0.6) marks the complaint "needs careful review".
- Staff accept or override. Overrides are stored with the reason and are used for evaluation.
- A job retries failed or pending classifications, because a sleeping free host can interrupt a request.
- Complaint text is **untrusted data**. It is placed in a clearly delimited data section of the prompt and never treated as instructions (SEC-13).
- **Evaluation (goal, untested):** before AI becomes the default, build a labelled test set of at least 100 complaints (synthetic plus real, stored without personal data) and measure agreement with staff decisions. Goals are in NFR-AIQ-01.

### 9.9 EcoAssist chatbot and the AI provider decision gate (ADV, P7)

**What EcoAssist does**

1. Explains AQI categories, noise limits and water indicators in plain English.
2. Gives general precautions for the current CPCB category using the **seeded health messages** (FR-ECO-03).
3. Answers "what is the air quality at station X right now" using server-side data tools that read the database, and states the source, time and simulated status (FR-ECO-02, FR-ECO-04).
4. Explains how to report, track and understand complaint statuses, and answers questions about EcoTrack itself.

**What it must not do:** give medical diagnoses or treatment, give legal advice, speak for any authority, predict future pollution, browse the web, run code, or discuss topics outside environment and EcoTrack.

**Guardrails**

- A visible notice: "EcoAssist is an automated assistant. It is not medical advice and not an official source."
- Answers about data must come from tool results. If the database has nothing, it says so.
- Per-user daily message limit (goal: 20) and a global monthly spending cap. An admin kill switch (`app_settings.ai_enabled`).
- Maximum input length, no file or URL input, no secrets or other users' data in prompts.
- Chat history stored per user, viewable and deletable (FR-ECO-07). Logs contain no personal data.
- **Fallback FAQ mode** when AI is off, capped or failing (FR-ECO-06).

**Decision gate DG-1: choosing the AI provider (before P7 starts)**

| Criterion             | Question to answer                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------------------ |
| Cost                  | Is there a free tier or a low enough price for the expected usage? What is the spending cap mechanism? |
| Rate limits           | Do free-tier limits allow classification plus chat?                                                    |
| Structured output     | Can it reliably return JSON that matches a schema?                                                     |
| Data handling         | Does the provider keep or train on submitted data? Is that acceptable for complaint text?              |
| Latency               | Typical response time for a short prompt                                                               |
| Reliability and terms | Availability, terms of use, deprecation policy **[VERIFY]**                                            |
| Portability           | Can the provider be swapped by changing one module (`aiService`)?                                      |

The decision and its date are recorded in Section 3. Until then, no provider-specific code is written, and development uses a mock `aiService` that returns fixed responses.

### 9.10 Predictive analytics (FUT, optional)

A later experiment: forecast AQI for the next 24 hours per station. Preconditions: at least 3 months of **real** (not simulated) data, a simple baseline (for example a seasonal average) to beat, and every forecast labelled "experimental". Not part of v1.0.

---

## 10. Non-functional requirements

**Every numeric figure below is a goal until validated (DEC-21).** The _Status_ column starts as "Goal (untested)". When the validation has been run, change it to "Verified on <date>", link the result in `docs/validation/`, and bump the SRS version (Section 0.4).

| ID           | Category          | Goal                                                                                                                                                                                                                                    | How it will be validated                                                 | Status          |
| ------------ | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------------- |
| NFR-PERF-01  | Performance       | 95% of read API requests answer in under 500 ms when the server is awake, with up to 50 concurrent users                                                                                                                                | Load test (for example autocannon or k6) against the deployed API        | Goal (untested) |
| NFR-PERF-02  | Performance       | The map's first view loads in under 3 seconds on a mid-range phone over a throttled 4G connection, with up to 2,000 map items                                                                                                           | Browser throttling and Lighthouse                                        | Goal (untested) |
| NFR-PERF-03  | Performance       | A 30-day station chart loads in under 2 seconds using daily aggregates                                                                                                                                                                  | Timed test with seeded data                                              | Goal (untested) |
| NFR-PERF-04  | Performance       | Uploading and processing one image takes under 5 seconds                                                                                                                                                                                | Timed test with a 5 MB image                                             | Goal (untested) |
| NFR-PERF-05  | Performance       | After the free server sleeps, the UI shows a "waking up" message within 2 seconds, and the first response arrives within about 1 minute                                                                                                 | Manual test after 20 minutes idle                                        | Goal (untested) |
| NFR-CAP-01   | Capacity          | Database stays under 350 MB (70% of the free 500 MB). Raw simulated readings are kept 14 days, raw real readings 90 days, daily aggregates indefinitely. File storage stays under 700 MB with images resized to about 500 KB on average | Monthly size check shown in the admin overview, and a retention job test | Goal (untested) |
| NFR-CAP-02   | Capacity          | The system works with 1,000 registered users, 100,000 measurements and 5,000 complaints                                                                                                                                                 | Seeded test dataset                                                      | Goal (untested) |
| NFR-AVAIL-01 | Availability      | Best effort on free tiers. No uptime figure is promised until paid hosting is chosen                                                                                                                                                    | Documented, with an external uptime monitor                              | Goal (untested) |
| NFR-AVAIL-02 | Availability      | With AI off or failing, every non-AI feature still works, including complaint submission                                                                                                                                                | Switch the AI kill switch off and run the MVP scenario                   | Goal (untested) |
| NFR-REL-01   | Reliability       | Weekly database backup (the free Supabase plan has no automated backups). One successful restore rehearsal before launch                                                                                                                | Restore into an empty project                                            | Goal (untested) |
| NFR-USAB-01  | Usability         | Works from 360 px wide phones to desktop, designed mobile-first                                                                                                                                                                         | Manual test on real phone and browser device mode                        | Goal (untested) |
| NFR-USAB-02  | Usability         | A new user finishes a report in under 3 minutes and at most 5 steps                                                                                                                                                                     | Walkthrough with 3 people                                                | Goal (untested) |
| NFR-USAB-03  | Usability         | Every screen has loading, empty and error states                                                                                                                                                                                        | Checklist in each pull request                                           | Goal (untested) |
| NFR-ACC-01   | Accessibility     | Meets WCAG 2.1 AA where practical: keyboard use, contrast, image descriptions, no information by colour alone. The map has a list alternative                                                                                           | Automated checks plus a manual keyboard pass                             | Goal (untested) |
| NFR-COMP-01  | Compatibility     | Latest two versions of Chrome, Edge, Firefox and Safari, plus Chrome on Android and Safari on iOS                                                                                                                                       | Manual test                                                              | Goal (untested) |
| NFR-I18N-01  | Localisation      | All interface text lives in `client/src/locales/en.json`, with no text hard-coded in components                                                                                                                                         | Code review and a search check                                           | Goal (untested) |
| NFR-MAINT-01 | Maintainability   | ESLint and Prettier pass. Every change merges through a pull request that passes automated checks                                                                                                                                       | CI workflow                                                              | Goal (untested) |
| NFR-MAINT-02 | Maintainability   | Automated tests exist for permission rules, lifecycle transitions, the AQI function and unit validation. Goal: 70% coverage of server services                                                                                          | Coverage report                                                          | Goal (untested) |
| NFR-MAINT-03 | Maintainability   | README, `.env.example` files, API documentation (OpenAPI) and a short note for each major decision                                                                                                                                      | Review before each phase ends                                            | Goal (untested) |
| NFR-OBS-01   | Observability     | Structured logs with a request ID, a `/health` endpoint, and an external uptime check                                                                                                                                                   | Manual and CI check                                                      | Goal (untested) |
| NFR-DATA-01  | Data integrity    | All timestamps stored in UTC and shown in Asia/Kolkata. Every value has a unit. Schema changes only through migrations                                                                                                                  | Code review, constraint tests                                            | Goal (untested) |
| NFR-PORT-01  | Portability       | All configuration comes from environment variables. No hard-coded URLs or keys                                                                                                                                                          | Search check, fresh-clone setup test                                     | Goal (untested) |
| NFR-AIQ-01   | AI quality        | Classification category agrees with staff decisions at least 85% of the time, and severity is within one level at least 80% of the time, on at least 100 labelled complaints                                                            | Offline evaluation script and test set                                   | Goal (untested) |
| NFR-AIQ-02   | AI quality        | In a 50-question test script, every number EcoAssist states for a station comes from a data tool result. At least 95% of out-of-scope or manipulative prompts are declined                                                              | Scripted test set                                                        | Goal (untested) |
| NFR-AIQ-03   | AI latency        | Background classification finishes in under 30 seconds. A chat reply arrives in under 15 seconds (free tiers vary)                                                                                                                      | Timed tests                                                              | Goal (untested) |
| NFR-DUPQ-01  | Detection quality | On at least 50 synthetic duplicate pairs, duplicate detection reaches at least 80% recall with at least 70% precision                                                                                                                   | Synthetic test set                                                       | Goal (untested) |
| NFR-HOTQ-01  | Detection quality | On seeded scenarios with known clusters, at least 90% of clusters are detected, and no hotspot is created by a single reporter                                                                                                          | Seeded scenarios                                                         | Goal (untested) |

Security and privacy requirements are in Section 13.

---

## 11. Data model

### 11.1 Design rules

- **Identifiers:** UUIDs for users, complaints, notifications and conversations (hard to guess, safe to expose). Integer identity keys for reference tables (stations, parameters, sensors, data sources). A bigint identity key for `measurements`, which grows fastest and benefits from small rows.
- **Time:** `timestamptz` in UTC everywhere.
- **Units:** every measurement stores its unit (DEC-18). The canonical unit of each parameter is defined in `parameters`.
- **Provenance:** every measurement points to a `data_sources` row. A separate simulated source exists (SIM rules, Section 9.1).
- **Never physically delete** complaints (use `deleted_at`), status history or audit logs.
- **Fixed lists** (roles, statuses, kinds) use CHECK constraints.
- **Schema changes** are numbered migration files in `supabase/migrations/`, committed to Git.
- **Row Level Security** is enabled on every table (Section 11.5).

### 11.2 Entities

**Identity**

| Entity     | Purpose                                             | Key fields                                                                                                            |
| ---------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `profiles` | One row per user, same ID as the Supabase auth user | `id`, `display_name`, `role` (citizen, officer, admin), `is_demo_authority`, `is_active`, `avatar_path`, `created_at` |

**Monitoring**

| Entity                  | Purpose                                         | Key fields                                                                                                                                                                                                                                                                                                       |
| ----------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data_sources`          | Where data comes from                           | `id`, `code` (unique), `name`, `kind` (government_api, public_api, government_dataset, manual, simulated, iot), `is_simulated`, `base_url`, `license_note`, `attribution_text`, `status` (unverified, verified, unavailable), `last_verified_at`, `notes`. A CHECK ensures `is_simulated = (kind = 'simulated')` |
| `parameters`            | What we measure                                 | `id`, `code` (for example `pm25`), `name`, `pollution_type` (air, water, noise), `canonical_unit`, `allowed_units`                                                                                                                                                                                               |
| `stations`              | Monitoring locations                            | `id`, `name`, `station_type`, `zone_type` (for noise), `water_use` (for water: drinking_water, surface_water, groundwater), `latitude`, `longitude`, `address`, `data_source_id`, `external_id`, `is_virtual`, `status`, `created_at`                                                                            |
| `sensors`               | Devices at a station                            | `id`, `station_id`, `parameter_id`, `device_identifier`, `api_key_hash`, `is_virtual`, `simulation_profile` (JSON), `status`, `last_seen_at`                                                                                                                                                                     |
| `measurements`          | One reading                                     | `id`, `station_id`, `sensor_id` (nullable), `parameter_id`, `value`, `unit` (**required**), `original_value`, `original_unit`, `measured_at`, `data_source_id`, `quality_flag`, `received_at`                                                                                                                    |
| `standard_breakpoints`  | AQI bands, noise limits, water reference limits | `id`, `standard_code`, `standard_version`, `parameter_id`, `averaging`, `category_code`, `category_label`, `aqi_low`, `aqi_high`, `conc_low`, `conc_high`, `unit`, `zone_type`, `period`, `colour_hex`, `health_message`, `effective_from`                                                                       |
| `station_aqi_snapshots` | Computed AQI per station and time               | `id`, `station_id`, `computed_at`, `window_end`, `aqi`, `category_code`, `dominant_parameter_id`, `sub_indices` (JSON), `includes_simulated`                                                                                                                                                                     |
| `daily_aggregates`      | Daily average, min, max for fast charts         | `station_id`, `parameter_id`, `day`, `data_source_kind`, `avg_value`, `min_value`, `max_value`, `sample_count`                                                                                                                                                                                                   |
| `hotspots`              | Detected hotspots (ADV)                         | `id`, `pollution_type`, `centre_lat`, `centre_lng`, `radius_m`, `score`, `evidence_count`, `distinct_reporters`, `basis` (complaints, readings), `is_simulated`, `status`, `window_start`, `window_end`, `note`                                                                                                  |

**Complaints**

| Entity                     | Purpose                                                             | Key fields                                                                                                                                                                                                                                                                                                                |
| -------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `complaint_categories`     | Smoke, waste burning, sewage discharge, loud construction and so on | `id`, `code`, `name`, `pollution_type`, `default_department`, `is_active`                                                                                                                                                                                                                                                 |
| `complaints`               | The citizen report                                                  | `id`, `tracking_code` (unique), `reporter_id`, `category_id`, `title`, `description`, `latitude`, `longitude`, `address_text`, `incident_at`, `status`, `severity`, `assigned_to`, `verified_by`, `verified_at`, `rejection_reason`, `duplicate_of`, `report_count`, `is_demo`, `created_at`, `resolved_at`, `deleted_at` |
| `complaint_images`         | Photos                                                              | `id`, `complaint_id`, `storage_path`, `kind` (evidence, resolution), `uploaded_by`, `created_at`                                                                                                                                                                                                                          |
| `complaint_status_history` | Append-only timeline                                                | `id`, `complaint_id`, `from_status`, `to_status`, `changed_by`, `note`, `created_at`                                                                                                                                                                                                                                      |
| `complaint_comments`       | Public updates and internal notes                                   | `id`, `complaint_id`, `author_id`, `body`, `is_internal`, `created_at`                                                                                                                                                                                                                                                    |
| `duplicate_candidates`     | Suggested duplicate pairs (ADV)                                     | `id`, `complaint_id`, `candidate_id`, `score`, `distance_m`, `time_diff_minutes`, `reason`, `status` (suggested, confirmed, dismissed), `reviewed_by`, `created_at`                                                                                                                                                       |

**AI and communication**

| Entity                                          | Purpose                              | Key fields                                                                                                                                                                                                                                                                          |
| ----------------------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ai_classifications`                            | One row per classification run (ADV) | `id`, `complaint_id`, `provider`, `model_name`, `prompt_version`, `status` (pending, done, failed), `suggested_category_id`, `suggested_severity`, `suggested_department`, `summary`, `confidence`, `flags`, `outcome` (pending, accepted, overridden), `reviewed_by`, `created_at` |
| `ai_usage_log`                                  | Quota and cost tracking              | `id`, `user_id`, `feature`, `input_tokens`, `output_tokens`, `estimated_cost`, `created_at`                                                                                                                                                                                         |
| `assistant_conversations`, `assistant_messages` | EcoAssist chats                      | conversation: `id`, `user_id`, `title`, `created_at`. message: `id`, `conversation_id`, `role`, `content`, `created_at`                                                                                                                                                             |
| `notifications`                                 | In-app notices                       | `id`, `user_id`, `type`, `title`, `body`, `link`, `read_at`, `created_at`                                                                                                                                                                                                           |

**Platform**

| Entity         | Purpose                                 | Key fields                                                                             |
| -------------- | --------------------------------------- | -------------------------------------------------------------------------------------- |
| `audit_logs`   | Append-only record of sensitive actions | `id`, `actor_id`, `action`, `entity_type`, `entity_id`, `details` (JSON), `created_at` |
| `app_settings` | Editable configuration                  | `key`, `value`, `updated_by`, `updated_at`                                             |

### 11.3 Entity-relationship diagram

```mermaid
erDiagram
    PROFILES ||--o{ COMPLAINTS : "reports"
    PROFILES ||--o{ COMPLAINTS : "is assigned"
    DATA_SOURCES ||--o{ STATIONS : "default source of"
    DATA_SOURCES ||--o{ MEASUREMENTS : "provides"
    STATIONS ||--o{ SENSORS : "has"
    STATIONS ||--o{ MEASUREMENTS : "records"
    SENSORS ||--o{ MEASUREMENTS : "produces"
    PARAMETERS ||--o{ MEASUREMENTS : "describes"
    PARAMETERS ||--o{ SENSORS : "measured by"
    PARAMETERS ||--o{ STANDARD_BREAKPOINTS : "has bands"
    STATIONS ||--o{ STATION_AQI_SNAPSHOTS : "has"
    STATIONS ||--o{ DAILY_AGGREGATES : "summarised in"
    PARAMETERS ||--o{ DAILY_AGGREGATES : "summarised in"
    COMPLAINT_CATEGORIES ||--o{ COMPLAINTS : "classifies"
    COMPLAINTS ||--o{ COMPLAINT_IMAGES : "has"
    COMPLAINTS ||--o{ COMPLAINT_STATUS_HISTORY : "has"
    COMPLAINTS ||--o{ COMPLAINT_COMMENTS : "has"
    COMPLAINTS ||--o{ DUPLICATE_CANDIDATES : "is checked in"
    COMPLAINTS |o--o{ COMPLAINTS : "primary of duplicates"
    COMPLAINTS ||--o{ AI_CLASSIFICATIONS : "gets"
    PROFILES ||--o{ ASSISTANT_CONVERSATIONS : "owns"
    ASSISTANT_CONVERSATIONS ||--o{ ASSISTANT_MESSAGES : "contains"
    PROFILES ||--o{ NOTIFICATIONS : "receives"
    PROFILES ||--o{ AUDIT_LOGS : "acts in"
    PROFILES ||--o{ AI_USAGE_LOG : "uses"

    DATA_SOURCES {
        int id PK
        text code
        text kind
        boolean is_simulated
        text status
    }
    MEASUREMENTS {
        bigint id PK
        int station_id FK
        int parameter_id FK
        numeric value
        text unit
        timestamptz measured_at
        int data_source_id FK
        text quality_flag
    }
    COMPLAINTS {
        uuid id PK
        text tracking_code
        uuid reporter_id FK
        int category_id FK
        text status
        numeric latitude
        numeric longitude
        uuid duplicate_of FK
        boolean is_demo
    }
```

### 11.4 Key indexes and constraints

- `measurements (station_id, parameter_id, measured_at DESC)` for chart queries.
- A unique constraint on `measurements (station_id, parameter_id, measured_at, data_source_id)` to stop duplicate readings.
- `measurements.unit` is `NOT NULL`, and ingestion rejects units not listed in `parameters.allowed_units`.
- `complaints (status, created_at)`, `complaints (category_id)`, `complaints (latitude, longitude)`, and a unique index on `tracking_code`.
- CHECK constraints for coordinate ranges, non-negative concentrations, and valid statuses and roles.
- Foreign keys declare ON DELETE behaviour. Child rows of complaints are never cascaded away because complaints are soft-deleted.

### 11.5 Database roles, grants and Row Level Security (DEC-19)

| Role                    | Purpose                                                   | Rules                                                                                                                                                                                |
| ----------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Owner (`postgres`)      | Migrations and one-time setup                             | Used from the developer's machine or CI only. **Never placed in the server's environment**                                                                                           |
| `ecotrack_api`          | The only role the running API uses                        | `LOGIN`, `NOSUPERUSER`, `NOCREATEDB`, `NOCREATEROLE`, `NOBYPASSRLS`. Only the grants listed below. Cannot create or alter tables. Its connection string (`DATABASE_URL`) is a secret |
| `anon`, `authenticated` | Supabase's built-in roles for its auto-generated Data API | All privileges on EcoTrack tables are revoked. RLS is on with no policies for them, so the Data API sees nothing                                                                     |
| `service_role` key      | A Supabase key, not used for SQL                          | Server only, for Auth admin and Storage operations (DEC-27)                                                                                                                          |

**Row Level Security in plain words.** RLS is a second lock on each table. We switch it on for every table and add one policy that lets `ecotrack_api` through. The _real_ decision about who may see or change what is made by explicit checks in Express (SEC-03). RLS exists so that if someone ever reaches the database through Supabase's public interface, they get nothing. **[VERIFY]** the connection string format for a custom role through Supabase's connection pooler in the current Supabase documentation.

**Grants for `ecotrack_api`** (S = select, I = insert, U = update, D = delete; ✘ = not granted)

| Table                                                                                                                           | S   | I   | U                   | D   | Why                                          |
| ------------------------------------------------------------------------------------------------------------------------------- | --- | --- | ------------------- | --- | -------------------------------------------- |
| `profiles`, `data_sources`, `stations`, `parameters`, `sensors`, `standard_breakpoints`, `complaint_categories`, `app_settings` | ✔   | ✔   | ✔                   | ✘   | Deactivate instead of delete                 |
| `measurements`                                                                                                                  | ✔   | ✔   | `quality_flag` only | ✔   | Delete is for the retention job only         |
| `station_aqi_snapshots`, `daily_aggregates`                                                                                     | ✔   | ✔   | ✔                   | ✔   | Regenerated by jobs                          |
| `complaints`, `hotspots`, `duplicate_candidates`, `ai_classifications`                                                          | ✔   | ✔   | ✔                   | ✘   | Complaints are soft-deleted                  |
| `complaint_images`                                                                                                              | ✔   | ✔   | ✘                   | ✘   | Evidence is kept                             |
| `complaint_status_history`, `complaint_comments`, `audit_logs`                                                                  | ✔   | ✔   | ✘                   | ✘   | Append-only                                  |
| `notifications`                                                                                                                 | ✔   | ✔   | ✔                   | ✔   | Read flags and 90-day cleanup                |
| `assistant_conversations`                                                                                                       | ✔   | ✔   | ✔                   | ✔   | Users delete their chats                     |
| `assistant_messages`, `ai_usage_log`                                                                                            | ✔   | ✔   | ✘                   | ✔   | Delete with the conversation or by retention |

### 11.6 Public and private data

| Public                                                                                                                                     | Private                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Stations, measurements, standards, categories, data source names, verified complaints (category, status, date, rounded location), hotspots | Reporter identity, descriptions and photos of complaints, internal notes, AI classifications, duplicate candidates, assistant chats, notifications, audit logs, API key hashes |

---

## 12. API requirements

The API is the only door to the data. Sign-up, login and password reset are handled directly by Supabase Auth, so EcoTrack builds no endpoints for them.

### 12.1 Conventions

| ID     | Rule                                                                                                                                                                      |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API-01 | Base path `/api/v1`. JSON in and out, except image uploads (multipart form data)                                                                                          |
| API-02 | Protected routes require `Authorization: Bearer <token>`. The server verifies the token on every request                                                                  |
| API-03 | Every body, query string and path parameter is validated with Zod. Invalid input returns 400 with field-level details                                                     |
| API-04 | Errors share one shape: `{ "error": { "code", "message", "details" } }`. Standard status codes: 200, 201, 400, 401, 403, 404, 409, 413, 429, 500                          |
| API-05 | List endpoints paginate (`page`, `limit`, maximum limit 100) and support filtering and sorting. Sort columns come from an allow-list                                      |
| API-06 | Timestamps are ISO 8601 in UTC. Coordinates are decimal degrees. Every measurement in a response includes its `unit` and `data_source`                                    |
| API-07 | Rate limits are stricter on writes, uploads, AI routes, ingestion and job routes                                                                                          |
| API-08 | CORS allows only the configured frontend origins                                                                                                                          |
| API-09 | The API is documented with OpenAPI and kept in sync with the code                                                                                                         |
| API-10 | Every request gets a request ID that appears in logs and error responses                                                                                                  |
| API-11 | **Route access manifest:** every route is registered together with its allowed roles. An automated test fails if any route is missing from the manifest (supports SEC-03) |
| API-12 | Public endpoints return explicit allow-listed fields only. They never return `SELECT *` rows                                                                              |
| API-13 | Write endpoints that jobs or devices may retry are idempotent                                                                                                             |

### 12.2 Endpoint catalogue

All paths are under `/api/v1` unless shown otherwise.

**Account and reference data**

| Method and path                                                           | Access    | Purpose                                                                  | Tier, phase |
| ------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------ | ----------- |
| GET `/me`, PATCH `/me`                                                    | Logged in | Read and update own profile                                              | MVP P1      |
| DELETE `/me`                                                              | Logged in | Request account deletion                                                 | V1 P8       |
| GET `/parameters`, `/standards`, `/complaint-categories`, `/data-sources` | Public    | Reference data. `/data-sources` shows name, kind and simulated flag only | MVP P2      |

**Monitoring**

| Method and path                         | Access         | Purpose                                                              | Tier, phase |
| --------------------------------------- | -------------- | -------------------------------------------------------------------- | ----------- |
| GET `/stations`, `/stations/:id`        | Public         | List (filter by type, status, area) or read one                      | MVP P2      |
| POST `/stations`, PATCH `/stations/:id` | Admin          | Create, update, deactivate                                           | MVP P2      |
| GET `/stations/:id/measurements`        | Public         | Readings by parameter, time range, interval                          | MVP P2      |
| GET `/stations/:id/aqi`                 | Public         | Latest AQI snapshot and history                                      | MVP P2      |
| POST `/measurements`                    | Officer, Admin | Add readings manually                                                | MVP P2      |
| POST `/measurements/import`             | Officer, Admin | CSV import with preview                                              | V1 P5       |
| GET `/map/features`                     | Public         | Stations and verified complaints inside a bounding box, with filters | MVP P4      |
| POST `/ingest/readings`                 | Device API key | Receive sensor readings (virtual or real)                            | ADV P6      |

**Complaints**

| Method and path                                                         | Access                | Purpose                                                | Tier, phase |
| ----------------------------------------------------------------------- | --------------------- | ------------------------------------------------------ | ----------- |
| POST `/complaints`                                                      | Logged in             | Create a complaint (multipart with images)             | MVP P3      |
| GET `/complaints/mine`                                                  | Logged in             | The caller's own complaints                            | MVP P3      |
| GET `/complaints`                                                       | Officer, Admin        | Queue with filters                                     | MVP P3      |
| GET `/complaints/:id`                                                   | Owner, Officer, Admin | One complaint with images and timeline                 | MVP P3      |
| PATCH `/complaints/:id/status`                                          | Officer, Admin        | Verify, reject, duplicate, in progress, resolve, close | MVP P3      |
| POST `/complaints/:id/claim`                                            | Officer               | Claim an unassigned verified complaint                 | MVP P3      |
| PATCH `/complaints/:id/assignment`                                      | Admin                 | Assign or reassign                                     | MVP P3      |
| POST `/complaints/:id/comments`                                         | Owner, Officer, Admin | Public update, or internal note for staff              | MVP P3      |
| POST `/complaints/:id/images`                                           | Owner, Officer, Admin | Add images                                             | V1 P5       |
| POST `/complaints/:id/reopen`                                           | Owner                 | Reopen within 7 days                                   | V1 P5       |
| GET `/complaints/similar`                                               | Logged in             | Similar nearby verified reports, no identity           | ADV P6      |
| GET `/complaints/:id/duplicates`, PATCH `/duplicate-candidates/:id`     | Officer, Admin        | Review duplicate suggestions                           | ADV P6      |
| POST `/complaints/:id/classify`, PATCH `/complaints/:id/classification` | Officer, Admin        | Re-run, accept or override AI                          | ADV P7      |

**Analytics, hotspots, notifications, assistant**

| Method and path                                            | Access                        | Purpose                          | Tier, phase |
| ---------------------------------------------------------- | ----------------------------- | -------------------------------- | ----------- |
| GET `/analytics/overview`, `/analytics/trends`             | Public (aggregates only)      | Dashboard data                   | MVP P4      |
| GET `/analytics/complaints`                                | Officer, Admin                | Complaint statistics             | MVP P4      |
| GET `/exports/complaints.csv`, `/exports/measurements.csv` | Officer, Admin                | CSV export with source and unit  | V1 P5       |
| GET `/hotspots`                                            | Public (labelled, aggregated) | Active hotspots                  | ADV P6      |
| PATCH `/hotspots/:id`                                      | Officer, Admin                | Dismiss, annotate, mark acted on | ADV P6      |
| GET `/notifications`, PATCH `/notifications/:id/read`      | Logged in                     | Notification centre              | MVP P3      |
| POST `/assistant/messages`                                 | Logged in                     | Send a message to EcoAssist      | ADV P7      |
| GET and DELETE `/assistant/conversations`                  | Logged in                     | List or delete own chats         | ADV P7      |

**Administration and system**

| Method and path                                                                    | Access     | Purpose                                           | Tier, phase |
| ---------------------------------------------------------------------------------- | ---------- | ------------------------------------------------- | ----------- |
| GET `/admin/users`, PATCH `/admin/users/:id/role`, PATCH `/admin/users/:id/status` | Admin      | User management with last-admin protection        | MVP P1      |
| PUT `/admin/standards/:id`, PATCH `/admin/data-sources/:id`                        | Admin      | Edit standards, update source verification status | V1 P5       |
| GET `/admin/audit-logs`, GET and PUT `/admin/settings`                             | Admin      | Audit and configuration                           | V1 P5       |
| POST `/internal/jobs/:name` (outside `/api/v1`)                                    | Job secret | Run a scheduled job                               | V1 P5       |
| GET `/health`                                                                      | Public     | Uptime check                                      | MVP P0      |

---

## 13. Security and privacy requirements

Security is where beginners most often get hurt, so each item here is a requirement. Use the OWASP Top 10 as a review checklist before each release.

| ID     | Area                       | Requirement                                                                                                                                                                                                                                                                                                                                                                   | Tier | Phase |
| ------ | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ----- |
| SEC-01 | Authentication             | The server verifies token signature and expiry on every protected request (using Supabase's verification, **[VERIFY]** the current recommended method). It never trusts a role sent by the browser                                                                                                                                                                            | MVP  | P1    |
| SEC-02 | Authentication             | Email verification is required. Password minimum length is 8 (12 recommended). Login attempts are rate-limited. CAPTCHA protects registration and reporting                                                                                                                                                                                                                   | MVP  | P1    |
| SEC-03 | **Explicit authorisation** | Deny by default. Every route declares its roles (API-11) and calls a policy function for resource-level rules (for example "a citizen may read only their own complaint", "an officer may change status only on complaints assigned to them"). Every policy has automated tests. This is the primary access control, and RLS is only a safety net                             | MVP  | P1    |
| SEC-04 | Database                   | The API connects as the restricted role `ecotrack_api` with the grants in Section 11.5. Migrations run only as the owner from a developer machine or CI                                                                                                                                                                                                                       | MVP  | P0    |
| SEC-05 | Injection                  | Parameterised SQL only. String-built queries are forbidden. Dynamic sort columns come from allow-lists                                                                                                                                                                                                                                                                        | MVP  | P1    |
| SEC-06 | Input                      | Validate all input with Zod. Limit JSON body size (goal: 100 KB) and upload sizes                                                                                                                                                                                                                                                                                             | MVP  | P1    |
| SEC-07 | Output                     | Never render user text as raw HTML. No `dangerouslySetInnerHTML` for user content. A Content Security Policy header limits where scripts can load from                                                                                                                                                                                                                        | MVP  | P1    |
| SEC-08 | Uploads                    | Check type by file content, enforce size and count limits, rename files randomly, strip EXIF, resize, store in a private bucket, serve by short-lived signed links. Staff can hide an inappropriate image                                                                                                                                                                     | MVP  | P3    |
| SEC-09 | Secrets                    | No secrets in Git or frontend code. Use environment variables. Enable GitHub secret scanning and push protection. Rotate any key that has been exposed. The service-role key is used only as described in DEC-27                                                                                                                                                              | MVP  | P0    |
| SEC-10 | Transport                  | HTTPS everywhere, security headers through helmet, a strict CORS allow-list                                                                                                                                                                                                                                                                                                   | MVP  | P1    |
| SEC-11 | Abuse                      | Rate limits per IP and per user. AI quotas. Ingestion rate limits                                                                                                                                                                                                                                                                                                             | MVP  | P1    |
| SEC-12 | Privacy                    | Collect the minimum personal data. Hide reporter identity from the public and from officers' email view. Round public coordinates to about 100 m. Warn users not to photograph identifiable people or number plates. Publish a privacy policy and terms before any public launch **[VERIFY]** obligations under applicable Indian data-protection law with a qualified person | V1   | P8    |
| SEC-13 | AI                         | Complaint text and chat messages are untrusted data, never instructions. Model output is validated against a schema. EcoAssist tools are read-only and scoped to public data or the caller's own data. No secrets, contact details or other users' data appear in prompts. A kill switch exists                                                                               | ADV  | P7    |
| SEC-14 | Audit                      | Role changes, user deactivation, status changes, assignments, standard edits, exports, hotspot actions and setting changes are written to `audit_logs`                                                                                                                                                                                                                        | MVP  | P1    |
| SEC-15 | Supply chain               | Commit lockfiles, run `npm audit`, enable Dependabot, and review any new package before adding it                                                                                                                                                                                                                                                                             | MVP  | P0    |
| SEC-16 | Devices                    | One API key per device, random and long, shown once, stored hashed, revocable. Ingestion payloads are schema-validated and rate-limited                                                                                                                                                                                                                                       | ADV  | P6    |
| SEC-17 | Recovery                   | Backups exist and a restore has been rehearsed. A short written plan covers a leaked key or a data breach                                                                                                                                                                                                                                                                     | V1   | P8    |
| SEC-18 | Jobs                       | `/internal/jobs/:name` requires the job secret in a header (compared in constant time), is not exposed to browsers, and every job is idempotent                                                                                                                                                                                                                               | V1   | P5    |
| SEC-19 | Demo accounts              | Demo authority credentials are strong, never committed or pasted into chats, and rotated before any public demo                                                                                                                                                                                                                                                               | MVP  | P1    |
| SEC-20 | Logging                    | Logs never contain tokens, passwords, keys or personal data. Errors returned to clients never include stack traces                                                                                                                                                                                                                                                            | MVP  | P1    |
| SEC-21 | Public data                | Public endpoints use allow-listed fields (API-12) so private columns cannot leak by accident                                                                                                                                                                                                                                                                                  | MVP  | P2    |

---

## 14. Data source plan for Chennai and verification

### 14.1 Principles

- **[DECISION]** EcoTrack uses public APIs, government datasets and clearly labelled simulated data (DEC-08).
- **No source is trusted until it has been verified** (Section 14.3). Every source has a row in `data_sources` with a status of `unverified`, `verified` or `unavailable`.
- Respect each source's terms of use, licence, rate limits and attribution rules. Never scrape a website in a way its terms forbid.
- If no real source is verified for a pollution type, EcoTrack says so and shows simulated data only (SIM-07). The MVP must work with simulated data alone.

### 14.2 Candidate source register (all unverified)

What is written below comes from public pages read on 10 December 2026. It is a starting point for the verification spike, **not** proof that any API works.

| ID    | Source                                                                         | Covers                                                                                                                               | What public pages indicated                                                                                                                                                                                                                                                                 | Concerns to check                                                                             | Status                       |
| ----- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------- |
| DS-01 | CPCB real-time AQI through India's Open Government Data platform (data.gov.in) | Air: AQI and pollutants by station, hourly                                                                                           | The catalogue page for "Real time Air Quality Index from various locations" lists hourly granularity, and at the time of reading stated that no API existed for the resource and offered a "Request API" button. Third-party tutorials describe querying a resource with a personal API key | Does a working API exist now? Are Chennai stations included? Update frequency? Rate limits?   | UNVERIFIED                   |
| DS-02 | CPCB's own air quality portal                                                  | Air: official dashboards                                                                                                             | No public API was confirmed in this review                                                                                                                                                                                                                                                  | Terms of use. Use only for manual cross-checking unless an API or data download is documented | UNVERIFIED                   |
| DS-03 | OpenAQ                                                                         | Air: aggregated government and other monitors                                                                                        | Documentation says a free API key is needed (sent in an `X-API-Key` header)                                                                                                                                                                                                                 | Chennai coverage, data delay, licence per provider, current API version and limits            | UNVERIFIED                   |
| DS-04 | World Air Quality Index (aqicn.org) data platform                              | Air: includes a Chennai station                                                                                                      | Requires a token. The station page says data are unvalidated and it carries usage terms                                                                                                                                                                                                     | Terms for non-commercial or educational use, attribution, rate limits                         | UNVERIFIED                   |
| DS-05 | Noise: CPCB National Ambient Noise Monitoring Network and TNPCB projects       | Noise: Chennai is one of the seven NANMN cities. TNPCB also commissioned a real-time noise mapping study for Chennai with IIT Madras | The network and study exist. A public machine-readable feed was not confirmed                                                                                                                                                                                                               | Is there any current public data or API? Otherwise use periodic reports as CSV                | UNVERIFIED                   |
| DS-06 | Water: CPCB and TNPCB monitoring reports and datasets                          | Water: rivers and water bodies around Chennai                                                                                        | No real-time public API was identified in this review. Such data is typically periodic                                                                                                                                                                                                      | Frequency, format, station locations, licence. Expect CSV import or simulated data            | UNVERIFIED                   |
| DS-07 | data.gov.in downloadable CSV datasets                                          | Air, water, noise (varies)                                                                                                           | Available as downloads where published                                                                                                                                                                                                                                                      | Licence, freshness, relevance to Chennai                                                      | UNVERIFIED                   |
| DS-08 | **Simulated**: seed script (P2) and virtual sensors (P6)                       | All types                                                                                                                            | Created by EcoTrack. Always available                                                                                                                                                                                                                                                       | None. Always labelled (Section 9.1)                                                           | n/a, simulated by definition |

### 14.3 Verification checklist (per source)

A source becomes `verified` only when every applicable item is ticked and recorded:

- [ ] Terms of use and licence permit our use (educational or demo, public display, attribution)
- [ ] Authentication method understood. Key obtained and stored only in environment variables
- [ ] Chennai stations or records are actually present
- [ ] Update frequency and typical delay are known
- [ ] Fields, units and averaging periods are documented and mapped to our parameters (including unit conversions)
- [ ] Rate limits and quotas are known, and our planned usage fits
- [ ] A sample response has been saved **without keys** in `docs/samples/`
- [ ] Failure behaviour tested (timeout, empty result, invalid key)
- [ ] Attribution text recorded in `data_sources.attribution_text`

### 14.4 Phase 0 verification spike

A time-boxed task (goal: 2 to 3 days) in Phase 0.

1. Work through the checklist for DS-01, DS-03, DS-04 and the best noise and water candidates.
2. Record the outcome for each source as **Go**, **No-go** or **Later** in `docs/data-source-spike.md`, with dates.
3. Update the `data_sources` rows and the register above (a docs-only pull request).
4. Decide the real-data plan per pollution type. If nothing is verified for a type, the plan is simulated data plus CSV import of any downloadable dataset.

### 14.5 Import rules (V1, Phase 5)

- One adapter module per source, all with the same interface: fetch, map to parameters and units, return measurement rows.
- Normalise units at import (FR-MON-04), skip duplicates, and flag suspicious values.
- Use timeouts, retries with backoff, and respect rate limits. Never hammer a public service.
- Record the last successful import per source. The admin overview shows sources that have gone silent.
- Show the attribution text wherever the data appears.

---

## 15. Engineering practices: Git, quality and secrets

### 15.1 Git rules (DEC-22)

**Genuine, incremental commits from the very first setup step.**

- Commit when something small works. A good commit is one logical change you can describe in one sentence. Aim for several commits per working session, not one per week.
- **History must be honest.** Do not squash weeks of work into one commit, do not dump AI-generated code in bulk, do not backdate commits, and do not invent history. Understand and test code before committing it.
- Use [Conventional Commits](https://www.conventionalcommits.org/) messages: `feat:`, `fix:`, `docs:`, `chore:`, `test:`, `refactor:`, `ci:`. Mention the requirement ID where it applies, for example `feat(reporting): validate image type by content (FR-REP-03)`.
- `main` is always working and protected. Work happens on short-lived branches such as `feature/FR-REP-03-image-upload` and merges through pull requests, even when you are the only developer.
- Never force-push to `main`. Tag the end of each phase (for example `v0.4.0` for the MVP).

### 15.2 Never commit secrets

| Rule                     | Detail                                                                                                                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `.gitignore` first       | The first commit includes a `.gitignore` covering `.env`, `.env.*` (except `.env.example`), `node_modules/`, build output, logs and local upload folders                                         |
| Examples only            | `.env.example` files list variable names with empty or fake values                                                                                                                               |
| Frontend is public       | Anything in `client/` and any `VITE_` variable is visible to every visitor. Only public values belong there                                                                                      |
| Scanning                 | Turn on GitHub secret scanning and push protection if available for the repository **[VERIFY]**. Optionally add a local pre-commit scanner such as gitleaks                                      |
| Chats                    | Never paste real keys, passwords, tokens or connection strings into ChatGPT, Claude, issues or pull requests. Use placeholders                                                                   |
| If a secret is committed | **Treat it as compromised.** First revoke or rotate it at the provider, then update the environment, and only then clean the history if needed. Removing it from Git does not make it safe again |

### 15.3 Suggested first commits (Phase 0)

These are examples of the size and style to aim for, not commands to copy.

1. `chore: initialise repository with README and .gitignore`
2. `docs: add SRS v1.0`
3. `chore: document environment variable and secret-handling rules`
4. `chore(client): scaffold React app with Vite`
5. `chore(server): scaffold Express app with health endpoint (NFR-OBS-01)`
6. `chore: add ESLint and Prettier`
7. `ci: add workflow that runs lint and tests`
8. `docs: record hosting choices in the decision register`
9. `docs: add data source spike report`
10. `chore(db): add first migration for roles and grants (SEC-04)`

### 15.4 Quality gates

A change is **done** when:

- The pull request names the requirement ID(s) and a reviewer (or a careful self-review checklist) has looked at it.
- Input is validated, permissions are checked, and permission rules have tests (SEC-03).
- No secrets, no commented-out experiments, no unrelated changes.
- It works on a phone-sized screen and with the keyboard only, and has loading, empty and error states.
- This SRS and the API documentation are updated if behaviour changed.

**Mandatory automated tests:** permission rules, complaint lifecycle transitions, the AQI function, unit validation, and the retention and aggregation jobs once they exist. A route that is missing from the access manifest fails the build (API-11).

### 15.5 Documentation kept in the repository

| File                        | Purpose                                                                        |
| --------------------------- | ------------------------------------------------------------------------------ |
| `README.md`                 | What EcoTrack is, how to run it, how to set environment variables (names only) |
| `docs/SRS.md`               | This document                                                                  |
| `docs/data-source-spike.md` | Phase 0 data source results                                                    |
| `docs/validation/`          | Evidence for each goal that becomes verified (Section 10)                      |
| `docs/decisions/`           | Optional short notes explaining why a major decision was made                  |

### 15.6 Working safely with AI assistants

- Ask for one small step at a time, and ask the assistant to explain it before you commit it.
- Read generated code. If you cannot explain it, simplify it or ask again.
- Give assistants this SRS as context, and remind them of Section 0.2.
- Record decisions in Section 3, not only in chat history.

---

## 16. Phased development roadmap

### 16.1 Approach

Build in thin vertical slices: each phase delivers something that works from the screen down to the database. **The MVP is the end of Phase 4** (DEC-23). Advanced features (P6 and P7) start only after the MVP scenario in Section 4.1 passes.

Estimates assume part-time work by a beginner and include learning time. **They are goals, not promises** (DEC-21). Expect to be at the upper end, and treat any phase that overruns by 50% as a signal to cut scope, not to work faster.

| Phase | Name                                           | Goal duration | Tier | Git tag at the end |
| ----- | ---------------------------------------------- | ------------- | ---- | ------------------ |
| P0    | Foundations and data source spike              | 1 to 2 weeks  | MVP  | `v0.0.1`           |
| P1    | Accounts and roles                             | 1 to 2 weeks  | MVP  | `v0.1.0`           |
| P2    | Monitoring data core and AQI                   | 2 to 3 weeks  | MVP  | `v0.2.0`           |
| P3    | Reporting, verification and complaint tracking | 3 to 4 weeks  | MVP  | `v0.3.0`           |
| P4    | Map, dashboards and refresh                    | 2 to 3 weeks  | MVP  | **`v0.4.0` = MVP** |
| P5    | Real data and operations                       | 2 to 3 weeks  | V1   | `v0.5.0`           |
| P6    | Smart features without AI                      | 3 to 4 weeks  | ADV  | `v0.6.0`           |
| P7    | AI features                                    | 3 to 4 weeks  | ADV  | `v0.7.0`           |
| P8    | Hardening and launch                           | 2 to 3 weeks  | V1   | `v1.0.0`           |

Cumulative goal: MVP in about **9 to 14 weeks**, full v1.0 in about **19 to 28 weeks**.

### 16.2 Decision gates

| Gate | Decision                              | Needed before |
| ---- | ------------------------------------- | ------------- |
| DG-1 | AI provider (criteria in Section 9.9) | P7            |
| DG-2 | Free-tier hosts for frontend and API (**decided**, DEC-28) | End of P0     |
| DG-3 | Scheduler approach (Section 7.6)      | P5            |
| DG-4 | Map tile and geocoding providers      | P3            |

### 16.3 Phase details

**P0. Foundations and data source spike**

- Repository, `.gitignore`, README, Node and Git set up, and the first commits (Section 15.3).
- Client and server scaffolds, a `/health` endpoint, ESLint, Prettier, a CI workflow.
- Supabase project (free plan). First migration creating the restricted role and grant skeleton (SEC-04). Environment variable handling (SEC-09).
- An end-to-end slice: React page calls Express, which reads one row through `ecotrack_api`. Deployed once on the platforms chosen in DEC-28 (Section 6.4). DG-2 decided.
- Data source verification spike and report (Section 14.4). FR-DIS-03.
- **Done when:** the slice runs locally and online, CI is green, no secrets are in Git, the spike report is committed.

**P1. Accounts and roles**

- FR-AUTH-01 to 05, FR-ROLE-01 to 05, FR-ADM-01.
- SEC-01, 02, 03, 05, 06, 10, 11, 14, 19, 20. Route access manifest (API-11) and the first permission tests.
- **Done when:** a citizen, a demo officer and an admin each see only what the matrix allows, the last admin cannot be removed, and permission tests pass.

**P2. Monitoring data core and AQI**

- `data_sources`, `parameters`, `stations`, `measurements` (with unit), `standard_breakpoints` seeded after Appendix A is verified.
- FR-MON-01 to 12, FR-AQI-01 to 04, FR-ADM-02, FR-DIS-01, SEC-21.
- A seed script for simulated stations, readings and demo complaint categories. A basic station page with a Recharts chart.
- **Done when:** a seeded station shows the correct AQI, category and dominant pollutant (matching worked examples), units are shown everywhere, and simulated data is badged.

**P3. Reporting, verification and complaint tracking**

- FR-REP-01 to 06, FR-CMP-01 to 07, FR-NOT-01 to 03, FR-ROLE-06, FR-ADM-03, FR-REF-03.
- Map pin picker, image upload pipeline (SEC-08), tracking codes, verification queue, status workflow, in-app notifications. DG-4 decided.
- **Done when:** a citizen reports, an officer verifies and resolves, and the citizen sees every step. Lifecycle and permission tests pass.

**P4. Map, dashboards and refresh (MVP complete)**

- FR-MAP-01 to 06, FR-CMP-08, FR-ANA-01 to 04, FR-ADM-04, FR-REF-01, 02, 04, 06, FR-DIS-02.
- About page, legend, clustering, viewport queries, periodic refresh with "Data as of" labels.
- **Done when:** the full MVP scenario in Section 4.1 passes on the deployed free-tier app. Tag `v0.4.0`.

**P5. Real data and operations**

- FR-MON-13 to 15, FR-ADM-05 to 08, FR-REF-05, FR-REP-07, 08, FR-CMP-09, 10, FR-ANA-05, FR-MAP-07, FR-NOT-04, SEC-18.
- Adapters for sources that passed the spike. Scheduler (DG-3). Daily aggregates and retention jobs (NFR-CAP-01). Weekly backup routine (NFR-REL-01).
- **Done when:** verified sources import on schedule, the database stays within budget, and a silent source is visible to the admin.

**P6. Smart features without AI**

- Virtual IoT sensor network (FR-VIOT), pollution hotspot detection (FR-HOT), duplicate complaint detection stages 1 and 2 (FR-DUP), FR-REP-09, FR-MAP-08, SEC-16.
- **Done when:** NFR-DUPQ-01 and NFR-HOTQ-01 have been measured on their test sets, and simulated outputs are labelled everywhere.

**P7. AI features**

- DG-1 first. A mock `aiService` for development. AI complaint classification (FR-AI) and EcoAssist (FR-ECO), SEC-13.
- **Done when:** NFR-AIQ-01 to 03 have been measured, the kill switch and FAQ fallback work, and the app is fully usable with AI off.

**P8. Hardening and launch**

- Security review against the OWASP Top 10. Accessibility pass. Performance tests for NFR-PERF. A backup restore rehearsal. FR-AUTH-06 and 07, FR-NOT-05, SEC-12 and 17 (privacy policy, terms, incident plan).
- Re-run every goal in Section 10 and update its status. Final README and demo script.
- **Done when:** the launch checklist is complete and results are recorded in `docs/validation/`. Tag `v1.0.0`.

---

## 17. Risk register

| ID   | Risk                                                                                                      | Likelihood | Impact   | Mitigation                                                                                          |
| ---- | --------------------------------------------------------------------------------------------------------- | ---------- | -------- | --------------------------------------------------------------------------------------------------- |
| R-01 | **Scope is too large for one beginner** and the project stalls                                            | High       | High     | MVP first (DEC-23), scope tiers, cut ADV features before MVP features                               |
| R-02 | **Authorisation bugs** expose other people's complaints                                                   | Medium     | High     | SEC-03, access manifest, policy tests, restricted DB role                                           |
| R-03 | **A secret leaks**, including by being committed to Git                                                   | Medium     | Critical | Section 15.2, secret scanning, server-only keys, rotate immediately                                 |
| R-04 | **No real data source works for Chennai**                                                                 | High       | High     | Phase 0 spike, simulated data, CSV import (Section 14)                                              |
| R-05 | **Simulated data is mistaken for real data**                                                              | Medium     | High     | SIM-01 to SIM-07, badges, exports with source columns                                               |
| R-06 | **EcoTrack appears to be an official service**                                                            | Medium     | High     | Disclaimers (FR-DIS), no logos, "Demo Authority" labels, neutral names                              |
| R-07 | **Free-tier limits:** projects pause, servers sleep, no automated database backups | High       | Medium   | Sections 6.3 and 6.4 (DEC-28), waking-up UI, manual backup routine (NFR-HOST-12), activity check (NFR-HOST-13) |
| R-08 | **The free database fills up** with simulated readings                                                    | Medium     | Medium   | Retention rules and 15-minute default interval (NFR-CAP-01), size shown in admin                    |
| R-09 | **AI cost, abuse or wrong output**                                                                        | Medium     | Medium   | Human-in-the-loop, quotas, spending cap, kill switch, schema validation, DG-1                       |
| R-10 | **EcoAssist gives unsafe health advice**                                                                  | Medium     | High     | Seeded CPCB messages only, data from tools, scope limits, disclaimer, refusal tests                 |
| R-11 | **Privacy harm:** photos with faces or number plates, exact home locations, retaliation against reporters | Medium     | High     | EXIF stripping, rounded public coordinates, hidden reporter identity, staff can hide images, SEC-12 |
| R-12 | **Spam, fake or malicious reports**                                                                       | High       | Medium   | Login required (DEC-10), rate limits, CAPTCHA, verification before public display                   |
| R-13 | **Authentication emails are limited** on the free plan, which blocks email verification and resets        | Medium     | Medium   | **[VERIFY]** current limits early in P1. Plan a free custom email provider if needed                |
| R-14 | **Wrong AQI breakpoints or logic**                                                                        | Medium     | High     | Verify Appendix A against CPCB, worked-example tests, label the method on screen                    |
| R-15 | **Unit mix-ups** (µg/m³ vs mg/m³, ppb vs µg/m³)                                                           | Medium     | High     | Mandatory unit, allowed-unit lists, defined conversions only (FR-MON-04)                            |
| R-16 | **Map tile or geocoding usage policies** are broken                                                       | Medium     | Medium   | DG-4, provider free tiers, attribution, caching                                                     |
| R-17 | **Scheduled jobs are unreliable** because the free host sleeps                                            | High       | Medium   | DG-3, HTTP-triggered or database-side jobs, idempotent jobs, "source silent" alerts                 |
| R-18 | **Beginner overload or burnout**                                                                          | High       | High     | Small steps, frequent commits, tiers, honest estimates                                              |
| R-19 | **False hotspots or duplicates**                                                                          | Medium     | Medium   | Distinct-reporter rule, editable thresholds, staff review, NFR-HOTQ-01 and NFR-DUPQ-01              |
| R-20 | **Vendor lock-in or free-tier withdrawal**                                                                | Medium     | Medium   | Standard SQL, migrations in Git, thin wrappers around Auth, Storage and AI                          |
| R-21 | **Data licence or attribution breach**                                                                    | Medium     | Medium   | Checklist in Section 14.3, attribution text stored and displayed                                    |
| R-22 | **Assistants drift from this SRS** (ChatGPT and Claude giving conflicting advice)                         | Medium     | Medium   | Section 0.2, decision register, change process                                                      |
| R-23 | **Vercel Hobby terms:** the plan is for non-commercial personal use, can be changed or ended, and projects can be terminated without notice | Low | Medium | Portable static build (NFR-HOST-15). Re-check eligibility if the purpose changes (OQ-13). Only public code and settings on Vercel |
| R-24 | **First-deployment configuration errors:** wrong CORS origin, missing SPA rewrite, missing `VITE_` variable at build time, wrong Supabase redirect URL | High | Medium | NFR-HOST-04, 06, 07 and 08. A written checklist, and a test of direct links, CORS and login straight after the first deploy |

---

## 18. Open questions

### 18.1 Resolved by v1.0

| v0.1 question           | Resolution                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------------ |
| Target region           | Chennai (DEC-06)                                                                                 |
| Pollution standard      | CPCB National AQI, Indian noise limits, water references to be confirmed (DEC-07, Section 9.4)   |
| Data sources            | Public APIs, government datasets, simulated data, with a verification spike (DEC-08, Section 14) |
| Who are the authorities | Simulated accounts (DEC-09)                                                                      |
| Anonymous reporting     | No, login required (DEC-10)                                                                      |
| Moderation              | Officers and admin verify before public display (DEC-11)                                         |
| LLM provider            | Deferred to DG-1 (DEC-17)                                                                        |
| Notification channels   | In-app only (DEC-15)                                                                             |
| Languages               | English first (DEC-12)                                                                           |
| Hosting                 | Free tiers (DEC-13)                                                                              |
| Admin hierarchy         | Single level (DEC-14)                                                                            |
| Real-time updates       | Periodic refresh (DEC-16)                                                                        |
| Offline reporting       | Deferred (FUT)                                                                                   |
| Success metrics         | Goals in Section 2.4                                                                             |

### 18.2 Still open

| ID    | Question                                                                                                                                                                               | Needed by  |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| OQ-02 | Which real data sources pass the verification spike? This sets the real-versus-simulated mix                                                                                           | End of P0  |
| OQ-03 | Which scheduler approach (DG-3)?                                                                                                                                                       | P5         |
| OQ-04 | Which map tile and geocoding providers (DG-4)?                                                                                                                                         | P3         |
| OQ-05 | Which AI provider (DG-1)?                                                                                                                                                              | P7         |
| OQ-06 | What are the names and locations of the simulated and virtual Chennai stations? Use neutral names such as "Virtual sensor 03" or neighbourhood labels that do not imply a real station | P2         |
| OQ-07 | Which noise zone type applies to each station?                                                                                                                                         | P2         |
| OQ-08 | Which water reference limits apply? Drinking-water limits suit tap or borewell points, while surface water bodies use different criteria                                               | P2         |
| OQ-09 | Final list of complaint categories and simulated departments                                                                                                                           | P3         |
| OQ-10 | Final retention periods and size budget                                                                                                                                                | P5         |
| OQ-11 | Are Supabase's built-in authentication emails enough, or is a custom email provider needed?                                                                                            | P1         |
| OQ-12 | Wording of the privacy policy, terms and disclaimer, and who reviews them                                                                                                              | P8         |
| OQ-13 | What is the intended audience and purpose of the launch (portfolio, coursework, community pilot)? This affects legal and moderation effort                                             | P5         |
| OQ-14 | Should Tamil or other languages follow, and when?                                                                                                                                      | After v1.0 |
| OQ-15 | Is predictive analytics worth doing after 3 months of real data?                                                                                                                       | After v1.0 |

### 18.3 Resolved since v1.0

| ID    | Resolution                                                                                                                      |
| ----- | ------------------------------------------------------------------------------------------------------------------------------- |
| OQ-01 | Free hosts for the frontend and the API: Vercel Hobby and a Render free web service (DEC-28, Section 6.4), decided 12 December 2026 |

---

## 19. Glossary

| Term                 | Meaning                                                                                      |
| -------------------- | -------------------------------------------------------------------------------------------- |
| ADV                  | Scope tier for advanced features built after the MVP                                         |
| AQI                  | Air Quality Index, a single number summarising air pollution                                 |
| CPCB                 | Central Pollution Control Board of India                                                     |
| TNPCB                | Tamil Nadu Pollution Control Board                                                           |
| National AQI         | CPCB's index with six categories from Good to Severe, launched in 2014                       |
| PM2.5, PM10          | Airborne particles smaller than 2.5 and 10 micrometres                                       |
| µg/m³, mg/m³         | Micrograms and milligrams per cubic metre, units for air concentrations                      |
| dB(A)                | Decibels weighted to how human ears hear sound                                               |
| Leq, LAeq            | Equivalent continuous sound level over a period, the right way to average noise              |
| NANMN                | CPCB's National Ambient Noise Monitoring Network                                             |
| TDS, DO, BOD         | Total dissolved solids, dissolved oxygen, biochemical oxygen demand (water quality measures) |
| Data source          | A row in `data_sources` that says where data came from and whether it is simulated           |
| Simulated            | Data created by EcoTrack's seed script or virtual sensors, never real measurements           |
| Virtual sensor       | A software sensor that behaves like an IoT device but produces simulated readings            |
| Hotspot              | A place with accumulating evidence of pollution, detected by rules                           |
| EcoAssist            | EcoTrack's AI chat assistant                                                                 |
| Decision gate        | A planned decision point with criteria, before a phase starts                                |
| JWT                  | JSON Web Token, the signed token that proves who a user is                                   |
| RLS                  | Row Level Security, database rules about which rows a role may read or change                |
| REST                 | A common style for designing web APIs                                                        |
| EXIF                 | Hidden metadata in photos, which can include GPS coordinates                                 |
| Polling              | The browser asking the server for fresh data at regular intervals                            |
| Idempotent           | Safe to run twice with the same result                                                       |
| Soft delete          | Marking a row as deleted instead of removing it                                              |
| Migration            | A numbered SQL file that changes the database structure                                      |
| Monorepo             | One repository holding all parts of the project                                              |
| Conventional Commits | A simple format for commit messages                                                          |
| MVP                  | Minimum viable product, the smallest version people can actually use                         |
| SRS                  | Software Requirements Specification, this document                                           |

---

## Appendix A. CPCB National AQI reference

**[VERIFY]** Check every value against CPCB's _National Air Quality Index_ report (2014) before seeding `standard_breakpoints` (a Phase 2 task). The first-row values were cross-checked against a public summary of the index. The rest follow the commonly published table and must be confirmed.

Concentrations are in µg/m³, except CO in mg/m³. Averaging: 24 hours, except O3 and CO (8 hours).

| Category     | AQI        | PM10 (24 h) | PM2.5 (24 h) | NO2 (24 h) | O3 (8 h)   | CO (8 h)   | SO2 (24 h)   | NH3 (24 h)     | Pb (24 h)  |
| ------------ | ---------- | ----------- | ------------ | ---------- | ---------- | ---------- | ------------ | -------------- | ---------- |
| Good         | 0 to 50    | 0 to 50     | 0 to 30      | 0 to 40    | 0 to 50    | 0 to 1.0   | 0 to 40      | 0 to 200       | 0 to 0.5   |
| Satisfactory | 51 to 100  | 51 to 100   | 31 to 60     | 41 to 80   | 51 to 100  | 1.1 to 2.0 | 41 to 80     | 201 to 400     | 0.6 to 1.0 |
| Moderate     | 101 to 200 | 101 to 250  | 61 to 90     | 81 to 180  | 101 to 168 | 2.1 to 10  | 81 to 380    | 401 to 800     | 1.1 to 2.0 |
| Poor         | 201 to 300 | 251 to 350  | 91 to 120    | 181 to 280 | 169 to 208 | 10.1 to 17 | 381 to 800   | 801 to 1,200   | 2.1 to 3.0 |
| Very Poor    | 301 to 400 | 351 to 430  | 121 to 250   | 281 to 400 | 209 to 748 | 17.1 to 34 | 801 to 1,600 | 1,201 to 1,800 | 3.1 to 3.5 |
| Severe       | 401 to 500 | above 430   | above 250    | above 400  | above 748  | above 34   | above 1,600  | above 1,800    | above 3.5  |

**Health messages to seed** (paraphrased from CPCB, **[VERIFY]** wording):

| Category     | Message                                                                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Good         | Minimal impact                                                                                                                                    |
| Satisfactory | May cause minor breathing discomfort to sensitive people                                                                                          |
| Moderate     | May cause breathing discomfort to people with lung disease such as asthma, and discomfort to people with heart disease, children and older adults |
| Poor         | May cause breathing discomfort to most people on prolonged exposure, and discomfort to people with heart disease                                  |
| Very Poor    | May cause respiratory illness on prolonged exposure                                                                                               |
| Severe       | May affect healthy people and seriously affect those with existing diseases                                                                       |

**Display colours:** Good dark green, Satisfactory light green, Moderate yellow, Poor orange, Very Poor red, Severe maroon. The category name is always shown as text too (NFR-ACC-01).

---

## Appendix B. Noise and water reference limits

### B.1 Ambient noise limits in India

Source: Noise Pollution (Regulation and Control) Rules, 2000, as reproduced in CPCB documents and published papers. Limits are in dB(A) Leq. Day is 06:00 to 22:00, night is 22:00 to 06:00. **[VERIFY]** against the current rules.

| Zone type        | Day | Night |
| ---------------- | --- | ----- |
| Industrial area  | 75  | 70    |
| Commercial area  | 65  | 55    |
| Residential area | 55  | 45    |
| Silence zone     | 50  | 40    |

A silence zone is an area around hospitals, educational institutions, courts, religious places or any area declared as such by the competent authority **[VERIFY]**. Zone assignment for each station is an admin decision (OQ-07).

### B.2 Water reference values (indicative, to be confirmed in Phase 2)

These come from the Bureau of Indian Standards drinking water specification (IS 10500) as commonly cited. **[VERIFY]** the current edition. They apply to **drinking water points**, not automatically to rivers or lakes.

| Parameter              | Unit | Acceptable limit | Permissible limit (if no alternative source) |
| ---------------------- | ---- | ---------------- | -------------------------------------------- |
| pH                     | none | 6.5 to 8.5       | no relaxation                                |
| Turbidity              | NTU  | 1                | 5                                            |
| Total dissolved solids | mg/L | 500              | 2,000                                        |

Dissolved oxygen, BOD, total coliform and other surface-water criteria come from CPCB's water quality criteria for designated best use. Their values are **not** set in this version and must be confirmed in Phase 2 (OQ-08). Temperature is informational and has no limit. A composite water quality index is FUT.

---

_End of document. Version 1.1, 14 December 2026._

## Implementation Decision: API Versioning

- All application API endpoints use the /api/v1 prefix.
- The health check endpoint is GET /api/v1/health.
- The previous /api/health endpoint is retired.
- The frontend uses VITE_API_URL as the API base URL.
- The health endpoint checks backend availability.
- Database readiness will be checked separately.
