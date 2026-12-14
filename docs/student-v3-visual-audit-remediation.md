# Pratyaksh Ayurveda V3 — UI/UX Audit Implementation

Source evidence: `Pratyaksh_Ayurveda_2_UI_UX_Audit.zip`, captured 2026-11-13 on `feature/student-live-content-sync`. 293 screenshots, 17 major student routes, seven viewport sizes, light/dark and interactive states.

## Design direction

Warm parchment and natural off-white on light; near-black ink and elevated charcoal on dark; accessible deep clay control surfaces and brighter warm accent text.

This branch is `feature/student-v3-design-system`, based on the tested iPadOS player branch `fix/ipados-video-playback`. It does **not** modify `main` or deploy production.

## Remediation tracking

| ID | Audit problem | Remediation |
| --- | --- | --- |
| ISS-001 | Badge text 2.71:1 on light tint | New accessible deep-clay text token on pastel tint |
| ISS-002 | White button text 3.12:1 on light CTA | Dedicated deep-clay button fill; white label ratio approx 5.91:1 |
| ISS-003 | Active desktop links 2.83:1 on light | Active ink token on pastel background |
| ISS-004 | Mobile active tab 3.12:1 on light | New active icon capsule, contrast-safe typography and five-tab dock |
| ISS-005 | White button text 2.59:1 on dark CTA | Separate button surface token from pale dark-mode accent ink |
| ISS-006 | Flat mobile navigation and weak active state | Floating elevated translucent dock with safe-area clearance and 54px+ items |
| ISS-007 | Low contrast muted dark text | Consistent secondary and muted tokens; remove legacy `--text-muted` override |
| ISS-008 | Tablet layout density | Tablet main gutters/rail typography, preserved two-column subject cards |
| ISS-009 | Practice controls close to mobile dock | Increased mobile bottom content safe area and larger palette targets |

Additional changes:
- Nested learning/test routes highlight the correct sidebar and dock destination.
- More menu has grouped navigation, dialog semantics, Escape handling and keyboard focus containment.
- Classroom section tabs scroll horizontally on small phones, without compressing labels.
- iOS safe-area and PWA theme chrome supported through viewport-fit=cover.
- Global search no longer invents practice shortcuts pointing to an unrelated static paper.
- Profile menu no longer pretends a Home redirect is a sign-out action.
- Settings high-legibility and Devanagari typography options now update the interface.
- App source/lesson IDs, live content adapters, exams and iPad player were preserved.

## Testing and release criteria

Automated:
- `npm run test:ui-v3` — WCAG AA color-token checks, dock and drawer contracts
- `npm run test:content-sync`, `npm run test:preview-api`, `npm run test:paper`, `npm run test:ipad-video`
- `npm run build`

Manual acceptance before any release:
1. Capture **new** before/after visual screenshots in both themes for Home, Courses, Course Detail, Subjects, Chapters, Classroom, Practice, Exam, Results, Performance, Tasks, Bookmarks, Learn Live, Profile and Settings.
2. Test mobile at 360x800, 390x844, 430x932; iPad 820x1180; desktop 1440x900, 1920x1080.
3. Measure actual computed contrast (including button hover/disabled states, dark inputs, badges and inline styles). Source token tests alone do not prove every component passes.
4. Verify mobile dock doesn't collide with browser/Home Screen safe area, WhatsApp widgets, keyboard or exam/practice actions. Verify More drawer Escape, Tab trap, outside click and scroll restoration.
5. Verify course->subject->chapter->lecture->PDF works with real records and that the video plays on an actual iPad.
6. Verify practice answers and full exam submission against authorized papers, including timer and result review.
7. Confirm production student enrollment, accounts, privacy, course entitlement, results, and persistence; current preview integrations are not a production identity backend.

## Release blockers

This is a **visual/UI production candidate**, not proof that the entire platform is production-ready. Existing multiuser authentication, enrollment-gated content, persistent exam attempts and verified iPad Bunny playback require separate authorized end-to-end checks. No production merge or deployment is approved by this design work.
