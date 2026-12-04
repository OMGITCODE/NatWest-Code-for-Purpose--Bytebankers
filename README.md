# Talk to Data — Autonomous Multi-Agent Analytics for NatWest

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.11-3776AB?style=for-the-badge&logo=python&logoColor=white"/>
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white"/>
  <img src="https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white"/>
  <img src="https://img.shields.io/badge/SQLite-Database-003B57?style=for-the-badge&logo=sqlite&logoColor=white"/>
  <img src="https://img.shields.io/badge/LLM-Qwen2.5--Coder--7B--Instruct-8B5CF6?style=for-the-badge"/>
  <img src="https://img.shields.io/badge/NatWest-Code For Purpose%202026-6B21A8?style=for-the-badge"/>
</p>

---

## Overview

**Talk to Data** is a secure, full-stack conversational analytics platform that allows non-technical banking staff and analysts to query a complex multi-table enterprise database using plain English — no SQL knowledge required. It solves a critical enterprise challenge: BI tools demand technical expertise, and naive LLM-to-SQL wrappers hallucinate and expose security risks. Our solution bridges this gap with a **Multi-Agent Orchestration Pipeline** — a coordinated chain of specialised AI agents that route, generate, validate, self-heal, explain, and visualise — all surfaced through a polished Next.js web interface. The intended users are NatWest's internal business analysts, branch managers, and customer success teams who need fast, reliable data insight without writing a single line of SQL.

---

## DEMO Video

