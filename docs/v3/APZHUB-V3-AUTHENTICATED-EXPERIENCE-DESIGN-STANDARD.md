# APZHUB V3 — Authenticated Experience Design & Layout Standard

| Field                         | Value                                                                                                                                                                                                                                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status                        | **OWNER DESIGN DIRECTION — AUTHORITATIVE**                                                                                                                                                                                                                                           |
| Date                          | 2026-08-22                                                                                                                                                                                                                                                                           |
| Applies to                    | Authenticated APZHUB: Home, Organisation Admin, shared nav/header, common settings/account, future authenticated Products                                                                                                                                                            |
| Visual direction              | [visuals/04-apzhub-v3-authenticated-experience-direction.png](./visuals/04-apzhub-v3-authenticated-experience-direction.png)                                                                                                                                                         |
| Public/commercial counterpart | [APZHUB-V3-VISUAL-01-PUBLIC-LANDING.md](./APZHUB-V3-VISUAL-01-PUBLIC-LANDING.md)                                                                                                                                                                                                     |
| Wave 4                        | **Functional architecture accepted. Visual freeze not accepted.** Shell refinement: [APZHUB-V3-WAVE-04-AUTHENTICATED-SHELL-REFINEMENT.md](./APZHUB-V3-WAVE-04-AUTHENTICATED-SHELL-REFINEMENT.md). Does **not** reopen Waves 1–3. Does **not** authorise Product redesign programmes. |

This document is the **design constitution** for the authenticated APZHUB experience.

It is **not** literal data/content authority. The accompanying screenshot is **layout direction**. Do not copy invented dashboard numbers, and **do not copy purple Q or teal S** from the generated mock.

Where existing authenticated UI conflicts with this standard, **do not preserve complexity merely for visual backward compatibility**. Preserve domain behaviour and authority. **The old UI is not visual authority.**

---

## 1. Two sides of one SaaS product

APZHUB has two related visual modes.

**Public/commercial**

Spacious, persuasive, marketing-oriented.

**Authenticated/product**

More compact and operational, but still calm, modern and simple.

They must clearly belong to the same APZHUB family.

Do not make the authenticated application look like a completely different product.

---

## 2. Primary UX principle

**APZHUB owns the frame. The Product owns the workspace. Never create a frame inside a frame.**

Once inside APZHUB, the user retains one consistent global shell: organisation context, search, notifications, account, and a single navigation system. Opening a Product changes the workspace. It must not introduce another application shell (second permanent sidebar, second header family, specialist dark rail, or IDE chrome reserved because the workbench can show it).

**Complexity belongs in the platform, not on the screen.**

Every screen should make the user's next action obvious.

Do not expose functionality merely because the backend supports it.

Do not maximise information density.

Do not design for the most advanced administrator as the default user.

Use progressive disclosure.

A normal user should understand a page within approximately **five seconds**.

---

## 3. Single-product vs multi-product entry

APZHUB Home is not an unnecessary intermediate screen.

On authenticated entry:

**One accessible Product/Pillar destination**

→ take the user directly into that Product.

**More than one accessible Product/Pillar destination**

→ take the user to APZHUB Home.

**No accessible Products**

→ show the appropriate no-access state.

Organisation Administrators must still have an appropriate route to Organisation Administration.

This decision must be based on authoritative entitlement + Product Access, not merely hidden navigation.

---

## 4. Authenticated app shell

Establish a consistent three-part shell:

```text
┌──────────────┬─────────────────────────────────────────────┐
│              │  Organisation       Search     Alerts User │
│  Navigation  ├─────────────────────────────────────────────┤
│              │                                             │
│              │               CONTENT                       │
│              │                                             │
└──────────────┴─────────────────────────────────────────────┘
```

### Left navigation

Stable application navigation.

### Top bar

Context and global actions.

### Content

Product-specific working area.

Do not add a second permanent Product rail beside the APZHUB rail. Product destinations belong under the Product heading in the workspace (for example Projects: Overview, My Tasks, Projects, Backlog, Sprints, Roadmap). APZQEP and APZPEN keep their full destination lists, presented as workspace contextual navigation in the same APZHUB visual language — not as nested applications.

