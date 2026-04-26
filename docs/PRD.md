# Product Requirements Document: InfoSec News

## Overview

**Product Name**: InfoSec News (working title)
**Version**: 1.0
**Last Updated**: 2026-04-23
**Status**: Pre-development

### Vision
A cybersecurity intelligence dashboard that aggregates, enriches, and presents security news and vulnerability data through a distinctive terminal/CRT-inspired interface. Built for security professionals and enthusiasts who want a fast, intelligent, and visually unique way to stay on top of the threat landscape.

### Problem Statement
Cybersecurity professionals need to monitor multiple news sources, CVE databases, and threat feeds daily. Existing solutions are either plain RSS readers with no intelligence layer, or enterprise platforms that are expensive and bloated. There is no free, visually compelling tool that aggregates cybersec news, scores threats with AI, tracks CVEs, and delivers actionable daily briefings — all in one place.

### Target Users
- **Primary**: Security analysts, SOC operators, penetration testers, and security engineers who consume cybersec news daily
- **Secondary**: Students and career-changers interested in cybersecurity who want a curated, approachable news source
- **Tertiary**: CISOs and security managers who want a quick daily threat briefing

---

## Features & Requirements

### F1: News Feed Aggregation
**Priority**: P0 (Must Have) | **Phase**: 1

**Description**: Automatically ingest articles from multiple cybersecurity news sources and present them in a unified feed.

**Data Sources**:
| Source | Type | URL |
|--------|------|-----|
| Krebs on Security | RSS | krebsonsecurity.com/feed/ |
| BleepingComputer | RSS | bleepingcomputer.com/feed/ |
| The Hacker News | RSS | feeds.feedburner.com/TheHackersNews |
| Dark Reading | RSS | darkreading.com/rss.xml |
| Threatpost | RSS | threatpost.com/feed/ |
| r/netsec | Reddit JSON | reddit.com/r/netsec/.json |
| r/cybersecurity | Reddit JSON | reddit.com/r/cybersecurity/.json |

**Acceptance Criteria**:
- [ ] Articles are ingested from all listed sources every 2 hours via automated cron
- [ ] Duplicate articles (same URL) are not stored twice
- [ ] Each article displays: title, source, author (if available), publish date, and content snippet
- [ ] Articles are displayed newest-first by default
- [ ] Users can filter articles by source
- [ ] Feed loads in under 2 seconds on a standard connection

**User Stories**:
- As a security analyst, I want to see the latest cybersec news from multiple sources in one place so I don't need to check 7 different sites.
- As a user, I want to filter by source so I can focus on publications I trust most.

---

### F2: CRT/Hacker Terminal Aesthetic
**Priority**: P0 (Must Have) | **Phase**: 1

**Description**: A distinctive visual identity inspired by retro CRT monitors and terminal interfaces. This is the project's signature — not a theme bolted on, but the core visual language.