[Click to view video](https://drive.google.com/file/d/1K5Yy_VJWO3SF-2uGP-O_0h1xOPt8Vi38/view?usp=sharing)

---

## Features

> All features listed below are **fully implemented and working** in the current codebase.

- **Intent Router Agent** — Classifies every incoming query, identifies the minimum subset of database tables required, and blocks non-banking queries before they enter the pipeline.
- **Natural Language to SQL** — Translates plain English into valid, SQLite-compatible SQL using a Semantic Schema dictionary and domain-specific bridge rules.
- **Self-Healing SQL Loop** — Catches runtime SQLite execution errors, feeds the error trace back to the LLM, and autonomously re-generates corrected SQL — users never see a raw error.
- **Explanation Agent** — Converts raw Pandas DataFrames into concise, jargon-free natural language summaries tailored to non-technical audiences.
- **Dynamic Chart Generation** — The Charting Agent inspects the result DataFrame and picks a chart type (bar, line, pie) and the columns to plot as a small JSON spec. The spec is checked against the real columns and drawn by fixed `matplotlib` code — no LLM-written code is ever executed.
- **Read-Only Data Access** — Generated SQL must be a single `SELECT`/`WITH` statement with no write keywords, and the database is opened in SQLite read-only mode, so no query can change data.
- **Guardrail Security Layer** — Out-of-scope or unsafe queries are intercepted and responded to politely before any SQL generation is attempted.
- **Full-Stack Web Interface** — A production-ready Next.js 16 frontend with a chat UI, KPI row, evidence drawer, and insights feed — connected to a FastAPI backend via REST.
- **CLI Demo Mode** — A lightweight terminal interface (`demo.py`) for rapid local testing without the web stack.

---

## System Architecture

The pipeline follows a strict **Divide and Conquer** methodology. Each agent owns exactly one responsibility — no two agents share logic. The flow is split into three layers: **Cognitive**, **Execution & Healing**, and **Presentation**.

<p align="center">
  <img src="assets/Cognitive Execution &-2026-04-12-210632.png" alt="Multi-Agent Pipeline Architecture" width="900"/>
</p>

### Layer Breakdown

| Layer                          | Components                                               | Responsibility                                |
| ------------------------------ | -------------------------------------------------------- | --------------------------------------------- |
| **Cognitive Layer**            | Agent 1 (Semantic Router) → Agent 2 (SQL Generator)      | Understand intent, select tables, produce SQL |
| **Execution & Healing Engine** | DB Execution & Validation → Self-Healing Diagnostic Loop | Run SQL safely; auto-correct on failure       |
| **Presentation Layer**         | Pandas → Agent 3 (Explanation) + Agent 4 (Charting)      | Summarise data in words and visuals           |

### Design Rationale

| Design Choice                  | Rationale                                                                                                                                 |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Semantic Router Agent**      | Avoids injecting the full schema into every prompt — reduces token cost, hallucination surface, and latency at enterprise scale           |
| **Self-Healing Loop**          | In banking, silent failures are unacceptable. Autonomous recovery guarantees every user-facing result is execution-validated              |
| **Semantic Schema Dictionary** | Raw DDL confuses LLMs. Human-readable column descriptions with business context dramatically improve SQL accuracy                         |
| **Strict Agent Separation**    | Each module is independently testable and swappable — the LLM backend, DB, or chart library can be upgraded without touching other agents |
| **Rows > 1 Branch**            | The Presentation Layer only invokes the Charting Agent when the result has multiple rows — single-value answers stay as clean text        |

---

## Limitations & Future Roadmap

While we successfully built the core multi-agent routing and execution pipeline, a hackathon timeline requires strict scoping. If given more time, we would evolve this from a "reactive answering machine" into a "proactive data assistant."

_1. Persistent Conversational Memory (Contextual Analysis)_

- _The Limitation:_ Currently, our architecture processes queries in a mostly stateless manner. The agents treat each question as an isolated event rather than a continuous thread of thought.
- _The Future Improvement:_ We will implement a persistent memory layer (using vector embeddings or a session-state cache). This will allow users to have deep, multi-turn analytical conversations. For example, a user could ask, "What is our total loan balance?" and then follow up with, "Exclude mortgages from \*\*that," and the system would instantly understand the contextual reference.

_2. The Proactive Risk & Fraud Agent_

- _The Limitation:_ The current system is entirely "pull-based"—it only generates insights when a user explicitly asks for them.
- _The Future Improvement:_ We plan to introduce a background _Risk & Fraud Agent. This autonomous agent would continuously scan the transactions and accounts tables for anomalies (e.g., sudden spikes in high-value transfers or unusual login locations). Instead of waiting for a query, it would proactively alert the dashboard: _"Warning: Detected a 300% spike in overseas withdrawals in the last hour."

_3. Automated "Daily Insights" (Push-Based Intelligence)_

- _The Limitation:_ Business leaders often don't know what questions to ask until they see the data.
- _The Future Improvement:_ We will build a cron-triggered _Summary Agent_ to address the "Summarize" use case from the hackathon brief. Every morning at 8:00 AM, this agent will automatically query the database for yesterday's key metrics, compare them to the previous week, and generate a 3-bullet plain-English brief. Users will log in to a message like: "Good morning. Yesterday, revenue grew by 2%, but open support tickets spiked by 15%."

---

## Database Schema

The system is built on a single enterprise SQLite database (`natwest_enterprise.db`) with 10 tables across four banking domains.

### Enterprise Database (`natwest_enterprise.db`)

> Full 10-table schema used in the live pipeline. All data generated using **Gemini** to simulate realistic NatWest enterprise data at scale.

#### Core Domain

| Table       | Key Columns                                                      | Description                                                                     |
| ----------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `customers` | `customer_id`, `full_name`, `segment`, `join_date`, `risk_score` | Customer master with credit risk scores (300–900); segments: `Retail`, `Wealth` |
| `branches`  | `branch_id`, `branch_name`, `city`, `region`                     | 5 UK branches across South, North, Scotland, Wales, Midlands                    |
| `employees` | `employee_id`, `full_name`, `role`, `branch_id`, `salary`        | Staff records linked to branches; roles: `Manager`, `Advisor`, `Teller`         |

#### Daily Banking

| Table          | Key Columns                                                              | Description                                                                  |
| -------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| `accounts`     | `account_id`, `customer_id`, `branch_id`, `type`, `balance`, `status`    | Customer accounts; types: `Checking`, `Savings`; status: `Active`, `Closed`  |
| `transactions` | `transaction_id`, `account_id`, `t_date`, `t_type`, `amount`, `merchant` | All financial movements; `t_type`: `Credit` / `Debit`; dates in `DD-MM-YYYY` |

#### Credit & Lending

| Table          | Key Columns                                                                         | Description                                          |
| -------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `loans`        | `loan_id`, `customer_id`, `type`, `principal`, `interest_rate`, `remaining_balance` | Active loans; types: `Mortgage`, `Personal`          |
| `credit_cards` | `card_id`, `customer_id`, `card_tier`, `credit_limit`, `outstanding_balance`        | Card accounts; tiers: `Standard`, `Gold`, `Platinum` |

#### Wealth Management

| Table                   | Key Columns                                                       | Description                                                                    |
| ----------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `investment_portfolios` | `portfolio_id`, `customer_id`, `risk_profile`, `total_value`      | Wealth portfolios; profiles: `Conservative`, `Moderate`, `Aggressive`          |
| `stocks_held`           | `holding_id`, `portfolio_id`, `ticker`, `shares`, `avg_buy_price` | Individual stock positions (AAPL, MSFT, TSLA, NVDA, etc.) linked to portfolios |

#### Customer Support

| Table             | Key Columns                                                           | Description                                                                                              |
| ----------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `support_tickets` | `ticket_id`, `customer_id`, `issue_type`, `status`, `resolution_days` | Customer service cases; status: `Open`, `Closed`; issue types: Lost Card, Fraud Dispute, App Issue, etc. |

---

### Entity Relationships

```
branches ◄──── employees
   │
   └──────────────────────── accounts ──────── transactions
                                 │
customers ───────────────────────┘
   │
   ├──── loans
   ├──── credit_cards
   ├──── support_tickets
   └──── investment_portfolios ──── stocks_held
```

> **Critical Bridge Rule — Wealth Queries:** To link a customer to their stock holdings, the join path must always follow `customers` → `investment_portfolios` → `stocks_held`. Direct joins from `customers` to `stocks_held` will fail — there is no direct foreign key.
>
> **Date Format:** All dates are stored as `DD-MM-YYYY` strings. Use `LIKE '%YYYY'` to filter by year (e.g., `LIKE '%2025'`). Use `LIKE '%-MM-YYYY'` to filter by month and year (e.g., `LIKE '%-01-2025'` for January 2025).

---

## Tech Stack

| Category                | Technology                                                                     |
| ----------------------- | ------------------------------------------------------------------------------ |
| **Backend Language**    | Python 3.11                                                                    |
| **Backend Framework**   | FastAPI + Uvicorn                                                              |
| **Frontend Framework**  | Next.js 16 (React, Tailwind CSS)                                               |
| **Database**            | SQLite 3 (via `sqlite3` standard library)                                      |
| **Data Processing**     | Pandas                                                                         |
| **Visualisation**       | Matplotlib                                                                     |
| **LLM**                 | `Qwen2.5-Coder-7B-Instruct` (via Hugging Face `transformers`, local inference) |
| **HPC Deployment**      | Institute HPC-gpu cluster (backend) + SSH tunnelling to frontend               |
| **Agent Orchestration** | Custom Python Pipeline — `no LangChain or external agent framework`            |

---

## Folder Structure

```
NatWest-Code-for-Purpose--Bytebankers/
│
├── backend/                        # FastAPI web backend
│   ├── api.py                      # REST API entrypoint (FastAPI app)
│   ├── pipeline.py                 # Main agent orchestration pipeline
│   ├── demo.py                     # Standalone CLI demo (no web required)
│   ├── requirements.txt            # Python dependencies
│   │
│   ├── core/                       # Agent logic (one file = one agent)
│   │   ├── intent.py               # Agent 1 — Guardrail + Semantic Router
│   │   ├── sql_generator.py        # Agent 2 — NL → SQLite generation
│   │   ├── validator.py            # Execution engine + Self-Healing Loop
│   │   ├── explanation.py          # Agent 3 — DataFrame → natural language
│   │   ├── chart_agent.py          # Agent 4 — Dynamic chart generation
│   │   └── analytics.py           # KPI and insight helpers
│   │
│   ├── db/                         # Database layer
│   │   ├── setup_db.py             # Seeds natwest_enterprise.db from CSV + AI tables
│   │   ├── db.py                   # SQLite connection and query execution
│   │   ├── natwest_enterprise.db   # AI Generated Database
│   │   └── schema.py               # Semantic Schema Dictionary
│   │
│   ├── llm/
│   │   └── llm.py                  # LLM loader (Qwen2.5-Coder-7B-Instruct)
│   │
│   │
│   └── notebooks/                  # Exploratory notebooks (not production)
│       ├── llm_local.ipynb
│       └── setup_db.ipynb
│
├── frontend/                       # Next.js 15 web application
│   ├── app/
│   │   ├── layout.js
│   │   ├── page.js
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── chat/                   # Core chat UI components
│   │   │   ├── ChatView.jsx
│   │   │   ├── MessageBubble.jsx
│   │   │   ├── KpiRow.jsx
│   │   │   ├── EvidenceDrawer.jsx
│   │   │   ├── TypingIndicator.jsx
│   │   │   └── WelcomeScreen.jsx
│   │   ├── insights/               # Auto-generated insight cards
│   │   │   ├── InsightCard.jsx
│   │   │   └── InsightsFeed.jsx
│   │   ├── sidebar/                # Chat history sidebar
│   │   │   ├── Sidebar.jsx
│   │   │   └── ChatItem.jsx
│   │   └── ui/                     # Shared UI primitives
│   │       ├── PromptBar.jsx
│   │       └── TopBar.jsx
│   │
│   ├── lib/
│   │   └── api.js                  # Frontend → FastAPI client
│   │
│   ├── package.json
│   ├── next.config.ts
│   └── tsconfig.json
│
├── docs/
│   └── architecture.jpeg           # System architecture diagram
│
├── .env.example                    # Environment variable template
└── README.md                       # This file
```

---

## Installation & Setup

> **Prerequisites:** Python 3.11+, Node.js 18+, `pip`, `npm` or `conda`

---

### Option A — CLI Demo (Quickest)

Runs the full agent pipeline in your terminal with no web stack required.

#### Step 1 — Clone the Repository

```bash
git clone https://github.com/Devyash0601/NatWest-Code-for-Purpose--Bytebankers.git
cd NatWest-Code-for-Purpose--Bytebankers
```

#### Step 2 — Create a Virtual Environment

```bash
conda create --name talktodata python=3.11
conda activate talktodata
```

#### Step 3 — Install Python Dependencies

```bash
cd backend_cli
pip install -r requirements.txt
```

#### Step 4 — Launch CLI Demo

No environment variables are needed. On first run, `Qwen/Qwen2.5-Coder-7B-Instruct` is downloaded from Hugging Face (about 15 GB). It runs on a GPU when one is available, otherwise on CPU (very slow).

```bash
python demo.py
```

---

### Option B — Full Web Interface

Runs the FastAPI backend and Next.js frontend together.

#### Backend (Terminal-1)

```bash
cd backend
pip install -r requirements.txt
uvicorn api:app --host 0.0.0.0 --port 8001
```

> **Note:** We hosted the backend on our institute's HPC cluster and connected it to the frontend via SSH tunnelling. For local development, the frontend talks to `http://localhost:8001` by default.

#### Frontend (Terminal-2)

```bash
cd frontend
npm install
npm run dev
```

To point the frontend at a different backend URL, copy `.env.example` to `frontend/.env.local` and change `NEXT_PUBLIC_API_URL`.

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Usage Examples

### Example 1 — Simple Aggregation

```
You: what is the average outstanding balance of all credit cards

Agent: The average outstanding balance of all credit cards is $3,787.50.
```

### Example 2 — Multi-Row Breakdown with Chart

```
You: Break down the total outstanding credit card balance by card tier.

Agent: The total outstanding credit card balance by card tier is as follows:
       - Gold:     $1,250.00
       - Platinum: $23,000.00
       - Standard: $6,050.00
```

<p align="left">
  <img src="assets/Example_chart.jpeg"/>
</p>

### Example 3 — Self-Healing Loop (Transparent to User)

```
You: Show me the total number of shares held for each stock ticker by the customers

[Internal: SQL generated → Execution error → Self-Healing triggered → Corrected SQL runs]

Agent: The total number of shares held for each stock ticker by the customers is as follows:

    -KO: 1000 shares
    -JNJ: 500 shares
    -PG: 400 shares
    -AMD: 300 shares
    -AAPL: 300 shares
```

<p aling="left">
  <img src="assets/Example_chart_2.jpeg">
</p>

### Example 4 — Guardrail Rejection

```
You: How do I make chocolate chip cookies?

Agent: ❌ Unrelated or unrecognised query.
```

## Limitations

- **Local LLM Latency:** `Qwen2.5-Coder-7B-Instruct` running locally on CPU(if capable) takes around 10 minutes per response. GPU or HPC inference is strongly recommended as response time is reduced to 5-10 seconds per response.
- **Mock / Public Data Only:** The database is built from AI-generated rows simulating NatWest enterprise data. It is not connected to any live NatWest systems.
- **Self-Healing Max Retries:** The recovery loop asks the LLM for up to 2 corrections. Each corrected query is re-checked by the SQL validator before it runs. If all attempts fail, the user is asked to rephrase — the raw error is logged on the server, never shown to the user.
- **Chart Complexity:** Bar, line, and pie charts are supported. Complex multi-axis or overlapping time-series plots may not render correctly in all edge cases.
- **No Cross-Session Memory:** There is no persistent conversation store. Each session is independent and resets on server restart.
- **HPC Dependency for Scale:** The full backend interface was developed and tested on an institute HPC cluster. Performance on consumer laptops will vary by available RAM and GPU.

---

## Future Improvements

- **Proactive Fraud & Anomaly Flagging:** A background monitoring agent that surfaces suspicious patterns before the user asks.
- **Policy RAG Integration:** Link the SQL data layer to unstructured NatWest policy PDFs via Retrieval-Augmented Generation.
- **Automated Daily Insights:** A scheduled summary agent delivering concise morning briefs with key trends, comparisons, and anomalies.
- **Authentication & RBAC:** Role-based access control so each user only queries data within their permitted scope.
- **Persistent Conversation Store:** Database-backed history for cross-session continuity.
- **Conversational Memory:** Rolling multi-turn context window enabling drill-down questions without restating prior context.
- **Streaming Responses:** Stream LLM tokens to the frontend for a more responsive feel during long inference runs.

---

All commits are signed off per DCO requirements (`git commit -s`). No proprietary data, real API keys, credentials, or confidential company information is included in this repository.

---

_Developed by Team Bytebankers — NatWest Group Code for Purpose, India Hackathon 2026._

> _"Data is only powerful if it is accessible. ~ByteBankers"_
