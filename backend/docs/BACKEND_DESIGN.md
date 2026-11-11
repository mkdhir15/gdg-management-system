# Backend Architecture & Design Document

## 1. Core Architecture Decisions
- **API Style**: Plain function-based views returning `JsonResponse`. No Django REST Framework (DRF) or django-cors-headers.
- **Session & CSRF**: HttpOnly SameSite Lax session cookies with rotating CSRF tokens. No JWT or client-side token storage in localStorage/sessionStorage.
- **Same-Origin Proxy**: Vite dev server proxies `/api` requests directly to `http://127.0.0.1:8000`.
- **Privacy Protections**: `display_name(user)` never falls back to email or username. Mentors and mentees see names and roles only; emails are strictly restricted to Admin and Lead responses.

---

## 2. Models & Entities

### accounts
- `User`: Custom user model inheriting from `AbstractUser`. Uses `email` as unique username. Roles: `ADMIN`, `LEAD`, `MENTOR`, `MENTEE`.
  - Additional fields: `linkedin_url`, `must_change_password`, `created_by`.

### core
- `TimeStampedModel`: Abstract base model providing `created_at` and `updated_at`.

### mentoring (Step 1)
- `Domain`: `name`, `slug`.
- `DomainMembership`: `user` FK, `domain` FK (PROTECT), unique together.
- `MentoringRelationship`: `domain` FK, `mentor` FK (limit_choices_to MENTOR), `mentee` FK (limit_choices_to MENTEE), `is_active`, `started_on`, `ended_on`.
  - Conditional `UniqueConstraint`: `one_active_mentor_per_mentee_per_domain` where `is_active=True`.

### work (Step 2)
- `Task`: `domain` FK, `mentee` FK, `created_by` FK, `title`, `description`, `tags` (comma separated), `brief`, `due_date`, `status` (`NOT_STARTED`, `IN_PROGRESS`, `DONE`, `APPROVED`).
- `Submission`: `task` FK, `submitted_by` FK, `link` URLField, `note`, `status` (`SUBMITTED`, `UNDER_REVIEW`, `APPROVED`, `NEEDS_REVISION`), `score` (0-100), `mentor_feedback`, `reviewed_by` FK, `reviewed_at`.
- `Topic`: `domain` FK, `mentor` FK, `title`, `description`, `week_number`, `resources` (newline-separated URLs).
- `Project`: `domain` FK, `mentor` FK (nullable), `mentees` M2M, `title`, `description`, `progress` (0-100), `status` (`ACTIVE`, `COMPLETED`, `ON_HOLD`), `tech_stack`, `repo_url`.

### meetings (Step 3)
- `Meeting`: `title`, `description`, `starts_at`, `ends_at`, `meeting_link`, `domain` FK, `target_type` (`ALL`, `DOMAIN`, `SELECTED`), `status` (`SCHEDULED`, `COMPLETED`, `CANCELLED`), `created_by` FK, `participants` M2M.

### events & announcements (Step 4)
- `Event`: `title`, `description`, `event_type`, `starts_at`, `location`, `mode`, `speaker`, `capacity`, `tags`, `status` (`UPCOMING`, `COMPLETED`), `is_public`, `created_by`.
- `EventRegistration`: `event` FK, `user` FK, `attended` Boolean. `rsvpCount` computed dynamically via `Count`.
- `Announcement`: `title`, `content`, `category`, `priority`, `badge`, `pinned`, `audience` (`ALL`, `MENTORS`, `MENTEES`), `created_by`.

### issues (Step 5)
- `MentorComplaint`: `subject`, `description`, `about_mentor` FK (nullable), `domain` FK (nullable), `priority`, `status` (`PENDING`, `RESOLVED`), `resolution_notes`, `created_by` FK.
- `MenteeIssue`: `subject`, `description`, `domain` FK, `priority`, `status` (`PENDING`, `RESOLVED`), `resolution_notes`, `created_by` FK.

---

## 3. UI Mismatch & Status Labels Table

| Entity | DB Code | UI Status Label | UI Key Name | DB Field Name | Reason for Choice |
|---|---|---|---|---|---|
| Task | `NOT_STARTED` | `Not Started` | `status` | `status` | Direct mapped via `STATUS_LABELS` |
| Task | `IN_PROGRESS` | `In Progress` | `status` | `status` | Direct mapped via `STATUS_LABELS` |
| Task | `DONE` | `Done` | `status` | `status` | Direct mapped via `STATUS_LABELS` |
| Task | `APPROVED` | `Approved` | `status` | `status` | Direct mapped via `STATUS_LABELS` |
| Submission | `UNDER_REVIEW` | `Under Review` | `status` | `status` | Direct mapped via `STATUS_LABELS` |
| Submission | `NEEDS_REVISION`| `Needs Revision`| `status` | `status` | Direct mapped via `STATUS_LABELS` |
| Meeting | `SCHEDULED` | `Scheduled` | `meetUrl` | `meeting_link` | Privacy: meetUrl stripped for non-participants |
| Event | `UPCOMING` | `Upcoming` | `rsvpCount` | N/A | Dynamic count via `registrations.count()` |
| User | N/A | N/A | `avatar` / `profileImage` | N/A | Excluded: No file uploads in this run |
| User | N/A | N/A | `campus` | N/A | Excluded: Static campus information |
