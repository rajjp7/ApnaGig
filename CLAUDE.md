# Claude Code Instructions — Bank Verification Page (Frontend Match)

## Your Task
Analyze the existing React frontend thoroughly, then build a BankVerification page
that looks and feels identical to the rest of the app. Match everything — colors,
component patterns, routing, API call style, spacing, fonts.

---

## Step 1 — Read the Entire Frontend First

Run these commands. Do not skip any of them.

```bash
# Map the full frontend structure
find . -type f \( -name "*.jsx" -o -name "*.tsx" -o -name "*.js" -o -name "*.ts" -o -name "*.css" \) \
  | grep -v node_modules | grep -v __pycache__ | grep -v .next | sort

# Read every component and page file
find . -type f \( -name "*.jsx" -o -name "*.tsx" \) | grep -v node_modules | xargs cat

# Read routing
find . -name "App.jsx" -o -name "App.tsx" -o -name "router*" -o -name "routes*" \
  | grep -v node_modules | xargs cat 2>/dev/null

# Read how API calls are made
grep -r "fetch\|axios\|api\|baseURL\|API_URL" --include="*.js" --include="*.jsx" \
  --include="*.ts" --include="*.tsx" . | grep -v node_modules | head -40

# Read global styles
find . -name "*.css" -o -name "*.scss" -o -name "tailwind.config*" \
  | grep -v node_modules | xargs cat 2>/dev/null | head -200

# Read package.json for dependencies
cat package.json
```

From this analysis, extract and note:
- Exact folder where pages live
- Exact folder where components live
- How routes are defined (React Router v5/v6, file-based, etc.)
- How API calls are made (fetch/axios, base URL, any auth headers)
- UI library in use (Tailwind, MUI, Chakra, plain CSS, custom)
- Color scheme and design tokens
- How forms are built in existing pages
- How loading and error states are shown
- How navigation/sidebar links are added

---

## Step 2 — Build the Page to Match

Using everything learned in Step 1, create ONE new file: `BankVerification`
(jsx or tsx, matching the project convention).

The page must have:

### Two entry modes the user picks between:
1. Manual income entry — form fields for platform, monthly income, months active, bank account last 4 digits
2. Statement upload — file drop/picker for PDF or image

### After submission, show a results panel with:
- Pass / fail status
- Flags list (if any)
- Updated confidence score (score + tier label)
- Simulated transaction table (for uploads only)

### Rules for building the UI:
- Use the EXACT same component patterns seen in other pages — same card style, same button style, same input style, same color variables
- If the project uses Tailwind, use Tailwind classes that match other pages
- If the project uses a UI library (MUI, Chakra etc), use the same components
- If the project uses plain CSS, write CSS in the same pattern (CSS modules, styled-components, inline, etc.)
- Match spacing, font sizes, and border radius to existing pages exactly
- Do not introduce any new UI library or dependency

---

## Step 3 — Wire API Calls

Use the exact same pattern as existing API calls in the project.

Endpoints to call:

POST `/worker/{workerId}/verify-income/manual`
- Form fields: platform, monthly_income, months_active, account_number_last4

POST `/worker/{workerId}/verify-income/statement`
- Form fields: platform, file (multipart)

GET `/worker/{workerId}/verify-income/status`
- On page load, call this to show existing verification if already done

Get `workerId` the same way other pages get the current worker — from URL params,
context, props, or auth state. Look at how other pages do it and copy that pattern exactly.

---

## Step 4 — Add to Router and Navigation

Find where routes are defined. Add the new route mirroring how other routes are added.

Find where the sidebar or nav menu is defined. Add a link to the bank verification page
using the same nav item pattern as existing links.

---

## Step 5 — Verify

```bash
# Start the frontend
npm run dev  # or npm start — use whatever the project uses

# Confirm:
# 1. Page loads without console errors
# 2. Mode selector renders correctly
# 3. Manual form submits and shows result
# 4. File upload picker works
# 5. Nav link appears and routes correctly
```

---

## Hard Rules

- Read before writing — do not create a single line of code before finishing Step 1
- One new file only for the component/page
- No new npm packages
- No new CSS files unless the project uses separate CSS files per component
- Match the existing codebase style exactly — a judge should not be able to tell this page was added last
- Do not modify any existing file except the router and nav to add the new route and link