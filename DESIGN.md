---
name: CourseBridge AI
description: A calm, student-centered academic workspace with a teal-green visual identity.
colors:
  ink: "#202b36"
  muted: "#75818b"
  line: "#e7eceb"
  background: "#f5f7f6"
  primary: "#527f78"
  primary-deep: "#3f6d66"
typography:
  body:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "14px"
  interface:
    fontFamily: "Manrope, sans-serif"
rounded:
  control: "8px"
  panel: "13px"
spacing:
  content: "34px"
---

# Design System: CourseBridge AI

## Overview

**Creative North Star: The Calm Student Workspace**

CourseBridge should feel like a dependable study environment: organized, reassuring, and focused on getting schoolwork done. It is an Operate-mode product, so clarity, scanability, familiar controls, and predictable navigation take priority over decorative novelty.

Key characteristics:
- Teal-green is the primary accent.
- Light gray-green page surfaces and white working panels.
- Compact interface typography with DM Sans and Manrope.
- Persistent left navigation, a sticky top bar, and a centered content area.
- Dense tools are grouped by task and remain easy to scan.

## Colors

The incumbent palette is muted and low-stress. Keep the primary accent for active navigation, primary actions, and meaningful emphasis.

### Primary
- **CourseBridge Teal** (#527f78): Primary actions, active states, brand mark, and selected controls.
- **Deep Teal** (#3f6d66): Stronger interactive and hover emphasis.

### Neutral
- **Ink** (#202b36): Main text.
- **Muted** (#75818b): Secondary text; verify contrast before using for small text.
- **Line** (#e7eceb): Dividers and subtle boundaries.
- **Canvas** (#f5f7f6): Main application background.
- **White** (#ffffff): Sidebar and working surfaces.

## Typography

**Body:** DM Sans, sans-serif. **Interface / headings:** Manrope, sans-serif.

- **Body:** 14px baseline for application content.
- **Labels:** Small uppercase labels with tracking are used for metadata and section identification; reserve them for short labels.
- **Headings:** Manrope with stronger weight and tighter tracking.

## Layout

- Desktop: fixed left sidebar, sticky top bar, main content offset by the sidebar.
- Main content uses a centered container with approximately 34px horizontal padding.
- Sidebar navigation is vertically scrollable so the full tool directory remains reachable.
- Mobile: navigation becomes an off-canvas panel; content must remain within the viewport without horizontal scrolling.
- Keep related controls close together and separate major task regions with clear whitespace.

## Elevation & Depth

Use borders and restrained soft shadows to distinguish working surfaces. Avoid stacking multiple nested card surfaces. Keep shadows soft and purposeful rather than using colored glow as a substitute for hierarchy.

## Shapes

- Controls use approximately 8px corner radii.
- Panels use approximately 13px corner radii.
- Use full, subtle borders for separation.
- Small status indicators may use pill shapes.

## Components

- **Primary buttons:** Teal-green fill, high-contrast text, clear action labels, visible keyboard focus, and disabled/loading states.
- **Navigation:** Persistent sidebar on desktop; active item uses a pale teal surface and stronger teal text.
- **Panels:** White surfaces with subtle borders and consistent internal spacing.
- **Inputs:** Native form controls with explicit labels, clear validation, and readable focus states.
- **All Products:** A click-controlled directory organized into compact groups, with keyboard access and a clear expanded state.
- **Notifications:** A compact reminder panel tied to actual upcoming assignments.

## Do's and Don'ts

### Do:
- Do use the teal-green accent consistently for meaningful actions and selected states.
- Do preserve clear labels and familiar interaction patterns.
- Do make empty, loading, error, and success states explicit.
- Do verify small muted text against WCAG AA contrast.
- Do keep the complete tool set discoverable on narrow screens.

### Don't:
- Don't add decorative gradients or glass effects without a functional purpose.
- Don't use emoji as interface icons; use the existing Lucide icon library.
- Don't describe rule-based analytics as trained ML.
- Don't imply that study groups have live shared membership until that capability exists.
