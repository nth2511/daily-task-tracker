# Product Requirements Document (PRD): Task Management CRUD

**EPIC**: EPIC-002  
**Title**: CRUD Task Management  
**Owner**: Product Owner  
**Version**: 1.0  
**Last Updated**: 2026-05-08  

---

## Executive Summary

This PRD defines the complete requirements for implementing a task management system with Create, Read, Update, Delete operations in the daily-task-tracker application. Users will be able to create and manage daily tasks, organized by status (To-Do, In Progress, Completed, Cancelled, Archived).

---

## User Flows

### Flow 1: Create a Task

```
User (authenticated) 
  → Click "New Task" button 
  → Modal/form opens with:
    - Title field (required)
    - Description field (optional)
    - Due date picker (optional)
    - Priority dropdown (Low/Medium/High, default: Medium)
  → Click "Create"
  → Validation runs (title not empty, title ≤ 500 chars, due date ≥ today)
  → Task submitted to backend POST /tasks
  → Optimistic UI: task appears in list immediately
  → Backend response returns task with ID, timestamps
  → Task now visible in list with status "To-Do"
  → Success toast: "Task created"
  → Form clears, user can create another or close
```

### Flow 2: View Task List & Search

```
User (authenticated) 
  → Navigate to /tasks
  → Task list loads with:
    - All user's tasks, paginated (10 per page)
    - Task cards showing: title, due date, priority, status badge
    - Filter bar: Status filter (To-Do, In Progress, Completed, Cancelled, All)
    - Sort dropdown: Created date, Due date, Priority
    - Search box: text search across title + description
  → If no tasks: "No tasks yet. Create one to get started."
  → User filters by status = "In Progress"
  → List updates (instant or <100ms)
  → User searches "bug fix"
  → Results narrowed to matching tasks
  → User clicks a task card
  → Navigate to task detail page
```

### Flow 3: Edit a Task

```
User (authenticated)
  → On task list or detail page, click "Edit" button
  → Edit modal/panel opens pre-populated with:
    - Title (current value)
    - Description (current value)
    - Due date (current value or empty)
    - Priority (current value)
    - Status (current value)
  → User changes one or more fields (e.g., title + status)
  → Click "Save"
  → Validation runs (same as create)
  → Optimistic UI: task updated in list immediately
  → Backend request: PATCH /tasks/:id with changed fields only
  → Backend returns updated task
  → Task reflects changes in list and detail view
  → Success toast: "Task updated"
  → Modal closes
```

### Flow 4: Mark Task Complete

```
User (authenticated)
  → On task list, click checkbox or "Mark Complete" button
  → Status changes from To-Do/In Progress → Completed
  → Task moves to completed section (if grouped by status)
  → Completion timestamp recorded server-side
  → Task can still be edited (e.g., due date for future reference)
  → User can manually revert to To-Do if needed
```

### Flow 5: Delete a Task

```
User (authenticated)
  → On task list or detail, click "Delete" button
  → Confirmation dialog: "Delete this task? You can undo within 24 hours."
  → User clicks "Delete" (or cancels)
  → Optimistic UI: task fades out / moves to "Archived" section
  → Backend: PATCH /tasks/:id with status=Archived (soft delete)
  → Task hidden from default list (filter archived:false)
  → Success toast: "Task deleted. Undo within 24 hours."
  → User can click "Undo" in toast or open filter → Archived section → click "Restore"
  → After 24 hours, "Undo" is unavailable
  → After 30 days, task is hard-deleted by system job
```

### Flow 6: Undo a Deleted Task

```
User (authenticated)
  → Recently deleted task, user clicks "Undo" in toast OR
  → Navigates to filter → Archived → sees deleted task → clicks "Restore"
  → Confirmation: "Restore this task? Status will revert to [previous status]"
  → User clicks "Restore"
  → Task status reverts from Archived → previous status (To-Do/In Progress/etc.)
  → Task reappears in list under original status
  → Success toast: "Task restored"
```

---

## Acceptance Criteria

### User Story 1: Create a Task

