# Implementation Plan: Initial frontend

Date: 2026-11-14. Spec: [spec.md](spec.md). Branch: master.

## Summary and technical context

User-selected stack: React + Next.js + TypeScript, Next.js server backend, PostgreSQL database. This increment adds only the initial frontend. PostgreSQL hosting/authentication vendor is not selected and no database is provisioned.

Use Next.js 16.4.6 App Router with compatible React 19.3.1, retain TypeScript and Vitest, add React Testing Library/jsdom for component behavior and Playwright for real-browser regression and visual checks. Lock dependency resolutions. CI stays on Node 22; local Node is 25.9.0. Use CSS Modules and CSS variables, not Tailwind or a UI kit. Keep one application; retain src/domain/whatsapp.ts unchanged.

## Scope and structure

- src/app/layout.tsx, page.tsx, globals.css: document metadata, local fonts, tokens, home entry.
- src/components/home.tsx and home.module.css: responsive screen, category form, native modal dialog.
- public/figma/: original desktop/mobile SVG exports, provenance.
- public/fonts/: local DM Sans and Roboto with licenses (Roboto for Material fields/button).
- tests/unit/home.test.tsx; tests/e2e/home.spec.ts; Vitest/Playwright configuration.
- package scripts, tsconfig, gitignore, CI, README and SETUP reflect the new application.

No existing UI components/tokens/libraries exist. Figma's Material snippets have no import or repository implementation, so use semantic native controls styled to match; do not install a component library to emulate two fields and a button. Download every supplied asset with curl; retain native SVG dimensions and separate mobile exports.

## Constitution Check

I: One screen component plus scoped CSS; reuse existing category domain list. No backend abstraction or speculative routes.
II: Write behavioral component tests against an empty home component, observe assertion failures, implement and rerun. Browser tests cover native dialog, keyboard, assets and layout.
III: One Next application; business domain independent of React; no persistence changes.
IV: Location bounded and trimmed; no requests/data writes, concurrency or time semantics introduced. Initial asset budget: local fonts + SVGs under 400KB; no third-party runtime requests.
V: WCAG 2.2 AA applicable checks: labels, focus, contrast, keyboard, errors, 320px reflow and enlarged text. ASVS 5.0.0 V1 encoding and V2 input validation scope: render input only as React text, no HTML injection, bound form values; no auth/data boundary yet. Manual screen-reader check must be reported if unavailable.

## Delivery and verification

Commit plan first, foundation second, complete UI with behavioral tests/assets third, browser checks/CI/docs fourth. Run typecheck, test:coverage and production build. Test production browser at reference widths plus 320/768, keyboard and modal recovery. Inspect screenshots, each image's natural and rendered size, and console errors. Record actual results in verification.md. Do not claim full MVP, production deployment or WCAG certification.

## Tooling constraints

Project .agents skills and Graphify are unavailable. Spec Kit 1.2.5 upstream command guidance was read from a temporary archive; existing templates/constitution reused without regeneration. Impeccable is not installed. No extension hooks file exists. Attempt graph update after code and report any failure.
