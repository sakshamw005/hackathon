# Integrtr — Reliable Employee Onboarding Platform

Integrtr is a production-ready, highly reliable Employee Onboarding Platform designed for distributed system robustness. It integrates MongoDB, SAP SuccessFactors (Employee Central) OData API, and Slack to orchestrate a multi-step employee provisioning workflow with robust failure handling, idempotency, partial failure recovery, and real-time visual tracking.

---

## Architecture Diagram

```text
               +----------------------------------------+
               |               Operator UI              |
               |       (React SPA / Tailwind CSS)       |
               +-------------------+--------------------+
                                   |
                                   | HTTP REST API
                                   v
               +-------------------+--------------------+
               |           Node.js & Express API        |
               +-------+-------------+------------+-----+
                       |             |            |
                       | Mongoose    | Axios      | Axios Webhooks
                       v             v            v
               +-------+-----+  +----+----+  +----+----+
               |   MongoDB   |  | SAP SF  |  |  Slack  |
               | (Ledger DB) |  |OData API|  |Channels |
               +-------------+  +---------+  +---------+
```

---

## Core Features & Design Principles

### 1. Robust Idempotency
To prevent duplicate employee provisioning (which could double payroll records in SuccessFactors), Integrtr implements strong idempotency protections:
- **Email Uniqueness:** The system applies a unique database index on the `employeeEmail` field in MongoDB.
- **Workflow Interceptor:** Before initiating the SuccessFactors write, the backend queries MongoDB for the email. If the employee has already been submitted, the system halts creation, returns the existing record immediately (with status `200 OK` and `isDuplicate: true`), and does not call the external SuccessFactors API.

### 2. Failure Handling & Step-State Ledger
Every step in the workflow is tracked independently as an atomic state in MongoDB:
- `sfWriteStatus` (SAP SuccessFactors Profile Creation)
- `teamSlackStatus` (Welcome announcement in Slack Team channel)
- `hrSlackStatus` (Audit report and deep link in Slack HR channel)

If any step fails (e.g. an external API timeout or network outage), the ledger stores the exact error message under `errorMessage`, updates the failed step status to `failed`, and safely exits the workflow. **No progress is lost.**

### 3. Partial Workflow Recovery & Retries
The `POST /api/onboarding/retry/:requestId` endpoint allows operators to resume a halted workflow:
- **Resumes From Failure Point:** If SuccessFactors succeeded but Slack notifications failed, retrying will **not** attempt to recreate the SuccessFactors employee. It reads the ledger and skips already successful steps.
- **Dynamic Simulation Override:** During retry, operator can change simulation flags (or let them default to `false` for live execution) to recover the transaction.

### 4. Visual Timeline & Simulation
The UI provides a vertical workflow progress tracker mapping success (green checks), failure (red cross with error log), and pending (pulsing markers) states. Checkboxes allow operators to simulate failures at individual steps to demonstrate recovery.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Axios, custom SPA Router, CSS Micro-animations.
- **Backend:** Node.js, Express.js, Axios, Mongoose, UUID, Dotenv.
- **Database:** MongoDB (Local or Atlas).
- **Integrations:** SAP SuccessFactors OData v2 API, Slack Incoming Webhooks.

---

## Environment Variables

Create a `.env` file in the `backend/` directory:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/integrtr

# SAP SuccessFactors OData Configurations
SF_BASE_URL=https://apisalesdemo2.successfactors.eu/odata/v2
SF_USERNAME=GLA_USER_1@SFCPART001143
SF_PASSWORD=Fjvezb333@
SF_COMPANY_ID=SFCPART001143
SF_PLATFORM_URL=https://performancemanager5.successfactors.eu

# Slack Integrations (Webhooks)
TEAM_SLACK_WEBHOOK_URL=https://hooks.slack.com/services/mock/team
HR_SLACK_WEBHOOK_URL=https://hooks.slack.com/services/mock/hr
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Verifies service state and MongoDB connection. |
| `GET` | `/api/onboarding` | Fetches a historical list of all onboarding requests. |
| `POST` | `/api/onboarding` | Submits details to initiate a new onboarding request. |
| `GET` | `/api/onboarding/:requestId` | Fetches details and audit ledger of a specific request. |
| `POST` | `/api/onboarding/retry/:requestId` | Resumes and recovers a failed onboarding request. |

---

## Database Schema

```javascript
{
  requestId: { type: String, required: true, unique: true, index: true },
  employeeName: { type: String, required: true },
  employeeEmail: { type: String, required: true, unique: true, index: true },
  department: { type: String, required: true },
  designation: { type: String, required: true },
  sfEmployeeId: { type: String, default: null },
  sfWriteStatus: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
  teamSlackStatus: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
  hrSlackStatus: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
  initiatedBy: { type: String, required: true },
  errorMessage: { type: String, default: null },
  simulateSFFailure: { type: Boolean, default: false },
  simulateTeamSlackFailure: { type: Boolean, default: false },
  simulateHRSlackFailure: { type: Boolean, default: false }
}
```

---

## Setup & Running Locally

### Prerequisites
- Node.js (v18+)
- MongoDB running locally on port `27017`

### 1. Install & Run Backend
```bash
cd backend
npm install
npm run dev
```
The backend server will run on `http://localhost:5000`.

### 2. Install & Run Frontend
```bash
cd ../frontend
npm install
npm run dev
```
The frontend Vite server will run on `http://localhost:5173`. Open this URL in your web browser.

---

## Demo Walkthrough Instructions

### Scenario A: Successful Flow
1. Navigate to **New Onboarding**.
2. Enter employee details (Name, Email, Designation, Operator Name).
3. Leave all **Simulation checkboxes unchecked**.
4. Click **Initiate Onboarding Workflow**.
5. You will see a success toast and be redirected to the **Details page** where the timeline displays all green ticks.

### Scenario B: Idempotency Protection
1. Copy the email address of the employee onboarded in Scenario A.
2. Go to **New Onboarding** and fill in the same email.
3. Click **Initiate Onboarding Workflow**.
4. A notification indicates the email already exists, and you are returned the original record without creating duplicate entries in SuccessFactors.

### Scenario C: Partial Failure & Recovery
1. Go to **New Onboarding**.
2. Enter a new employee name and email.
3. Check the **Simulate Team Slack Notification Failure** box.
4. Click **Initiate Onboarding Workflow**.
5. The workflow initiates. SuccessFactors completes (green check), but Team Slack fails (red cross). The timeline displays the exact error message, halting the process before executing step 3 (HR Slack).
6. Locate the **Workflow Fault Recovery** panel on the details page.
7. Uncheck the simulation flags (so they are false) and click **Resume Workflow**.
8. The workflow resumes from step 2 (Team Slack), succeeds, continues to step 3 (HR Slack), and completes successfully without invoking SuccessFactors creation again.