#### EPIC-002-AC01: Task Creation Form
**Given** an authenticated user on the task list page  
**When** they click "New Task" button  
**Then** a modal/form appears with:
  - Title input (text field, required)
  - Description input (textarea, optional)
  - Due date input (date picker, optional)
  - Priority dropdown (Low / Medium / High, default: Medium)
  - "Create" and "Cancel" buttons  
  - Modal has focus trap (keyboard navigation contained)

**Error Path**: If form is invalid, errors are shown below each field.

---

#### EPIC-002-AC02: Validation - Required Fields
**Given** a user is on the task creation form  
**When** they try to submit without a title OR with an empty title  
**Then** error message appears: "Title is required"  
**And** form is not submitted  
**And** focus returns to title field

---

#### EPIC-002-AC03: Validation - Title Length
**Given** a user enters a title > 500 characters  
**When** they try to submit  
**Then** error message appears: "Title must be ≤ 500 characters"  
**And** form is not submitted  
**And** character count feedback is shown (e.g., "123 / 500")

---

#### EPIC-002-AC04: Validation - Description Length
**Given** a user enters a description > 2000 characters  
**When** they try to submit  
**Then** error message appears: "Description must be ≤ 2000 characters"  
**And** form is not submitted  
**And** character count feedback is shown

---

#### EPIC-002-AC05: Validation - Due Date Must Be Future
**Given** a user selects a due date  
**When** they select today or a past date  
**Then** error message appears: "Due date must be in the future"  
**And** form is not submitted  
**And** date picker disables past dates

---

#### EPIC-002-AC06: Task Created Successfully
**Given** all form fields are valid  
**When** user clicks "Create"  
**Then**:
  1. Optimistic UI: task appears in the list immediately with "Creating..." state
  2. POST /tasks request sent with task data
  3. Backend returns created task with:
     - `id` (UUID)
     - `user_id` (from JWT)
     - `title`, `description`, `due_date`, `priority`, `status`
     - `created_at`, `updated_at` (ISO 8601 timestamps)
  4. Task state updates from "Creating..." → full task display
  5. Success toast: "Task created"
  6. Form resets; user can create another or close modal

---

#### EPIC-002-AC07: Duplicate Prevention
**Given** a user rapidly submits the creation form twice (< 500ms)  
**When** the first request succeeds  
**Then** the second submission is ignored or debounced  
**And** only one task is created (no duplicate)

---

### User Story 2: View & Search Tasks

#### EPIC-002-AC08: Task List Page
**Given** an authenticated user navigates to `/tasks`  
**When** the page loads  
**Then**:
  1. All user's tasks are displayed (not other users' tasks)
  2. Tasks are paginated (10 per page, configurable)
  3. First page loads within 500ms (p95)
  4. Each task card shows:
     - Title (clickable → task detail)
     - Due date (if set)
     - Priority badge (Low/Med/High, color-coded)
     - Status badge (To-Do/In Progress/Completed/Cancelled, color-coded)
     - Preview of description (first 100 chars, truncated with "...")

---

#### EPIC-002-AC09: Empty State
**Given** a user has no tasks  
**When** they navigate to /tasks  
**Then**:
  1. Message displayed: "No tasks yet. Create one to get started."
  2. "New Task" button is prominent
  3. Empty state image/icon is shown (branding)

---

#### EPIC-002-AC10: Filter by Status
**Given** a user is on the task list  
**When** they use the status filter dropdown  
**Then**:
  1. Options available: All, To-Do, In Progress, Completed, Cancelled, Archived
  2. Selecting a status filters the list (default: exclude Archived)
  3. List updates < 100ms (cached if possible, otherwise fresh fetch)
  4. Current filter is shown as active button/badge
  5. Count of tasks in each status is displayed (e.g., "To-Do (5)")

---

#### EPIC-002-AC11: Archived Tasks Hidden by Default
**Given** a user has archived (deleted) tasks  
**When** they view the task list  
**Then**:
  1. Archived tasks are NOT shown in the default view
  2. User can click "Show Archived" or select "Archived" filter to see them
  3. Archived section is clearly labeled (visual distinction)