**Design Elements**:
- **Scanline overlay**: Semi-transparent horizontal lines across the entire viewport simulating CRT display
- **Phosphor glow**: Green text with `text-shadow` glow effect (`#00ff41`)
- **Screen flicker**: Subtle opacity animation simulating CRT refresh
- **Monospace typography**: VT323 or IBM Plex Mono as primary font
- **Terminal prompt decorations**: `> _` prefix on section headers
- **Glitch text**: Chromatic aberration effect on the site logo/title
- **Color palette**: Terminal green (#00ff41), amber (#ffb000), CRT black (#0a0a0a), dark background (#0d1117)

**Acceptance Criteria**:
- [ ] Dark mode (default) features full CRT aesthetic: scanlines, glow, flicker
- [ ] Light/corporate mode disables CRT effects and uses a clean, professional design
- [ ] Theme preference persists across sessions (localStorage)
- [ ] CRT effects do not impact text readability or accessibility
- [ ] CRT effects perform well (no jank or high CPU usage)
- [ ] Works on mobile without degraded performance

**User Stories**:
- As a cybersec enthusiast, I want the app to look and feel like a hacker terminal so it stands out from generic news sites.
- As a corporate user, I want a clean mode I can use in a professional setting.

---

### F3: AI-Powered Article Enrichment
**Priority**: P0 (Must Have) | **Phase**: 2

**Description**: Every ingested article is processed by AI to generate a TL;DR summary, threat/relevance scores, and a category tag.

**Enrichment Fields**:
| Field | Type | Description |
|-------|------|-------------|
| ai_summary | Text | 2-3 sentence TL;DR written in intelligence analyst style |
| threat_score | Integer 1-100 | How dangerous/urgent is the described threat |
| relevance_score | Integer 1-100 | How relevant to a security professional's daily work |
| category | Enum | One of: malware, vulnerability, apt, data-breach, policy, tools, other |

**Score Severity Mapping**:
- 80-100: Critical (red)
- 50-79: High (amber/orange)
- 20-49: Medium (yellow)
- 1-19: Low (green)

**Acceptance Criteria**:
- [ ] New articles are enriched within 15 minutes of ingestion
- [ ] AI summaries are concise, accurate, and use appropriate technical terminology
- [ ] Threat and relevance scores are consistent and meaningful
- [ ] Categories are accurate at least 90% of the time
- [ ] Enrichment runs as a background cron job (not blocking page loads)
- [ ] Users can sort articles by threat score, relevance score, or date
- [ ] Users can filter articles by category
- [ ] Cost per article enrichment stays under $0.01

**User Stories**:
- As a busy analyst, I want a 2-sentence summary of each article so I can scan 50 stories in under a minute.
- As a SOC operator, I want to see which stories represent the highest threats so I can prioritize my reading.
- As a user, I want to filter by category (e.g., show me only vulnerability news) to focus on my area.

---

### F4: CVE Spotlight
**Priority**: P1 (Should Have) | **Phase**: 3

**Description**: A dedicated page tracking recent CVEs from NIST NVD, with CISA Known Exploited Vulnerabilities (KEV) flagged prominently.

**Data Sources**:
- NIST NVD API v2: `services.nvd.nist.gov/rest/json/cves/2.0`
- CISA KEV Catalog: `cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json`

**Acceptance Criteria**:
- [ ] CVEs from the last 7 days are fetched daily and stored
- [ ] Each CVE displays: ID, description, CVSS score, severity, vendor, product
- [ ] CVEs in the CISA KEV catalog are flagged with "ACTIVELY EXPLOITED" banner
- [ ] KEV entries show the CISA remediation deadline
- [ ] Users can filter by severity, KEV-only, and search by vendor/product
- [ ] CVE table uses ASCII box-drawing characters in CRT mode
- [ ] CVSS scores are color-coded by severity

**User Stories**:
- As a vulnerability manager, I want to see which CVEs are actively exploited so I can prioritize patching.
- As a security engineer, I want to search CVEs by vendor/product to see if my stack is affected.

---

### F5: Threat Radar Visualization
**Priority**: P1 (Should Have) | **Phase**: 3

**Description**: An animated radial chart on the homepage showing the current "pulse" of the cybersecurity threat landscape.

**Specifications**:
- D3.js-powered radar/radial chart
- 6 axes representing categories: malware, vulnerabilities, APTs, data breaches, policy, tools
- Axis length = average threat score of articles in that category (last 7 days)
- Animated sweep line (like a physical radar) in terminal green
- Individual high-scoring articles appear as blips on the radar
- Numeric "THREAT LEVEL: XX/100" readout (overall average)
- Pulse animation speed correlates with threat level

**Acceptance Criteria**:
- [ ] Radar renders with real data from the last 7 days of articles
- [ ] Sweep line animates continuously
- [ ] Blips are clickable and link to the corresponding article
- [ ] Responsive: works on desktop and mobile
- [ ] Light mode uses a clean, flat design variant
- [ ] Does not cause performance issues (D3 dynamically imported, SSR disabled)

**User Stories**:
- As a security professional, I want a visual overview of the current threat landscape so I can quickly assess which areas are most active.

---

### F6: Daily Intelligence Briefing
**Priority**: P1 (Should Have) | **Phase**: 3

**Description**: An AI-generated daily briefing page formatted like a professional intelligence report.

**Briefing Structure**:
1. **Executive Summary** — 3-4 sentences overview
2. **Top Threats** — Numbered list with threat level indicators
3. **Vulnerability Watch** — New critical CVEs and KEV additions
4. **Sector Impact** — Which industries are most affected
5. **Recommended Actions** — Actionable bullet points

**Acceptance Criteria**:
- [ ] Briefing is generated daily at 8 AM UTC from top 15 articles + new KEV CVEs
- [ ] Formatted in Markdown, rendered with proper styling
- [ ] CRT mode: styled like a classified document with decorative headers, typewriter animation on first load
- [ ] Archive of previous briefings accessible by date
- [ ] Each briefing references the source articles it drew from

**User Stories**:
- As a CISO, I want a concise daily threat briefing I can read in 2 minutes to stay informed without checking multiple sources.
- As an analyst, I want to review past briefings to track how the threat landscape has evolved.

---

### F7: Live News Ticker
**Priority**: P2 (Nice to Have) | **Phase**: 4

**Description**: A continuously scrolling headline bar showing the latest article titles.

**Acceptance Criteria**:
- [ ] Displays the 20 most recent headlines in a horizontal scrolling loop
- [ ] Pauses on hover
- [ ] Clicking a headline navigates to the article
- [ ] CRT mode: green text on dark background, `///` delimiters
- [ ] Light mode: clean bar with subtle border
- [ ] Data refreshes every 5 minutes without page reload

**User Stories**:
- As a user, I want a ticker showing breaking cybersec headlines so I can see what's new at a glance.

---

## Non-Functional Requirements

### Performance
- Homepage loads in under 3 seconds (LCP)
- Lighthouse Performance score > 90
- ISR: homepage revalidates every 5 minutes, article pages every 1 hour
- Pagination: 20 articles per page to limit payload size

### Security
- API endpoints protected by CRON_SECRET header
- Supabase Row Level Security enabled on all tables
- No secrets exposed to the client (service role key server-only)
- Input sanitization on any user-facing filters/search

### Accessibility
- CRT effects do not impair readability (sufficient contrast ratios)
- All interactive elements keyboard navigable
- Semantic HTML structure
- Alt text on images

### Deployment
- Hosted on Vercel (free or Pro tier)
- Supabase free tier (sufficient for expected data volume)
- Environment variables managed via Vercel dashboard
- Automated cron jobs via Vercel Cron

---

## Database Schema

### articles
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| title | TEXT | NOT NULL |
| url | TEXT | UNIQUE, NOT NULL |
| source | TEXT | NOT NULL |
| author | TEXT | Nullable |
| published_at | TIMESTAMPTZ | |
| ingested_at | TIMESTAMPTZ | DEFAULT now() |
| content_snippet | TEXT | First ~500 chars |
| image_url | TEXT | Nullable |
| category | TEXT | Set by AI enrichment |
| ai_summary | TEXT | Set by AI enrichment |
| threat_score | INTEGER | 1-100, set by AI |
| relevance_score | INTEGER | 1-100, set by AI |
| is_enriched | BOOLEAN | DEFAULT FALSE |
| metadata | JSONB | DEFAULT '{}' |

### cves
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| cve_id | TEXT | UNIQUE (e.g., CVE-2024-12345) |
| description | TEXT | |
| cvss_score | NUMERIC(3,1) | 0.0 - 10.0 |
| cvss_vector | TEXT | |
| severity | TEXT | CRITICAL/HIGH/MEDIUM/LOW |
| published_date | TIMESTAMPTZ | |
| last_modified | TIMESTAMPTZ | |
| is_kev | BOOLEAN | DEFAULT FALSE |
| kev_due_date | DATE | CISA remediation deadline |
| vendor | TEXT | |
| product | TEXT | |
| references | JSONB | DEFAULT '[]' |
| fetched_at | TIMESTAMPTZ | DEFAULT now() |

### briefings
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| date | DATE | UNIQUE |
| content | TEXT | Markdown formatted |
| article_ids | UUID[] | Source articles |
| cve_ids | UUID[] | Highlighted CVEs |
| generated_at | TIMESTAMPTZ | DEFAULT now() |

---

## Success Metrics
- App loads and displays fresh articles within 2 hours of source publication
- AI enrichment processes 100% of articles within 15 minutes of ingestion
- Users can identify the top 5 threats of the day in under 30 seconds
- Daily briefing is generated and available by 8:30 AM UTC each day
- Positive reception: users find the CRT aesthetic distinctive and the AI summaries useful

---

## Future Considerations (Post v1.0)
- User accounts and personalized feeds
- Email/Slack notifications for critical threats
- Bookmarking and reading lists
- Community features (comments, upvotes)
- MITRE ATT&CK framework mapping
- Threat actor profiles
- API for third-party integrations
- Sound effects (CRT hum, keystrokes) as optional feature
