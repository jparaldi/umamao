# Conceptual Design Content and States

This describes information shown in static designs, not a database schema or an authorization implementation. Use labeled fictional data; never expose real telephone numbers, private addresses, or documents in a public design.

| Concept | Information relevant to screens | Relationships and constraints |
|---------|---------------------------------|-------------------------------|
| Customer | Account context and the customer's own requests | A signed-in customer sees only their own requests; access control is a future trusted-boundary requirement. |
| Professional | Name, photo if available, description, services and area served | A professional controls their own published availability and assigned request decisions. Absence of a photo needs a neutral fallback. |
| Category | Service name and category icon | Used for discovery and associated with relevant professional services. Use the RFC's Material Symbols direction. |
| Search context | Category, manually supplied city/neighborhood/service region, availability and any supported rating filter | Display active context; do not add price or map search. A rating and its filter appear only with supported data. |
| Availability | Published day and time options or an explicitly empty/unavailable state | Slot length, interval model, time zone and pending reservation policy are unresolved; do not invent them in copy or diagrams. |
| Booking request | Customer, professional, service, selected date and time, and status | The customer reviews details before sending; a professional sees only assigned requests; public screens do not reveal private contact information. |
| Demo label | Clear indication that a person, review, or booking is fictional/simulated | Apply wherever demonstration entities appear, including results, profiles, request lists, and details. |

## State and Transition Facts for the Designs

- A successfully sent request starts **pending**. Pending is not a confirmed appointment, and no response deadline, automatic expiry, or reserved-slot promise is established.
- The authorized professional can accept or refuse a pending request. A successful acceptance is **confirmed**; refusal is **refused**. Do not assert additional transitions.
- A conflicting acceptance or unavailable selected time does not produce confirmation. Show understandable recovery choices without deciding the underlying concurrency or expiry policy.
- The customer can revisit their own request states in **My requests**; the professional checks their own workspace. Email and device notifications are not required in the MVP; email is a later roadmap item.
- Only a confirmed request exposes the WhatsApp handoff with service and date. Negotiation takes place there. The design must not display public telephone numbers.
- Unknown status after a network failure needs a check-status path before retrying; successful submission or acceptance is never assumed from an uncertain result.

Before dependent runtime behavior, a separate booking specification must resolve slot granularity, time zones, competing requests, pending reservation and expiry, unanswered requests, and permitted transitions. Enforcing ownership, valid input, and atomic conflict prevention requires implementation and integration tests; static screens cannot demonstrate them.