---

#### EPIC-002-AC12: Sort Options
**Given** a user is on the task list  
**When** they click the sort dropdown  
**Then** options are available:
  - Created Date (newest first, default)
  - Created Date (oldest first)
  - Due Date (earliest first)
  - Due Date (latest first)
  - Priority (High → Low)
  - Priority (Low → High)

**And** selecting a sort option re-orders the list < 100ms

---

#### EPIC-002-AC13: Search by Title & Description
**Given** a user is on the task list  
**When** they type in the search box (e.g., "bug fix")  
**Then**:
  1. Search is case-insensitive
  2. Fuzzy matching: "bfix" matches "bug fix"
  3. Results filter in real-time (< 300ms for 500 tasks)
  4. Search is highlighted in results (bold/underline)
  5. Searches across title AND description
  6. Clear button (×) appears to reset search

---

#### EPIC-002-AC14: Pagination
**Given** a user has > 10 tasks  
**When** they view the task list  
**Then**:
  1. First 10 tasks are shown
  2. "Previous" and "Next" buttons (or infinite scroll)
  3. Page indicator: "Showing 1-10 of 27 tasks"
  4. Clicking next loads the next page < 300ms
  5. Scroll position can be reset or preserved (TBD in design)

---

#### EPIC-002-AC15: Task Detail Page
**Given** a user clicks on a task card  
**When** they navigate to `/tasks/:id`  
**Then** task detail page shows:
  - Full title
  - Full description
  - Due date
  - Priority
  - Status
  - Created date
  - Last modified date
  - Back button to task list
  - Edit button
  - Delete button
  - Mark Complete / Mark In Progress buttons (context-sensitive)

---

### User Story 3: Edit a Task

#### EPIC-002-AC16: Edit Task Form
**Given** a user is on a task card or detail page  
**When** they click "Edit"  
**Then** an edit modal/panel opens with:
  - All fields pre-populated with current values
  - Same validation rules as create form
  - "Save" and "Cancel" buttons
  - Modal title: "Edit Task"

---

#### EPIC-002-AC17: Partial Updates (Atomic)
**Given** a user edits a task (e.g., only title and status)  
**When** they click "Save"  
**Then**:
  1. Optimistic UI: task updates immediately in list
  2. PATCH /tasks/:id request sent with ONLY changed fields: `{ "title": "...", "status": "..." }`
  3. Backend updates only those fields (unchanged fields are not touched)
  4. Timestamps: `updated_at` is set to current time
  5. Timestamps: `created_at` is NOT updated
  6. Task detail and list both reflect changes

---

#### EPIC-002-AC18: Validation on Edit
**Given** a user edits a task and changes title to empty  
**When** they try to save  
**Then**:
  1. Error message: "Title is required"
  2. Form is not submitted
  3. Optimistic UI is rolled back to previous state

---

#### EPIC-002-AC19: Status Transition Rules
**Given** a task is in status "Completed"  
**When** a user edits and changes status to "To-Do"  
**Then**:
  1. `completed_at` timestamp is cleared (reverts to null)
  2. Transition is allowed (no locked states)
  3. Task can be marked In Progress again

---

#### EPIC-002-AC20: Concurrent Edit Conflict
**Given** two clients edit the same task simultaneously  
**When** both submit edits  
**Then**:
  1. First request succeeds; backend version increments
  2. Second request is accepted (last-write-wins, no conflict error)
  3. Frontend detects conflict if version mismatches (optional: show warning)
  4. User is notified: "Task was modified elsewhere. Your changes may have been overwritten."
  5. User can reload or manually merge

---

#### EPIC-002-AC21: Edit History (Not Phase 1)
**Given** a task has been edited multiple times  
**When** the implementation includes edit history  
**Then** `updated_at` and optional `edited_by` fields are recorded  
*(Note: Full history view is out-of-scope for Phase 1, but backend should support it.)*

---

### User Story 4: Delete a Task

