# UI and Journey Map Contract

This is the acceptance contract for static Figma deliverables, not an application API. The user-facing visual mode is **Operate**: customers and professionals need to complete tasks; clarity outranks decoration. The proposed layout direction remains subject to design review.

## Deliverables and Structure

- Editable Figma Design frames with named, ordered layers and editable text; no flattened-only screen delivery.
- An editable Figma or FigJam journey map connecting customer and professional paths, decisions, states and relevant failure routes. Differentiate a successful request submission from professional confirmation.
- Phone and desktop representations of each core surface below. State variants can be compact annotated variants rather than duplicate complete screens when the unchanged context is unambiguous. Include a 320-CSS-pixel-equivalent narrow representation of critical content and a representative enlarged-text frame for each audience.
- Copy in Brazilian Portuguese; fictional people, bookings and any demo reviews visibly identified as demonstration data wherever displayed. Show missing data honestly. Use Umamao's name, papaya identity and Material Symbols category direction, with Uber as inspiration for hierarchy rather than a source of proprietary branding.

## Screen and State Inventory

| Surface | Required design content and states |
|---------|-----------------------------------|
| Home and category discovery | Prominent service/category and manual location entry; category icons; clear route to professional access; validation of missing/invalid required information. |
| Results | Category and location context and applicable filters; professional name, service and area; ratings only when real supported rating data exists; no-results and loading/error representations; easy way to change search. No price or map filter. |
| Professional profile and availability | Public description, service, region and published times; optional photo/rating only when data exists; no public phone, private address, documents or unsupported verified badge. Include no availability and selected-time-unavailable states. |
| Account access | Show sign-in and account-creation entry for both customer and professional paths; preserve recoverable customer request choices on return. Do not invent an authentication method or detailed registration fields; collect only necessary data when those fields are specified later. |
| Review and request | Professional, service, selected date and time; visible change paths and a clear submit action. Show form validation, failed submission, and uncertain-result recovery that checks status before a retry. |
| Customer requests and status | “My requests” with pending, confirmed, and refused examples in text; next step and empty state; no WhatsApp for pending/refused; confirmed state includes WhatsApp handoff, shows or annotates that the prepared message contains service and date, and states that price/details are negotiated there without displaying a public phone number. |
| Professional workspace | Distinct paths for availability and requests; representative empty states and a pending request summary. Availability editing is shown without asserting an unresolved slot/interval policy. |
| Professional request decision | Service, requested date and time and information needed for a decision; distinct accept/refuse actions; resulting confirmed/refused status, acceptance conflict, and decision failure without false success. |

## Journey Map Contract

Customer: choose category and location → review results → open profile and choose available time → sign in or create an account if needed → review and send → pending → return through My requests → confirmed or refused. Only the confirmed path continues to WhatsApp. Show no-result, no-availability, unavailable-time and failed/uncertain submission detours.

Professional: sign in or create an account → access workspace → manage availability or inspect pending request → accept or refuse → display the result; show conflict/failure and empty-state detours. Customers and professionals check status in the product; do not imply email, push, response deadlines, automatic expiry, or indefinite reservation.

## Quality and Handoff

1. Show a clear primary action, readable hierarchy, consistent labels and controls, visible status text, and relevant next actions. The mascot must not obscure content or compete with decision-critical information.
2. Document intended focus, control names, errors, feedback and logical reading order. Design against applicable WCAG 2.2 AA: check chosen text/background contrast and non-color status cues; review target sizing, 320-width reflow intent including sticky elements, and representative enlarged-text frames for each audience. Respect standard exceptions. Record what was checked and outcomes.
3. Mark unavailable content as unavailable; identify demos; avoid invented ratings, verification claims, booking deadlines, contact details and payment/price UI.
4. Verify editable layers and map connections, inspect phone and desktop screens and the map together, fix findings in one batch, and do at most one confirmation review. Retain file URL(s), destination and access/sharing status in the handoff.
5. Evaluate the static walkthrough using [quickstart.md](../quickstart.md). Accessibility of an eventual application, actual ownership enforcement, atomic booking, and external WhatsApp behavior require later implementation checks; static designs cannot prove them.
