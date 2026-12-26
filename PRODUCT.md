# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **PHIVOLCS staff** (roles ADMIN and SUPER_ADMIN): review intensity-report submissions, explore the historical earthquake catalog, manage user accounts, and review KYC documents before an account is approved.
- **Invited partners** (role USER), such as LGU and DRRM officers: they join by invitation link, submit KYC documents, and browse the earthquake catalog for their area.

Confirmed by the user (2026-12-26).

## Product Purpose

Pagsubay is the frontend of the Epicenter Estimation Project by the Pagsubay Research Team. It organises earthquake intensity reports, meaning what people felt and where. It lets staff and partners explore past earthquakes on a map: the quakes of a month around a region, the intensities reported for each quake, and an epicenter estimated from those felt reports. Success is being able to find a quake, read its felt reports, and see how the estimate compares with the published epicenter in a few clicks.

## Positioning

It is built on PHIVOLCS's own catalog of magnitude 5+ earthquakes since 2016 and their felt-intensity observations. It estimates epicenters from felt reports, and overlays the quakes with active faults, PSA population density and soil types for the same place.

## Operating Context

- Office desktops at PHIVOLCS and at partner LGU offices. Phones are secondary.
- Work runs month by month and region by region on the Historical Catalog map, plus account and KYC review queues.

## Capabilities and Constraints

- Roles: USER, ADMIN and SUPER_ADMIN. Each has its own routes (`/user`, `/admin`, `/super-admin`), and a session is required.
- Registration is invitation-only (`/registration?token=…`), followed by KYC document review.
- **Historical Catalog:**
  - Search is by region. The radius runs from 1 to 500 km and applies on Confirm.
  - The month and year run from January 2016 to the current month (Asia/Manila).
  - Quakes appear as red epicenter pins. A pin opens its intensity reports (PEIS intensities I–X), which lead to an intensity explorer and an epicenter estimate.
  - Layers: active faults (GEM, CC BY-SA, credit required), population density (PSA), soil types.
  - Clicking a searched place shows its details (PSA population, soil types).
- **User Management** (super admin): list, view KYC documents, change role and status (Active, Pending, Suspended).
- **KYC Management** (super admin): review submissions and invite new users.
- **Not built yet:** Submission Approval, and the Admin and User dashboards and Admin / Super Admin Settings. These are title-only pages for now (user decision, 2026-12-26).
- Scope: this repository is the frontend team's. The backend (NestJS) belongs to another team and is out of scope.
- Terminology: Historical Catalog, intensity report, epicenter, epicenter estimate, PEIS intensity, KYC, submission approval.

## Brand Commitments

- Name: **Pagsubay**. Shown with the PHIVOLCS logo (`public/images/PhivolcsLogo.png`, `PhivolcsLogoWithText.png`).
- Pagsubay's colours (the sky, slate, red and zinc tokens in `src/app/globals.css`) and its font (Roboto, `--font-pagsubay`) stay.
- Binding reference from the user (2026-12-26): "reference https://hazardhunter.georisk.gov.ph/map … make changes to the whole app and UI but still keep the elements of Pagsubay and it's colors, just make up for the reference". Navigation follows HazardHunterPH: page links and the account sit in a top bar, and the map's tools sit in a left sidebar.
- Intensity colours I–X are defined in `src/lib/maps/intensity-observations.ts`.

## Evidence on Hand

- PHIVOLCS logos and a PHIVOLCS staff group photo (`public/images/loginPage_background.png`).
- Real data served by the backend: the 2016–2026 M5+ earthquake catalog, with about 745 quakes and 19,242 intensity observations.
- Map data in `public/`: GEM active faults, PSA population per place, soil types, and region boundaries.
- None on hand, so none may be invented: testimonials, usage numbers, accuracy claims.

## Product Principles

- The Historical Catalog map is the main work surface. Work starts from a place and a month.
- Show where the data comes from (PHIVOLCS, PSA, GEM) and never invent data.
- Access is deliberate: by invitation, with KYC review before approval.