#### EPIC-002-AC22: Delete Confirmation Dialog
**Given** a user clicks the "Delete" button on a task  
**When** the delete confirmation dialog opens  
**Then**:
  1. Message: "Delete this task? You can undo within 24 hours."
  2. Buttons: "Delete" (danger color), "Cancel"
  3. Dialog has focus trap; Escape key closes without deleting

---

#### EPIC-002-AC23: Soft Delete (Archive)
**Given** a user confirms task deletion  
**When** the delete request is sent  
**Then**:
  1. Task status is set to "Archived" (not hard-deleted)
  2. PATCH /tasks/:id with `status: "Archived"` and `archived_at: <timestamp>`
  3. Optimistic UI: task fades out / disappears from list
  4. Success toast: "Task deleted. Undo within 24 hours."

---

#### EPIC-002-AC24: Task Hidden from Default View
**Given** a task has been archived  
**When** user views the task list  
**Then**:
  1. Archived task is NOT shown in default view
  2. Filter "Archived" is OFF by default (exclude archived)
  3. Task is retrievable by toggling filter or searching

---

#### EPIC-002-AC25: Undo Functionality (Soft Delete)
**Given** a user has just deleted a task (< 24 hours ago)  
**When** they click "Undo" in the toast OR open Archived filter → click "Restore"  
**Then**:
  1. Confirmation dialog: "Restore this task? Status will revert to [previous status]."
  2. User clicks "Restore"
  3. Task status reverts: Archived → previous status (To-Do, In Progress, Completed, or Cancelled)
  4. `archived_at` timestamp is cleared
  5. Task reappears in list under original status section
  6. Success toast: "Task restored"

---

#### EPIC-002-AC26: Undo Expiration
**Given** a task has been deleted > 24 hours ago  
**When** user tries to undo  
**Then**:
  1. "Undo" button is disabled or unavailable
  2. "Permanently delete" or "Restore anyway" option appears
  3. User can still see task in Archived filter (until 30-day hard delete)

---

#### EPIC-002-AC27: System Hard Delete (30 days)
**Given** a task was archived 30 days ago  
**When** the system cleanup job runs (nightly)  
**Then**:
  1. Task is hard-deleted from database (DELETE FROM tasks)
  2. Task is no longer visible anywhere (even by admin)
  3. No user-facing notification (automatic cleanup)

---

#### EPIC-002-AC28: Bulk Delete Not Phase 1
**Given** a user selects multiple tasks  
**When** they try to bulk delete  
**Then** bulk operations are NOT supported in Phase 1 (deferred to future epic)

---

## Non-Functional Requirements

### Performance

| Metric | Target | Rationale |
|--------|--------|-----------|
| Task list load (p95) | < 500ms | First contentful paint for 10 tasks with metadata |
| Task creation latency | < 200ms | Optimistic UI on client, backend SHOULD ack within 200ms |
| Search response | < 300ms | Full-text search across 500 tasks |
| Task detail page | < 200ms | Single task fetch from backend |
| Edit task save | < 150ms | PATCH request, optimistic UI masks latency |
| Filter/sort operation | < 100ms | In-memory filtering on paginated results |
| Database query on task list | < 100ms | Index on `user_id` and `status` |

### Security

- **User Isolation**: Verify `user_id` (from JWT) matches task owner on every operation; prevent unauthorized access
- **Input Sanitization**: Escape/sanitize task title and description on render (DOMPurify or equivalent) to prevent XSS
- **SQL Injection Prevention**: Use parameterized queries (ORM) for all database operations
- **Rate Limiting**: Max 1000 tasks per user; prevent spam creation (e.g., 100 tasks per minute)
- **Authorization**: All task endpoints require valid JWT; invalid tokens return 401; expired tokens return 401

### Accessibility

- **WCAG 2.1 Level AA** compliance for all task UI
- **Form Labels**: All inputs have associated `<label>` tags
- **Error Announcement**: Validation errors are announced via aria-live="polite"
- **Keyboard Navigation**: Tab through form, Enter to submit, Escape to close modal, Delete key accessible (with confirmation)
- **Screen Reader**: Task status badges announced ("To-Do", "In Progress", etc.), task count announced ("3 tasks")
- **Color**: Status badges are not color-alone (also have icons/text); color contrast ≥ 7:1 (AAA)
- **Focus Management**: Focus moves to modal on open, returns to trigger on close

