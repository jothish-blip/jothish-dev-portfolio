# Jothish Gandham — Cybersecurity Portfolio (`jothish-labs`)

Interactive Next.js portfolio showcasing flagship Linux server hardening and SOC investigation builds alongside Google Cybersecurity case studies, certifications, and an interactive workstation terminal.

**Live Site:** https://www.webjothishanalyst.site/  
**Portfolio Case-Study Repository:** https://github.com/jothish-blip/cybersecurity-portfolio

---

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling & UI:** Tailwind CSS, Framer Motion, Lucide React
- **Backend & Telemetry:** Supabase (auth, visitor telemetry, audit logging, contact pipeline)

---

## Flagship Builds (`public/independent-projects/`)

Highlighted in a dedicated section directly above the main Case Files carousel (`src/components/sections/IndependentProjects.tsx` & `src/lib/projects/independentProjects.ts`):

| Build | Title | Environment | Cover Asset |
|---|---|---|---|
| `01` | Linux Server Administration & Security Hardening (`Lab 00` – `Lab 06`) | Ubuntu 26.04.1 LTS ↔ Kali Linux | `public/independent-projects/linux-server-hardening/cover.jpg` |
| `02` | Linux Host-Based SOC Investigation (`Lab 01` – `Lab 06`) | Ubuntu 26.04.1 LTS ↔ Kali Linux | `public/independent-projects/linux-soc-investigation/cover.jpg` |

---

## Portfolio Case Files (`01` – `08`, `public/projects/`)

| No. | Title | Category | Cover Asset |
|---|---|---|---|
| `01` | Professional Statement | Professional | `public/projects/01-professional-statement/cover-1.png` |
| `02` | Botium Toys Security Audit | Audit & Compliance | `public/projects/02-botium-toys-security-audit/cover-1.png` |
| `03` | Network Security Event Analysis | Network Security | `public/projects/03-network-security-event-analysis/cover-1.png` |
| `04` | Linux File Permissions | System Administration | `public/projects/04-linux-file-permissions/cover-1.png` |
| `05` | SQL Filtering Queries | Database Security | `public/projects/05-sql-filtering-queries/cover-1.png` |
| `06` | Vulnerability Assessment | Vulnerability Management | `public/projects/06-vulnerability-assessment/cover-1.png` |
| `07` | Detection & Response (`07.1` – `07.7`) | Incident Response | `public/projects/07-detection-and-response/cover-7.png` |
| `08` | Algorithm for File Updates in Python | Automation & Scripting | `public/projects/08-algorithm-for-file-updates-in-python/cover-3.png` |

---

## Key Directory Structure

```text
jothish-dev-portfolio/
├── app/                         # Next.js App Router pages, API routes, and /ops dashboard
├── public/
│   ├── independent-projects/    # Flagship build cover assets (separated from projects/)
│   └── projects/                # Case file cover imagery (01 through 08)
├── src/
│   ├── components/sections/     # IndependentProjects, Projects carousel, Skills, Terminal
│   ├── data/                    # Skills, certifications, and knowledge-graph resolvers
│   └── lib/projects/            # independentProjects.ts & projectData.ts
└── supabase/                    # Database migrations and security policies
```

---

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or the Next.js assigned port if `3000` is in use).