---

## 5. Left navigation

The sidebar should be **quiet**.

It is navigation, not content.

Use:

- simple line icons;
- short labels;
- generous but efficient spacing;
- one clearly selected state;
- restrained section labels.

Conceptual hierarchy:

```text
Home

WORK
Projects
Time
Support
Workflow
Knowledge
Analytics

QUALITY
APZQEP

SECURITY
APZPEN

─────────────

Organisation
Help
Settings
```

Only render accessible destinations.

Do not display six disabled Products because the Organisation has not purchased them.

Do not create empty section headings.

Do not expose Source, engines, or internal architecture in this rail.

---

## 6. Product navigation

Once inside a Product, the **APZHUB frame remains**. The Product owns the workspace.

Product navigation appears **under the Product heading in the workspace**, not as another permanent 220px application column.

Example:

```text
Projects

Overview   My Tasks   Projects   Backlog   Sprints   Roadmap
```

APZQEP and APZPEN keep their appropriate destinations. Large IA may be grouped inside the workspace. It must not replace APZHUB identity with a specialist shell (for example hiding the APZHUB rail and showing a dark Product rail).

Do not force every Product to have identical tabs.

**Consistency is in the shell and interaction language — not artificial functional uniformity.**

Wave 4 does **not** redesign those Product interiors. A visual refinement pass may move where Product destinations render. It must preserve complete Product functionality.

---

## 7. Top bar

Keep the global top bar restrained.

Appropriate global elements:

**Organisation**

**Search**

**Notifications**

**User/Profile**

Do not fill the header with:

- shortcuts;
- create buttons;
- environment selectors;
- technical status;
- product-specific filters;
- admin controls.

Those belong in the relevant content context.

---

## 8. Page header pattern

Every working page should normally begin with:

```text
Page title                         Primary action
Short useful description          Optional secondary action
```

Avoid:

- giant marketing headings inside the application;
- breadcrumbs when hierarchy is already obvious;
- four or five buttons beside the title;
- excessive badges.

One primary action should normally dominate.

---

## 9. Home is an orientation surface

APZHUB Home should not become another Analytics Product.

Preferred hierarchy:

### Welcome/context

User + Organisation.

### What would you like to work on?

The 3–5 most relevant or recent entitled Products as larger cards, then a compact **All products** list for the rest. Do not present nine equal launcher tiles.

Clear entry to accessible Products/Pillars only. Entitlement-filtered.

### Needs your attention

Real actionable cross-product information.

### Recent activity

Only if useful and authoritative.

### Organisation

Small Organisation/Admin context where appropriate.

Do not add content simply to occupy white space.

**White space is allowed.**

No fake KPIs, charts, quality scores, security scores, project counts, ticket counts, hours, or alerts.

---

## 10. Cards

Cards are containers, **not the default solution to every layout problem**.

Use cards for genuinely discrete objects such as:

- Product launchers;
- important summary groups;
- actionable attention groups;
- bounded organisation information.

Do not put `card → card → card → card` around every label and number.

Avoid nested cards.

Prefer whitespace, typography and subtle dividers for structure.

---

## 11. Tables

Tables are appropriate for inherently tabular operational information: people, projects, tickets, test cases, findings, audit events.

Tables should breathe, have strong column hierarchy, minimise borders, support search/filter where genuinely useful, expose row actions progressively, and remain readable.

Do not place every table inside multiple bordered containers.

Do not expose UUIDs/internal IDs by default.

---

## 12. Forms

Forms should be short and progressive.

Prefer:

```text
Label
[ Input                            ]
Supporting guidance only if needed
```

Group related fields.

Hide advanced configuration until requested.

Avoid enormous one-page configuration forms.

Use drawers/modals only for genuinely bounded tasks.

Use full pages for significant workflows.

---

## 13. Colour

The authenticated application continues the locked neutral system.

Primary identity:

**APZ blue `#2563EB`**

Neutrals:

**white / off-white `#F8FAFC` / slate / charcoal / navy `#0F172A`**

Dark navy may be used for strong selected navigation states.

Semantic colours are reserved for meaning:

**green = success** · **amber = warning** · **red = error/risk** · **blue = informational/active**

