# TaxSense CDO — User Manual & High-Level Description

> **Version:** 1.0.0 — Prototype Release  
> **Date:** May 2026  
> **Project:** Computer Science / Technopreneurship  
> **Location:** Cagayan de Oro City (Metropolitan Area), Philippines  

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [High-Level System Description](#2-high-level-system-description)
   - 2.1 [Problem Context](#21-problem-context)
   - 2.2 [Solution Architecture](#22-solution-architecture)
   - 2.3 [Technology Stack](#23-technology-stack)
   - 2.4 [Multi-Agent System (MAS) Design](#24-multi-agent-system-mas-design)
3. [Getting Started](#3-getting-started)
   - 3.1 [Prerequisites](#31-prerequisites)
   - 3.2 [Running the Application](#32-running-the-application)
   - 3.3 [Logging In](#33-logging-in)
   - 3.4 [Setting Up Your Gemini API Key](#34-setting-up-your-gemini-api-key)
4. [Feature Guide (Page-by-Page)](#4-feature-guide-page-by-page)
   - 4.1 [Dashboard](#41-dashboard)
   - 4.2 [Receipt Scanner (Collector Agent)](#42-receipt-scanner-collector-agent)
   - 4.3 [Compliance Monitor (Compliance Agent)](#43-compliance-monitor-compliance-agent)
   - 4.4 [Audit Shield](#44-audit-shield)
   - 4.5 [Affidavit Generator (Document Agent)](#45-affidavit-generator-document-agent)
   - 4.6 [CDO Fiscal Calendar](#46-cdo-fiscal-calendar)
   - 4.7 [Settings](#47-settings)
5. [Compliance Logic Reference](#5-compliance-logic-reference)
6. [CDO Local Ordinance Context](#6-cdo-local-ordinance-context)
7. [Revenue Model](#7-revenue-model)
8. [Troubleshooting](#8-troubleshooting)
9. [Glossary](#9-glossary)

---

## 1. Executive Summary

**TaxSense CDO** is an Agentic AI platform designed to close the *Tax Compliance Gap* experienced by Micro, Small, and Medium Enterprises (MSMEs) in Cagayan de Oro City as it transitions into the Philippines' **4th Metropolitan Area in 2026**.

The platform addresses a critical, recurring problem: the CDO City Treasurer's Office applies a **standard 10% projected annual growth** to all businesses during permit renewal — regardless of actual performance. MSMEs that experienced flat or negative growth are therefore assessed taxes on *assumed* revenue rather than *actual* revenue, often leading to unjust over-taxation.

TaxSense CDO acts as a **virtual Tax Compliance Officer** by:

- Automatically scanning and categorizing BIR official receipts via OCR
- Monitoring actual vs. projected revenue in real time
- Triggering an **Audit Alert** when actual growth falls at or below 5%
- Autonomously drafting a legal **Affidavit of Reduced Revenue** ready for notarization and submission to CDO City Hall / BPLD

---

## 2. High-Level System Description

### 2.1 Problem Context

| Issue | Impact |
|---|---|
| **Manual Receipt Compilation** | Business owners struggle to compile physical receipts for year-end assessments |
| **Assumed Growth Audits** | CDO applies a 10% projected growth rate; businesses with lower actual growth are over-taxed |
| **Knowledge Gap** | Most MSMEs cannot afford dedicated accountants familiar with BPLD requirements |
| **Audit Risk** | Without data-driven evidence, businesses cannot dispute assumed assessments |

**Target Audience:** 25,000+ registered MSMEs in CDO, particularly in:
- Food service (Shawarma/Biryani shops, restaurants)
- Retail (Divisoria, Uptown market vendors)
- BPO-support and services sector

### 2.2 Solution Architecture

TaxSense CDO follows a **Multi-Agent System (MAS)** architecture with three specialized AI agents operating within a unified web interface:

```
┌─────────────────────────────────────────────────┐
│              TaxSense CDO Frontend              │
│           (Vite + React, localhost:5173)        │
└──────────────┬──────────────────────────────────┘
               │
   ┌───────────┼───────────┐
   ▼           ▼           ▼
┌────────┐ ┌─────────┐ ┌──────────┐
│Collector│ │Complianc│ │Document  │
│ Agent  │ │e Agent  │ │ Agent    │
└────┬───┘ └────┬────┘ └────┬─────┘
     │          │            │
     ▼          ▼            ▼
  OCR +      Revenue      Affidavit
  Gemini     Analysis     Generation
  Parsing    (CDO Rules)  (Legal Draft)
```

### 2.3 Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend Framework** | Vite + React 18 | Component-based UI |
| **Routing** | React Router v6 | Single-page navigation |
| **State Management** | React Context API | Global app state |
| **Persistence** | Browser localStorage | Local data storage |
| **AI Engine** | Google Gemini 2.0 Flash | LLM reasoning for all agents |
| **OCR Engine** | Tesseract.js v5 | In-browser receipt text extraction |
| **Charts** | Recharts | Revenue/tax visualization |
| **File Upload** | react-dropzone | Drag-and-drop receipt upload |
| **Notifications** | react-hot-toast | In-app alerts and toasts |
| **Icons** | lucide-react | UI iconography |
| **Fonts** | Google Fonts (Inter, JetBrains Mono) | Typography |

### 2.4 Multi-Agent System (MAS) Design

#### 🔍 Collector Agent
- **Trigger:** User uploads a receipt image to the Scanner page
- **Step 1 — OCR:** Tesseract.js extracts raw text from the image (JPG, PNG, TIFF, BMP, WEBP)
- **Step 2 — AI Parsing:** Raw OCR text is passed to Google Gemini with a structured prompt
- **Output:** Structured JSON: `vendor`, `date`, `amount`, `OR number`, `TIN`, `category`, `type`
- **Fallback:** If no Gemini API key is set, raw OCR text is shown for manual correction

#### 🧠 Compliance Agent
- **Trigger:** User clicks "Run Analysis" on the Compliance Monitor page
- **Input:** Business profile (revenues, sector) + scanned receipt data
- **Logic:** Compares actual growth rate against CDO's 10% projected growth threshold
- **Output:** AI-generated compliance assessment, risk list, recommended actions
- **Alert Rule:** Fires when `actual growth rate is 5% or less`

#### 📄 Document Agent
- **Trigger:** User clicks "Generate Affidavit" on the Affidavit Generator page
- **Input:** Full business profile (name, owner, TIN, BPLD no., revenues, growth rate)
- **Output:** Formally formatted Affidavit of Reduced Revenue in Philippine notarial style
- **Post-Generation:** User can copy text or open the browser print dialog

#### 🛡️ Audit Shield (Rule-Based, Always Active)
- Monitors compliance threshold continuously — **no API key required**
- Fires `Audit Risk` alert when `growthRate is 5% or less`
- Displays persistent banner on sidebar and Dashboard

---

## 3. Getting Started

### 3.1 Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher
- A modern web browser (Chrome, Edge, Firefox)
- *(Optional but recommended)* A **Google Gemini API key** for full AI features

### 3.2 Running the Application

```bash
# Navigate to the project directory
cd z:\TaxSense

# Install dependencies (first time only)
npm install

# Start the development server
npm run dev
```

The app will be available at: **http://localhost:5173**

### 3.3 Logging In

On the Login page, you have three options:

| Option | How-To |
|---|---|
| **Demo Account (Quick)** | Click "Maria Santos" or "Juan dela Cruz" — credentials are auto-filled |
| **Manual Login** | Type any email + password (any values work for the prototype) |
| **Register** | Click "Register" to create a new account with your real business name |

> User data is stored only in your browser's `localStorage`. No data is sent to any external server except direct API calls to Google Gemini.

### 3.4 Setting Up Your Gemini API Key

1. Visit [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"** and copy the key
4. In TaxSense CDO, go to **Settings** in the sidebar
5. Paste the key in the **"API Key"** field and click **"Save Key"**
6. A green badge confirms: *"API key is configured. AI agents are active."*

> Your API key is saved only in your browser's `localStorage` and is never transmitted to TaxSense servers.

---

## 4. Feature Guide (Page-by-Page)

### 4.1 Dashboard

**URL:** `/dashboard`  
**Purpose:** High-level overview of your tax compliance status at a glance.

#### Stat Cards (Top Row)

| Card | What It Shows |
|---|---|
| **Current Year Revenue** | Declared gross receipts for the current year |
| **Actual Growth Rate** | Your growth % vs. the CDO 10% projection |
| **Scanned Receipts** | Total documents processed by the Collector Agent |
| **Est. Tax Overpayment** | Projected over-taxation if the 10% assumed growth is applied |

#### Charts

- **Revenue vs. Projected (Area Chart):** Monthly actual revenue vs. the CDO 10% growth projection line
- **Tax Liability Comparison (Bar Chart):** Actual local business tax vs. CDO assumed tax side-by-side

#### Audit Risk Banner

If your growth rate is **5% or less**, a pulsing red banner appears with a direct link to the Affidavit Generator.

#### Quick Actions

Shortcut buttons to: Scan Receipt, Run Analysis, View Alerts, Generate Affidavit.

---

### 4.2 Receipt Scanner (Collector Agent)

**URL:** `/scanner`  
**Purpose:** Upload and process BIR official receipts using OCR + Gemini AI.

#### Mode 1: OCR Scan (Upload)

1. Click the **"OCR Scan (Upload)"** tab
2. Drag and drop a receipt image, or click the dropzone to browse files
3. Tesseract.js extracts text (progress bar is shown during extraction)
4. Gemini parses the text into structured fields (requires API key)
5. Review extracted data: Vendor, Date, Amount, OR Number, Category, Type
6. Click **"Save Receipt"** to save to your local database

**Supported image formats:** JPG, JPEG, PNG, TIFF, BMP, WEBP

#### Mode 2: Manual Entry

1. Click the **"Manual Entry"** tab
2. Fill in: Type, Category, Vendor, Amount (₱), Date, Description
3. Click **"Save Receipt"**

#### Receipt List

All saved receipts appear on the right panel with:
- Green dot = Income | Red dot = Expense
- Vendor, date, category, amount
- Delete button (revealed on hover)

---

### 4.3 Compliance Monitor (Compliance Agent)

**URL:** `/compliance`  
**Purpose:** Enter revenue data, view compliance metrics, and run AI analysis.

#### Step 1: Business Revenue Profile

Fill in your business details — all fields auto-save as you type:

| Field | Description |
|---|---|
| Business Name | Name as registered with BPLD |
| Owner Name | Full legal name of the owner |
| Business Sector | Food Service, Retail, BPO Support, etc. |
| BPLD Permit No. | Your current Business Permit number |
| Previous Year Revenue | Gross receipts from the prior fiscal year (in ₱) |
| Current Year Revenue | Gross receipts for the current year (in ₱) |
| BIR TIN | Your Bureau of Internal Revenue Taxpayer ID |
| Business Address | Full CDO address |

#### Step 2: Compliance Metrics Cards

| Card | Content |
|---|---|
| **Growth Score Gauge** | Radial chart: Red = Audit Risk, Green = Compliant |
| **Revenue Breakdown** | Prev. year, current year, CDO projected (10%), shortfall, deviation |
| **Tax Impact Analysis** | Actual tax, CDO assumed tax, potential over-taxation amount |

#### Step 3: AI Analysis

Click **"Run Analysis"** — the Compliance Agent returns:
- Assessment summary
- Identified compliance risks
- Specific CDO BPLD recommendations
- Whether an Affidavit is recommended (yes/no + reason)

---

### 4.4 Audit Shield

**URL:** `/audit-shield`  
**Purpose:** View real-time audit alerts, CDO compliance rules, and agent activity.

#### Shield Status Banner

| Status | Condition | Appearance |
|---|---|---|
| Safe | Growth > 5% | Green — "Audit Shield Active" |
| Risk Detected | Growth ≤ 5% | Red, pulsing — "Audit Risk Detected" + action buttons |

#### Active Alerts Panel

- Alerts generated automatically by the system (Audit Risk, compliance warnings)
- Each alert: type, title, message, timestamp, mark-as-read button
- "Clear All" button to dismiss all alerts

#### CDO Compliance Rules Reference

Three hard-coded ordinance rules always displayed for reference:
1. Section 6A — CDO Local Revenue Code (10% growth baseline)
2. BPLD Guideline 2025-03 (30-day affidavit filing window)
3. TaxSense Audit Alert Rule (5% deviation trigger)

#### Agent Activity Log

Shows the 10 most recent agent actions with status indicators (success, error, running).

---

### 4.5 Affidavit Generator (Document Agent)

**URL:** `/affidavit`  
**Purpose:** Auto-draft a legally formatted Affidavit of Reduced Revenue for CDO BPLD submission.

#### Requirements

- Business Name, Previous Year Revenue, and Current Year Revenue must be filled in Compliance Monitor
- A Gemini API key must be set in Settings

#### How to Generate

1. Review the **Document Details** panel on the left — confirm your data is correct
2. Click **"Generate Affidavit"**
3. The Document Agent drafts the affidavit using your data + CDO legal templates
4. The full affidavit appears in the **Affidavit Preview** panel on the right

#### Generated Document Includes

- Republic of the Philippines / City of Cagayan de Oro header
- Affiant's full personal and business details
- Statement of facts: actual revenue, prior year revenue, growth deviation
- Reference to CDO Local Revenue Code
- Verification and Jurat section (for Notary Public signature)

#### Export Options

| Action | Button |
|---|---|
| Copy text to clipboard | "Copy" |
| Print / Save as PDF | "Print" (opens formatted browser print dialog) |

#### Submission Guide (After Printing)

1. Review affidavit for accuracy
2. Sign before a **Notary Public**
3. Attach BIR official receipts and bank statements as annexes
4. Submit to **CDO City Hall BPLD** within **30 days** of assessment notice
5. Keep a notarized copy for your records

---

### 4.6 CDO Fiscal Calendar

**URL:** `/calendar`  
**Purpose:** All 2026 BPLD and BIR deadlines in a single organized view.

#### Priority Color Coding

| Color | Priority | Meaning |
|---|---|---|
| 🔴 Red | Critical | Permit renewal, annual income tax return |
| 🟡 Amber | High | Monthly/quarterly filings with late penalties |
| 🔵 Blue | Medium | Regular compliance filings |

#### Key 2026 Deadlines

| Date | Deadline | Category |
|---|---|---|
| **Jan 1–20** | Business Permit Renewal — One-Stop-Shop | BPLD — Critical |
| **Jan 31** | VAT Declaration — BIR Form 2550M | BIR — High |
| **Feb 28** | Alphalist of Employees — BIR Form 1604-C | BIR — High |
| **Apr 15** | Annual Income Tax Return — BIR Form 1701 | BIR — Critical |
| **Jul 20** | VAT Declaration — 2nd Quarter (2550Q) | BIR — High |
| **Nov 15** | CDO BPLD Pre-Assessment Notice | BPLD — High |
| **Dec 31** | Year-End Revenue Summary Preparation | Preparation — Critical |

---

### 4.7 Settings

**URL:** `/settings`  
**Purpose:** Configure your API key and manage system preferences.

#### Sections

| Section | What To Do |
|---|---|
| **Gemini API Key** | Paste your key, click "Save Key". Toggle eye icon to show/hide. |
| **AI Agent Status** | View which agents are active. Audit Shield is always active. |
| **System Information** | Account info, receipt count, platform version. |
| **Danger Zone** | "Clear All Receipt Data" — permanently deletes all receipts. |

---

## 5. Compliance Logic Reference

### Audit Alert Threshold

```
Audit Alert = TRUE  when:  actualGrowthRate ≤ 5%
Audit Alert = FALSE when:  actualGrowthRate > 5%

Where:
  actualGrowthRate = ((currentYearRevenue - prevYearRevenue) / prevYearRevenue) × 100
```

### Tax Estimation Formulas

```
Actual Local Business Tax  = currentYearRevenue × 0.02
CDO Assumed Tax            = (prevYearRevenue × 1.10) × 0.02
Potential Over-taxation    = CDO Assumed Tax − Actual Local Business Tax
```

> The 2% local business tax rate is an approximation. Actual rates vary by sector and gross receipt bracket per the CDO Local Revenue Code.

### Growth Rate Classification

| Growth Rate | Classification | Recommended Action |
|---|---|---|
| > 10% | Above Projection | No action needed |
| 6% – 10% | Within Acceptable Range | Compliant — monitor |
| 1% – 5% | **Audit Risk Zone** | Generate Affidavit of Reduced Revenue |
| 0% or below | **Critical Audit Risk** | Immediate Affidavit required |

---

## 6. CDO Local Ordinance Context

### Section 6A — CDO Local Revenue Code
The City Treasurer's Office uses a **10% standard annual growth projection** as the default baseline for computing local business tax during Business Permit Renewal. This is applied unless the business submits documentary evidence of actual lower revenue.

### BPLD Guideline 2025-03
Businesses have a **30-day window** from the date of assessment to file a dispute using a notarized **Affidavit of Reduced Revenue**, supported by BIR official receipts and/or bank statements.

### CDO One-Stop-Shop (January 1–20)
The annual Business Permit Renewal window where all permits, clearances, and taxes are processed at a single CDO City Hall location. This is the most critical deadline for all CDO MSMEs.

---

## 7. Revenue Model

| Tier | Features | Price |
|---|---|---|
| **Free** | Basic receipt tracking (manual entry), CDO Calendar, Dashboard overview | ₱0 / month |
| **Audit Shield** | Full OCR scanning, AI compliance analysis, Affidavit generation, proactive alerts | ₱499 / month + 5% of tax savings realized |

The performance-based fee (5% of verified tax savings) is calculated per tax assessment cycle and is waived if no savings are achieved.

---

## 8. Troubleshooting

| Problem | Likely Cause | Solution |
|---|---|---|
| AI features not working | Gemini API key not set | Go to **Settings** and add your Gemini API key |
| OCR shows garbled text | Blurry or low-quality receipt image | Use a clearer, higher-resolution image with good lighting |
| "Generate Affidavit" button is disabled | Business revenue fields are empty | Fill Previous and Current Year Revenue in **Compliance Monitor** |
| Audit Shield not triggering | Revenue data not entered | Enter both revenue figures in **Compliance Monitor** |
| Data lost after closing browser | Unlikely — data is in localStorage | Ensure your browser does not clear localStorage on close |
| Gemini returns an error | Invalid API key or quota exceeded | Verify key at aistudio.google.com; check your usage limits |
| App not loading at localhost:5173 | Dev server not running | Run `npm run dev` in the project directory |

---

## 9. Glossary

| Term | Definition |
|---|---|
| **MSME** | Micro, Small, and Medium Enterprise — the primary users of TaxSense CDO |
| **BPLD** | Business Permits and Licensing Division — CDO City Hall office that issues business permits |
| **CDO** | Cagayan de Oro City — Philippines' 4th Metropolitan Area (effective 2026) |
| **BIR** | Bureau of Internal Revenue — the national tax authority of the Philippines |
| **OCR** | Optical Character Recognition — converts receipt images to machine-readable text |
| **Affidavit of Reduced Revenue** | A notarized legal document submitted to BPLD to dispute assumed 10% growth assessments |
| **Audit Risk** | Triggered when actual business growth is 5% or less — signals potential over-taxation |
| **Compliance Gap** | The inability of MSMEs to accurately report actual revenue and defend against audit assumptions |
| **Jurat** | The certification section of a Philippine affidavit, signed by the Notary Public |
| **LBT** | Local Business Tax — annual tax imposed by CDO on gross business receipts (approximately 2%) |
| **MAS** | Multi-Agent System — architecture where multiple specialized AI agents collaborate |
| **One-Stop-Shop** | The January BPLD renewal window for all CDO business permits and taxes |
| **Tesseract.js** | Open-source OCR engine that runs entirely in the browser |
| **Gemini 2.0 Flash** | Google's fast LLM used by TaxSense CDO's three AI agents |
| **localStorage** | A browser-based storage mechanism used to persist user data without a backend database |

---

*TaxSense CDO — Empowering MSMEs in Metropolitan Cagayan de Oro through Agentic AI*  
*Built for the Golden Age of CDO 2026*
