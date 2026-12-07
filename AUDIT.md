# Platform audit & implementation status

_Audit of `Modern_School_Website.zip` (Figma Make export: Next.js 16 + Payload 4 beta + Tailwind 4). Status below is what was **verified by running it**, not what the code claims._

## 1. What existed (Phase 1–2)

| Area | State on arrival |
|---|---|
| Public website (home, about, academics, grades, management, teachers, calendar, admissions, news, gallery, contact, sports) | **Working**, typechecks, CMS-driven. Admissions + contact forms write to the DB. |
| Auth | Parent self-registration + login (JWT cookie). Roles: principal, administrator, teacher, parent, learner. |
| Portal | **Visual mock only.** Dashboard KPIs ("562 learners"), attendance bars, recent activity and every `/portal/[section]` table were hard-coded demo data; "Add new", "Export PDF", "Download summary" did nothing. |
| Database | 16 collections, **no `school` field anywhere** (single-tenant), no teacher↔class link, no assignments / submissions / live sessions / notifications / audit. DB and file storage are supplied by Figma's hosted Content API → cannot run or deploy on your own infrastructure. |
| Not present | Live classroom, recorded lessons, online assessments, parent verification, MFA, notifications, mobile API layer, backups, tests. |
| Assets | `public/prestwich-school-brand.png` and `school-hero.png` are 131-byte text stubs (broken images on login page); the real logo is `…brand.jpg`. |

## 2. Defects & security findings (fixed unless noted)

1. **Wrong class structure** – public site, `classParams` and the Classes schema used **A/B/C (24 classes)**; spec is **A/B (16)**. Fixed.
2. **Any logged-in user could read every protected document** (`read: authenticatedSchoolUser`). Now leadership-of-own-school or owner only; uploads MIME-restricted, `nosniff`.
3. **Teachers could read and edit all learners / marks / classes**; no teacher↔class assignment existed. Now `teacher-assignments` drive access; teachers see only assigned classes.
4. **Learners could not be represented as users** and had no scoped read. Added `learners.user`; a learner sees only their own record.
5. **Parent self-registration was instantly `active`.** Now anonymous sign-up is forced to `roles:['parent'], status:'pending'` server-side; a pending parent is denied all learner data until the office verifies/links children.
6. **Privilege escalation** – leadership could grant any role. Only a Super Admin can grant `super-admin`; leadership can only create accounts inside their own school.
7. **Staff e-mail/phone were public regardless of `showContactDetails`** (POPIA). Now field-gated.
8. **No brute-force protection** – added lockout (5 attempts / 10 min).
9. **No audit trail** – added immutable `audit-logs` (nobody, including Super Admin, can edit or delete).
10. **Duplicates** – attendance (learner+day) and submissions (assignment+learner) now unique.
11. _Open:_ `next.config.ts` has `typescript.ignoreBuildErrors: true` (Figma template default). Recommend turning off once CI is in place.

## 3. Module status

Legend: ✅ working & verified · 🟡 partial · ❌ not built