### Compatibility

- **Browsers**: Chrome 120+, Firefox 121+, Safari 17+, Edge 120+
- **Devices**: Desktop, tablet (landscape), mobile (portrait)
- **Backend**: PostgreSQL 12+, Node.js 18+, Express.js (or equivalent)
- **APIs**: REST, JSON content-type, standard HTTP status codes

---

## Analytics & Telemetry

Track the following events (no PII beyond user_id):

| Event | Trigger | Properties |
|-------|---------|-----------|
| `task_created` | User submits create form | `user_id`, `priority`, `has_due_date`, `success` |
| `task_updated` | User saves edit | `user_id`, `fields_changed` (array), `success` |
| `task_deleted` | User confirms delete | `user_id`, `status`, `time_since_created` |
| `task_restored` | User undoes delete | `user_id`, `time_since_deleted` |
| `task_marked_complete` | User marks task complete | `user_id`, `time_since_created` |
| `task_list_loaded` | Task list page renders | `user_id`, `num_tasks`, `load_time_ms`, `page` |
| `task_searched` | User types in search box | `user_id`, `query`, `num_results` |
| `task_filtered` | User applies status filter | `user_id`, `status_filter`, `num_results` |

**Retention**: Store events for 90 days; aggregate daily/weekly summaries.

---

## Rollout Plan

### Phase 1: QA & Staging (Week 1)
- Code merged to staging branch
- QA executes TEST-PLAN.md
- Tech Lead code review and approval
- Performance tests run on staging (latency, concurrent users)

### Phase 2: Beta/Canary (Week 2)
- Code merged to main / production
- Feature flag `TASKS_ENABLED` controls visibility
- Roll out to 10% of authenticated users
- Monitor error rates, latency, success metrics

### Phase 3: General Availability (Week 3)
- Feature flag rolled to 100% (all authenticated users see task feature)
- Full monitoring; prepare rollback if needed

### Kill Switch / Rollback
- If error rate > 5% (e.g., 5xx responses), disable flag and revert
- If task list latency > 1 second (p95), investigate and revert if root cause is backend
- If data corruption occurs (e.g., mass task deletion), revert and restore from backup

---

## Metrics for Success

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Task Creation Rate** | > 100 tasks created in Week 1 (all users) | Count `task_created` events |
| **Task Creation Success Rate** | > 99% | Count successes vs. failures |
| **Task Completion Rate** | > 10% of created tasks marked complete | Count `task_marked_complete` / `task_created` |
| **Daily Active Users (creating tasks)** | > 30% of authenticated users | Unique users with `task_created` events |
| **Task List Page Load (p95)** | < 500ms | Measure load_time_ms histogram |
| **Error Rate on Task APIs** | < 0.1% | Count 4xx/5xx responses / total requests |
| **Feature Adoption** | > 50% of authenticated users create ≥ 1 task within 30 days | Cohort analysis |

---

## Known Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| **N+1 Query on Task List** | Medium | High (slow load times) | API returns all task fields in single query; pagination prevents bulk fetch |
| **Storage Growth (1000s of tasks per user)** | Low | Medium (storage cost, slow queries) | Task limit: max 1000 per user; archive old tasks (auto-cleanup at 30 days) |
| **Concurrent Edit Conflicts** | Low | Low (data inconsistency) | Last-write-wins initially; frontend warning if version mismatch detected |
| **XSS via Task Content** | Medium | High (security) | Sanitize title/description on render; parameterized queries on backend |
| **Scope Creep** | High | High (delay release) | Strict AC scope gate; defer bulk ops, reminders, collaboration to Phase 2 |
| **Feature Flag Failure** | Low | Medium (feature stuck off/on) | Feature flag library with fallback; kill switch for manual override |

---

## Out-of-Scope (Phase 2+)

