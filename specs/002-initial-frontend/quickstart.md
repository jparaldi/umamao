# Run and validate

Use Node 22 and npm ci. Start with npm run dev and visit http://localhost:3000. Production: npm run build then npm start.

Checks: npm run typecheck; npm run test:coverage; npm run build; npm run test:e2e (install Playwright Chromium with npx playwright install chromium if needed).

Inspect desktop 1440x980 and phone 390x950 against Figma. Check 320px/768px and enlarged text. Tab through controls, choose a featured category, submit missing and whitespace-only values, submit a valid location, close dialog by Escape/button, verify focus return and unchanged inputs. Open both account notices. No real search, authentication, booking or database is expected.