Do not give APZQEP purple or APZPEN green identities.

Do not give APZPRD Products rainbow identities.

Icons may use restrained accents where useful, but the interface remains neutral-first.

---

## 14. Typography

Typography creates hierarchy before boxes do.

Use approximately:

**Page title:** 28–32px

**Section heading:** 18–20px

**Card/object title:** 15–16px

**Body:** 14–16px

**Metadata:** 12–13px

Use medium/semi-bold selectively.

Do not make everything bold.

---

## 15. Spacing

Use the established 8px-based spacing discipline.

Typical desktop content margins: **24–32px**

Major section separation: **32–48px**

Related content: **12–24px**

Avoid both extremes: giant marketing whitespace, and cramped enterprise-admin density.

---

## 16. Borders and shadows

Borders should be subtle.

Use approximately neutral slate `#E2E8F0`.

Radius: approximately **8–12px**.

Shadows: subtle and sparing.

Avoid floating glass panels, dramatic shadows, gradients, glowing borders, and excessive rounded pills.

This is professional SaaS software.

---

## 17. Button hierarchy

Normally: **one primary button per working context.**

Primary: filled APZ blue.

Secondary: neutral/outlined.

Tertiary: text.

Destructive: only where the action is actually destructive.

Do not make five buttons compete for attention.

---

## 18. Status

Status should be readable without dominating the interface.

Use small dot + text, or a restrained badge where needed.

Example: `● Active`

Avoid large colourful status pills throughout the application.

Status colour must have semantic meaning.

---

## 19. Empty states

Empty states should explain:

**What is this?**

**Why is it empty?**

**What can I do next?**

Do not fill empty states with fake data.

---

## 20. Role-aware simplicity

Do not merely disable actions the user cannot perform.

Where practical, remove irrelevant actions entirely.

A normal employee should not constantly see administration, provisioning, role configuration, billing, or platform controls.

Organisation Admin sees Organisation controls.

Platform Admin remains a separate privileged experience.

---

## 21. Responsive design

Do not treat mobile as compressed desktop.

Desktop: persistent sidebar where appropriate.

Tablet: compact/collapsible navigation.

Mobile: navigation drawer or equivalent; single-column primary content; prioritised actions; tables adapt appropriately.

Do not preserve desktop dashboard grids at 390px.

---

## 22. Product experience rule

Each Product should feel like a **first-class SaaS application** when entered.

Shared shell + shared design language + specialised Product workspace.

Wave 4 provides the shell. Product UX programmes come later.

---

## 23. Do not expose implementation

The customer buys APZHUB and its Products/Pillars.

Never expose underlying implementation/vendor names in normal UX.

Do not surface infrastructure architecture merely because it exists.

Customer language always wins.

---

## 24. The five-second test

Before accepting any important screen, ask:

**Can a first-time user determine within five seconds:**

1. where they are;
2. what this page is for;
3. what information matters;
4. what they can do;
5. what they should probably do next?

If not, simplify it before adding anything else.

---

## 25. Visual review rule

Cursor must not certify UI solely from tests.

For every significant authenticated surface capture at minimum desktop, tablet, and mobile.

Compare against this design standard and the approved APZHUB authenticated visual direction.

Specifically inspect: hierarchy, density, whitespace, unnecessary cards, unnecessary actions, colour discipline, navigation complexity, role relevance.

A technically correct screen that is confusing or visually overloaded **does not pass**.

---

## 26. Authority

Record this as:

`docs/v3/APZHUB-V3-AUTHENTICATED-EXPERIENCE-DESIGN-STANDARD.md`

It becomes the design authority for authenticated V3 surfaces.

It does **not** reopen frozen Waves 1–3.

It does **not** authorise Product redesign programmes.

Apply it now to Wave 4. Visual freeze requires the frame/workspace rule above.

```text
WAVE 1: CLOSED · ACCEPTED · FROZEN
WAVE 2: CLOSED · ACCEPTED · FROZEN
WAVE 3: CLOSED · ACCEPTED · FROZEN
WAVE 4: REFINEMENT IMPLEMENTED · AWAITING OWNER VISUAL REVIEW
WAVE 5: NOT STARTED
```
