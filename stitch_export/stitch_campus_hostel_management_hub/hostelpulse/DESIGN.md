---
name: HostelPulse
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#434655'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#737686'
  outline-variant: '#c3c6d7'
  surface-tint: '#0053db'
  primary: '#004ac6'
  on-primary: '#ffffff'
  primary-container: '#2563eb'
  on-primary-container: '#eeefff'
  inverse-primary: '#b4c5ff'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#784b00'
  on-tertiary: '#ffffff'
  tertiary-container: '#996100'
  on-tertiary-container: '#ffeedd'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  title-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  title-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.03em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

HostelPulse is a Hostel Life & Mess Management platform designed for university students, hostel wardens, and mess administrators. The brand personality is warm, inviting, and trustworthy—balancing the approachability of campus living with the operational clarity required for daily facility and dining management.

This design system blends **Corporate / Modern** structure with **Minimalism**. It prioritizes crisp surfaces, generous whitespace, and a clear card hierarchy so users can scan daily mess menus, submit maintenance tickets, and monitor food wastage metrics without visual fatigue. Subtle borders and vibrant, purposeful status accents guide attention to urgent issues and live operational states.

## Colors

The design system defaults to a **light** color mode, built on crisp, warm-neutral surfaces that keep dense operational data legible and inviting.

- **Primary (`#2563EB`)**: A trustworthy, energetic cobalt blue used for primary actions, active navigation states, and key interactive controls.
- **Secondary (`#10B981`)**: A vibrant emerald green reserved for positive states—resolved maintenance tickets, fresh mess menu items, and optimal wastage targets.
- **Tertiary (`#F59E0B`)**: A warm amber used for in-progress statuses, pending approvals, and capacity warnings.
- **Urgent / Escalated Accent (`#F43F5E`)**: A high-visibility coral-rose paired with the core palette strictly for urgent alerts, escalated complaints, and critical wastage thresholds.
- **Neutral (`#F8FAFC`)**: A clean off-white canvas paired with `#FFFFFF` elevated cards, `#E2E8F0` subtle borders, and `#0F172A` / `#475569` slate text tiers to guarantee WCAG AA contrast across all data displays.

## Typography

The design system pairs **Plus Jakarta Sans** for headlines with **Inter** for body copy, UI controls, and data-dense interfaces. Plus Jakarta Sans brings a warm, welcoming character to page headers and greeting banners, while Inter provides crisp legibility at small sizes.

All numeric readouts—including mess ratings, daily meal headcounts, and food wastage metrics—must apply `font-variant-numeric: tabular-nums` so columns of figures align vertically and update without layout shift.

## Layout & Spacing

The design system uses a **desktop-first 12-column fluid grid** with generous whitespace, capped at a `1440px` maximum content width to preserve comfortable reading measures on wide monitors.

- **Desktop (`>= 1024px`)**: 12 columns, `1.5rem` (`24px`) gutters, and `2rem` (`32px`) outer margins, paired with a persistent left navigation rail.
- **Tablet (`768px - 1023px`)**: Reflows to an 8-column grid with `1.25rem` gutters and `1.5rem` margins. Multi-column metric rows stack into 2x2 grids.
- **Mobile (`< 768px`)**: Collapses to a 4-column grid with `1rem` gutters and `1rem` margins. The sidebar transitions to a bottom navigation bar or slide-over drawer, and data cards stack vertically.

## Elevation & Depth

Visual hierarchy is achieved through **low-contrast outlines** and **tonal layers** rather than heavy drop shadows.

- **Base Canvas**: Uses the neutral off-white surface (`#F8FAFC`) to establish a calm, low-glare backdrop.
- **Cards & Containers**: Sit on pure white (`#FFFFFF`) surfaces framed by crisp `1px` borders (`#E2E8F0`) to clearly separate operational modules without visual clutter.
- **Interactive & Floating Elements**: Dropdowns, date pickers, and modals use a subtle ambient shadow (`0 10px 25px -5px rgba(15, 23, 42, 0.08)`) paired with a `1px` border to lift them cleanly above the workspace.

## Shapes

The design system uses a **Rounded** shape language (`0.5rem` base radius), softening the precision of data-heavy dashboards into an approachable, campus-friendly interface.

- **Standard (`0.5rem`)**: Applied to buttons, input fields, and small interactive controls.
- **Large (`1rem`)**: Applied to metric cards, mess menu containers, and complaint feed items.
- **Extra Large (`1.5rem`)**: Reserved for modal dialogs and featured summary banners.

## Components

- **Buttons**: Primary buttons use solid cobalt (`#2563EB`) with white text and `0.5rem` radius. Secondary buttons use a white surface with a `1px` `#E2E8F0` border. Destructive or escalation actions use coral-rose (`#F43F5E`).
- **Chips & Status Badges**: Pill-shaped (`9999px` radius) with `label-md` typography. Use tinted backgrounds (10% opacity) paired with dark, high-contrast text: emerald for *Resolved / Fresh*, amber for *In Progress / Warning*, and coral-rose for *Urgent / Escalated*.
- **Cards**: White surface (`#FFFFFF`), `1px` `#E2E8F0` border, `1rem` radius, and `1.5rem` (`space-lg`) internal padding. Metric cards feature a `label-md` title, a `headline-lg` figure with `tabular-nums`, and a compact trend indicator.
- **Lists**: Used for daily mess menus and maintenance ticket feeds. Rows are separated by `1px` `#F1F5F9` dividers with `1rem` vertical padding and clear hover states (`#F8FAFC`).
- **Input Fields**: `0.5rem` radius, `1px` `#CBD5E1` border, and `0.75rem` horizontal padding. Focus states apply a `2px` `#2563EB` ring with 20% opacity.
- **Checkboxes & Radio Buttons**: `18px` controls with `0.25rem` radius for checkboxes and full circle for radios, using `#2563EB` when checked.
- **Data Tables**: Crisp `1px` horizontal dividers, sticky headers in `#F8FAFC` with `label-sm` uppercase text, and right-aligned `tabular-nums` columns for headcounts, ratings, and wastage weights.