# AICTE Integrated Complaint Monitoring Dashboard (SIH26264)

A centralized web dashboard prototype for monitoring, auto-routing, and tracking institution-related complaint cases across AICTE Bureaus and Cells with real-time SLA tracking and escalation workflows.

## Live Demo
👉 **[Visit Live Website](https://ayanmansoori0706.github.io/aicte-complaint-dashboard/)**

## Key Features
- **AICTE Command Dashboard:** Live KPI metrics (Total, Pending, Resolved, SLA Breached), bureau-wise workload monitor, repeat-offender institution alerts, multi-filter master register, and CSV report export.
- **Bureau / Cell Officer Workspace:** Dedicated desk for each AICTE Bureau (*Student Grievance Cell, Approval Bureau, Vigilance Cell, Regulation & Regional Office*) to update case status, add inquiry remarks, or transfer cases across bureaus.
- **Auto-Routing Complaint Portal:** Automatically assigns incoming complaints to the relevant bureau and priority level based on category, while clustering similar open complaints for the same college.
- **Public Case Tracker & Escalation:** Ticket-based tracking with complete chronological action history and one-click escalation to the AICTE Chairman Monitoring Cell for SLA-breached cases.

## Tech Stack
- HTML5, CSS3, Vanilla JavaScript
- Browser LocalStorage (persistent client-side demo database)
- Hosted on GitHub Pages

## Quick Demo Ticket IDs
- `AICTE-2026-1001` — SLA Breached case (Test overdue escalation)
- `AICTE-2026-1002` — Under Inquiry (Approval Bureau)
- `AICTE-2026-1004` — Resolved case with complete timeline