| # | Module | Status | Notes |
|---|---|---|---|
| 1 | Public website | ✅ | Unchanged apart from A/B fix. Verified all public routes return 200. |
| 2 | Multi-school tenancy | ✅ | `schools` + `school` on every school-owned record; DB-level `where` scoping. 8 isolation tests. |
| 3 | Roles & access | ✅ | super-admin, principal, deputy, administrator, hod, teacher, parent, learner. 52 access tests. |
| 4 | Super Admin portal | 🟡 | Schools list + cross-school learner/class views. School create/suspend via back-office admin only. No billing, storage, monitoring, backups UI. |
| 5 | School management portal | 🟡 | **Registration & allocation now built (Phase 5b):** register learners (class sets grade, capacity enforced, optional learner login, guardian account), register teachers/HODs (ID, qualifications, employment, optional public-directory entry), allocate teachers to class+subject, add subjects, transfer learners / change status, reset passwords. Plus classes (16 live counts), attendance, assignments, audit log. ❌ timetable, admissions review, calendar editor, reports, learner document uploads, bulk import. |
| 6 | Teacher portal | 🟡 | My classes, my learners, daily register, set/publish homework, mark submissions. ❌ timetable, materials, parent messaging, lesson plans, marks book. |
| 7 | Learner portal | 🟡 | Homework list, submit/save draft, status (6 states incl. derived Overdue), marks + feedback, attendance, notifications. ❌ file uploads on submission, online tests, timetable. |
| 8 | Parent portal | 🟡 | Linked children, child attendance, homework status, notifications. **Verification workflow built:** a self-registered parent is matched only to learners whose guardian e-mail the school recorded, and the office must confirm identity before access. ❌ child-switcher UI, reports, meeting requests, messaging, lesson progress. |
| 9 | Attendance | 🟡 | Capture, history, absence notification. ❌ teacher attendance, monthly reports/statistics. |
| 10 | Homework / assignments | 🟡 | End-to-end teacher→learner→teacher→parent verified in a browser. ❌ attachments UI, file submissions. |
| 11 | Online assessments | 🟡 | **Built and verified** (38 DB-level rules + 44 browser checks). Teacher builds tests (multiple choice, true/false, short, long; marks per question; time limit; open/close window; optional show-answers). Learners: one timed attempt, autosave, countdown, auto-submit at the deadline (server-enforced; late answers ignored). Multiple choice, true/false and short answers (against accepted-answer list) are **marked automatically**; long answers are marked by the teacher; per-question comments; results notify learner + parents; every marked test flows into the marks book. **Answer keys never leave the server** (field-level access + keys stripped from learner payloads; verified on API reads and on the delivered page source). Marks hidden until fully marked. Class report: average, highest/lowest, per-question success rate. Questions are frozen once a learner starts. ❌ **file-upload questions**, ❌ retakes, ❌ question bank / randomisation, ❌ abandoned attempts are closed lazily (on next visit) rather than by a timer job. |
| 12 | Live online classroom | 🟡 | **Built on LiveKit and verified against a real LiveKit server with real WebRTC (fake camera).** Teacher schedules (class + subject + title + description) → class and parents notified → 15-minute reminder (cron) → teacher starts → real-time video/audio, screen sharing, classroom chat, **hand raising**, **teacher-controlled microphones** (learners join muted; teacher allows/takes speaking, can remove), **digital whiteboard** (teacher draws, learners view, late joiners get history), teacher ends lesson for everyone. Only that class's active learners, the host teacher and own-school management (view-only supervisors) get a join token; parents, other classes, other schools and anyone before start/after end are refused. Per-learner attendance recorded from join/leave; **post-lesson report** (title, teacher, grade, class, subject, start, end, duration, invited / attended / absent, per-learner time, recording status). ❌ **Lesson recording** (needs LiveKit Egress + storage; the checkbox only records intent and the report says so), ❌ presentation upload (use screen share), ❌ low-bandwidth/audio-only toggle, ❌ not tested on real phones/networks, TURN/TLS, or with a full class load. |
| 13 | Recorded lessons | 🟡 | **Built and verified** (65 browser checks with a real S3-compatible store, real ffmpeg and real HLS playback in Chromium; 24 DB-level rules). Teacher creates lesson (classes, subject, topic) → direct-to-storage upload with progress and server-side validation (type, size, magic bytes; ffprobe in worker) → worker produces adaptive 360p/720p HLS + thumbnail → management approves/rejects (reason required) → teacher publishes now or schedules → class and parents notified once → learners watch with pause/resume, speed, data-saver, chapters, trim points, continue-where-you-stopped, completion tracking, downloadable PDFs/presentations → parents see progress (cannot watch). Every playlist/segment request is authorised; the bucket stays private. ❌ real cloud storage not tested (confirm bucket privacy yourself), ❌ H.264 playback only tested in Chromium, ❌ no virus scanning, ❌ deleting a lesson leaves files in storage, ❌ one worker only, ❌ no CDN/signed-cookie delivery for large schools, ❌ video editing is metadata only (chapters/trim), ❌ no subtitles, ❌ live-lesson recording still absent (can reuse this storage). |
| 14 | Notifications | 🟡 | In-app: new homework, marked, absence, **new live lesson, lesson starting soon (cron), lesson live now** — verified. ❌ email/SMS/WhatsApp/push, assignment-deadline reminders. |
| 15 | School calendar 2027 | 🟡 | Public page reads published events + term dates (correct). ❌ admin calendar UI / month grid / seed of holidays. |
| 16 | Marks book & term reports | 🟡 | **Built and verified.** Marks book: teachers capture marks for paper tests per class/subject (class-scoped, validated). Term reports: generated from the marks book into subject averages on the South African **CAPS 1–7 scale**, with term attendance and teacher comments; teachers generate/comment, **only management publishes** (published reports are locked); learners and parents are notified and can download a **PDF** (access = same rules as the portal; drafts never visible to learners/parents); class performance table for management. ❌ Grade R qualitative reporting (the 1–7 scale is not appropriate there), ❌ weighted assessments/exam weighting, ❌ class position/ranking, ❌ PDF is Latin-1 only (other characters print as `?`), ❌ no "class teacher" role (any allocated teacher can generate/comment). |
| 17 | Account security | 🟡 | Done: lockout, audit, field-level protection, admin-issued random temporary passwords with **forced change at first login**, change-password screen (current-password check, 10+ chars), admin password reset. ❌ MFA (flag exists, not enforced), **self-service forgot-password by e-mail**, **e-mail ownership verification**, backups, POPIA tooling. |
| 18 | Mobile app / API | ❌ | Payload already exposes REST/GraphQL with the same access rules, so a mobile client can reuse them; no app/push yet. |
| 19 | Deployment | 🟡 | Self-hosting switch (Postgres/SQLite) added; see `SELF_HOSTING.md`. **Production build not verified here** (sandbox cannot reach Google Fonts). |

> **Known limitation:** because e-mail delivery is not connected, e-mail addresses are not verified. That is why parent access always requires an office identity check rather than trusting a sign-up e-mail.

## 4. Remaining plan (in priority order)

1. ~~Phase 5b – Registration & allocation~~ **Done** (see above). Credentials are shown once on screen for the administrator to hand over; automatic delivery needs the e-mail/SMS integration (item 6).
2. ~~Phase 8 – Live teaching~~ **Largely done** (see row 12). Remaining: recording via LiveKit Egress, audio-only/low-data mode, load & mobile testing, production TURN/TLS.
3. ~~Phase 9 – Recorded lessons~~ **Done** (see row 13). Remaining: CDN delivery, storage clean-up on delete, virus scanning, live-lesson recording.
4. ~~Phase 11 – Assessments & reports~~ **Done** except file-upload questions and Grade R reporting (see rows 11, 16). File uploads for tests *and* assignments should be built together on the existing storage layer.
5. **Phase 10 – Parent extras**: child switcher, meetings, messaging.
6. **Notifications fan-out**: SMTP, SMS, WhatsApp Business, FCM/APNs, reminder jobs.
7. **Hardening (Phase 13)**: MFA (TOTP) for privileged roles, password reset flow, backups/restore drill, rate limiting, CI, load test.
8. **Phase 12 – Mobile**: React Native/Expo client against the existing API.
