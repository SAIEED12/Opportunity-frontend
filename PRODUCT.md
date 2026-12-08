# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A two-sided marketplace, with seekers and employers weighted equally (confirmed).

- **Job seekers and freelancers** anywhere in the world looking for either a salaried role or a short-term brief. They browse two boards, apply or bid once, and want to know where each submission stands.
- **Employers and clients** posting vacancies and project briefs. They manage an organization, publish listings, review applicants and proposals, and run the resulting work.
- **Admins** moderating accounts and verifying organizations.

## Product Purpose

One platform for jobs and freelance work worldwide, so vacancies, projects and applications live on one board instead of scattered across group chats and personal networks. Success means both sides complete their loop: a seeker finds work and can trace it from application to decision, and an employer or client posts, reviews and hires without leaving the platform.

## Positioning

A single board that carries both salaried vacancies and freelance briefs, with every submission keeping a durable status history and every freelance hire continuing into a milestone-tracked engagement. A jobs board or a freelance marketplace alone could not truthfully claim that continuous path.

## Operating Context

- Next.js App Router web frontend backed by a separate REST API (NestJS + PostgreSQL) at `API_BASE_URL` (default `http://localhost:5001/api`). The backend is not in this repository.
- Authentication is a JWT stored in the httpOnly `opp_session` cookie; the JWT payload carries roles, and `src/proxy.ts` gates protected routes by role. A second `opp_org` cookie records which organization the user is currently managing.
- Built for CSC4161, Advanced Programming in Web Technology — Group 05 · Section B · Fall 2026, as shipped in the site footer.
- Local/development deployment only; no paid production infrastructure (confirmed). No hosting, paid APIs, or paid assets should be assumed.

## Capabilities and Constraints

- **Roles:** `ADMIN`, `EMPLOYER`, `JOB_SEEKER`. Registration is open; every role lands on the shared `/dashboard`.
- **Jobs:** types `FULL_TIME`, `PART_TIME`, `CONTRACT`, `INTERNSHIP`, `TEMPORARY`, `REMOTE`; status `DRAFT`, `OPEN`, `CLOSED`; free-text search, type and location filters, pagination. Applications carry a resume link and cover letter, and move through `PENDING`, `REVIEWING`, `ACCEPTED`, `REJECTED`, `WITHDRAWN`, with a status history. Seekers can withdraw until a terminal status.
- **Projects (freelance briefs):** pricing `FIXED_PRICE` or `HOURLY`, a min/max budget with currency, status `DRAFT`, `OPEN`, `IN_PROGRESS`, `COMPLETED`, `CLOSED`; search and budget filters. Proposals carry a cover letter and proposed amount/rate and move through `SUBMITTED`, `ACCEPTED`, `DECLINED`, `WITHDRAWN`.
- **Engagements:** the working relationship after a proposal is accepted. Status `ACTIVE`, `COMPLETED`, `CANCELLED`; shared agreed terms editable by either party while active; milestones move `PENDING` → `SUBMITTED` → `DONE` with due dates; 1–5 star reviews unlock only after completion.
- **Organizations:** profile with description, website, logo URL, industry and location; a picker for users who manage more than one. Verification requests move `PENDING` → `APPROVED`/`REJECTED` by an admin, and the verified flag is public.
- **Professional profiles:** headline, bio, location and resume URL.
- **Admin:** user list with role changes and activation state; organization verification queue.
- **Guest access:** all public boards are readable without an account; applying, bidding, posting and reviewing require sign-in.
- **API limits that shape the UI:** engagement participants are returned as account ids only, so counterpart names cannot be shown there until the API exposes them. Errors from the API arrive as NestJS validation messages and are grouped by field.
- **Not present in this frontend:** payments, messaging/chat, file uploads (resume is a URL), notifications and saved searches.
- **Undecided:** no production deployment target, branding assets beyond the shipped wordmark, or analytics tooling has been decided.

## Brand Commitments

- Product name: **Opportunity** (shipped header, footer, metadata).
- Voice: plain, direct, second person, globally neutral; counts and statuses always come from the live API. Empty and error states state the absence plainly rather than dressing it up.
- No customer logos, testimonials, press or partner marks exist, and none may be invented.

## Evidence on Hand

- All copy in `src/app` and `src/components` is real, shipped product copy.
- Listings, organizations, users and engagement data come from the live backend; there are no seeded fixtures in this repository.
- No testimonials, case studies, benchmarks, pricing, press or social proof exist on hand. Future work must not fabricate them.

## Product Principles

1. **Keep the two sides balanced.** A change that helps seekers must not degrade the employer/client workflow, and vice versa.
2. **Every submission keeps its history.** Applications, proposals and milestones are judged by whether their status is legible at a glance and traceable over time.
3. **Show only what is true.** Never fabricate names, counts, ratings or proof; when the API does not supply something, say so in the interface.
4. **Verification is visible.** An unverified organization must read as unverified everywhere it appears.
5. **Stay globally neutral.** No country, region or currency is assumed anywhere in copy, labels or formatting; use each record's own currency and neutral location wording, and do not import any single market's hiring assumptions.