- Recurring tasks / templates
- Task attachments
- Subtasks / dependencies
- Mobile app (separate mobile epic)
- Task reminders / notifications
- Task collaboration / sharing
- Task history / full audit log
- Bulk operations (import CSV, export, etc.)
- Task automation / integrations

---

## Acceptance Criteria Summary

**22 acceptance criteria** across 4 user stories:
- **Story 1 (Create)**: 7 ACs (EPIC-002-AC01 to AC07)
- **Story 2 (View/Search)**: 8 ACs (EPIC-002-AC08 to AC15)
- **Story 3 (Edit)**: 6 ACs (EPIC-002-AC16 to AC21)
- **Story 4 (Delete)**: 7 ACs (EPIC-002-AC22 to AC28)

All 22 ACs must be verified before handoff to QA execution phase.

---

## Appendix A: Data Model

**Table: tasks**

| Column | Type | Constraints | Index | Notes |
|--------|------|-------------|-------|-------|
| `id` | UUID | PRIMARY KEY | ✓ | Auto-generated, immutable |
| `user_id` | UUID | FOREIGN KEY (users.id), NOT NULL | ✓ | User ownership, partition key |
| `title` | VARCHAR(500) | NOT NULL | ✗ | Task title |
| `description` | TEXT | NULL | ✗ | Optional detailed description |
| `due_date` | DATE | NULL, >= TODAY | ✗ | Future date only; searchable |
| `priority` | ENUM | LOW / MEDIUM / HIGH, default MEDIUM | ✓ | Sortable |
| `status` | ENUM | TO_DO / IN_PROGRESS / COMPLETED / CANCELLED / ARCHIVED, default TO_DO | ✓ | Filterable, critical index |
| `created_at` | TIMESTAMP | NOT NULL, default NOW() | ✓ | Immutable creation time |
| `updated_at` | TIMESTAMP | NOT NULL, default NOW() | ✗ | Updated on any change |
| `completed_at` | TIMESTAMP | NULL | ✗ | Set when status = COMPLETED |
| `archived_at` | TIMESTAMP | NULL | ✗ | Set when status = ARCHIVED (for undo tracking) |
| `version` | INT | default 0 | ✗ | Optimistic locking (future) |

**Indexes**:
- `idx_user_id_status` on (user_id, status) — for filtering by user and status
- `idx_user_id_created_at` on (user_id, created_at) — for sorting by date
- `idx_user_id_due_date` on (user_id, due_date) — for due date sorting
- `idx_archived_at` on (archived_at) — for cleanup job (hard delete archived tasks after 30 days)

---

## Appendix B: API Endpoints

| Method | Endpoint | Auth | Body | Response | Status Codes |
|--------|----------|------|------|----------|--------------|
| POST | `/api/tasks` | JWT | `{ title, description?, due_date?, priority? }` | 201: Created task | 400 (invalid), 401 (auth), 422 (validation) |
| GET | `/api/tasks` | JWT | Query: `?status=TO_DO&sort=created_at&page=1&limit=10&search=query` | 200: Task[] | 401 (auth) |
| GET | `/api/tasks/:id` | JWT | — | 200: Task | 401 (auth), 404 (not found / not owned) |
| PATCH | `/api/tasks/:id` | JWT | `{ title?, description?, due_date?, priority?, status? }` | 200: Updated task | 400 (invalid), 401 (auth), 404, 422 (validation), 409 (conflict) |
| DELETE | `/api/tasks/:id` | JWT | — | 204: No content | 401 (auth), 404 (not found) |

**Notes**:
- All responses JSON, `Content-Type: application/json`
- Timestamps in ISO 8601 (UTC)
- Errors include `error` field with message and `code` for debugging

---

## Document Metadata

| Field | Value |
|-------|-------|
| **Document ID** | PRD-EPIC-002 |
| **Created** | 2026-05-08 |
| **Last Updated** | 2026-05-08 |
| **Status** | Draft → Ready for Design |
| **Next Steps** | Tech Lead reviews and designs in TECH-DESIGN.md |
