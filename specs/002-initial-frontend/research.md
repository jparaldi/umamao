# Research and decisions

Checked 2026-11-14.

- Figma read access verified through plugin session; desktop 5:2401 and phone 5:2511 read with get_design_context and screenshots. https://www.figma.com/design/Tv6AzdUTnw5zmOgkD1Mp7u/Umamao-UI?node-id=5-2401
- Palette from context: paper #faf8f3, ink #25211e, muted #625a54, line #e7dfd7, panel #f5e5d7, papaya #d95935. DM Sans body; Material fields and buttons use Roboto. Preserve decorative orange; darken small orange text if needed for AA contrast.
- Next.js 16.4.6 and React 19.3.1 checked in official npm registry; Next requires Node >=20.9 and supports React 19. Use the project's Node 22 CI baseline. https://nextjs.org/docs/app/getting-started/installation
- CSS Modules avoid an extra styling dependency. https://nextjs.org/docs/app/getting-started/css
- Vitest supports synchronous client components; async server component paths need browser tests. https://nextjs.org/docs/app/guides/testing/vitest
- Accessibility baseline unchanged: https://www.w3.org/TR/WCAG22/
- Security baseline unchanged, stable ASVS 5.0.0: https://asvs.owasp.org/
- Alternatives: Vite + separate API adds deployment/integration work; Nest adds unnecessary scaffolding. User selected integrated Next.js. PostgreSQL chosen; Supabase was only a prior suggestion and is not adopted.

- npm audit found 10 advisories in the inherited Vitest 2 toolchain. Updated Vitest and coverage together to 4.1.12 (Node 22 compatible); installation audit reports zero advisories. Revalidate existing tests after migration.
