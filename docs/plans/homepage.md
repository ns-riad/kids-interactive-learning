# Homepage layout, developer identity and updates

Part of the [master plan](../../MASTERPLAN.md). Last updated: 2026-12-16.

Status: planning only. These ideas are recorded for later review and implementation.
The current homepage and game screens are unchanged by this plan.

## Desktop height

- [ ] Reduce vertical space so the homepage, attribution and proposed footer fit within a typical desktop
  viewport at default zoom. Check 1280x720, 1366x768 and 1440x900, in English and Bangla.
- Start with `src/pages/StudentHome.tsx`: repeated section margins, card padding, 160px desktop book covers,
  the two rows of shortcut links, the attribution margin and the 40px bottom padding all contribute to height.
- Measure before adjusting. Consider a compact greeting/stats arrangement and a shorter weekly-goal card
  on desktop. Keep text legible, controls comfortable and book covers recognizable.
- Preserve the existing NCTB and ElevenLabs attribution. Keep the footer in normal document flow.
- Allow scrolling on short windows, enlarged text and browser zoom. Do not force a fit by clipping content.
- Verify all three class shelves, long learner names, review counts and weekly-goal states. Preserve mobile usability.

## Footer and developer identity

- [ ] Add a compact footer with proposed wording: "© 2026 Khelaghor Kids · Developed by Md Nazmus Shakib Riad".
- Keep textbook, voice and other third-party credits distinct from the site's own development credit.
- [ ] Add fixed links: "About developer", "Contact developer", and "What's new" (latest features).
- About: a short owner-provided biography and the purpose of the project. Do not invent credentials or links.
- Contact: use an owner-selected public email address or profile link. The contact destination remains undecided.
  A contact form and its data handling are outside this initial proposal.
- Keep this information secondary to learning. Plan bilingual labels and a readable wrapping layout on mobile.

## Last updated

- [ ] Show a small "Last updated: December 2026" label, localized in Bangla as well.
- Use the date of the actual released site version from maintained release metadata. Do not use the visitor's
  clock or imply that every page visit is an update. Keep the label accurate for the version cached offline.
- A month and year are sufficient for the footer. The full release date can appear in What's new.
- Decide the first published release entry and date during implementation. The date above is sample copy.

## Latest features and optional news-style ticker

- [ ] Create a small, curated, bilingual release list with dates and links to the relevant features.
  Describe benefits for families instead of internal implementation details. Show only features already released.
- Recommended starting design: a static one-line latest-feature notice with a "What's new" link.
  Keep the full list in a separate page or accessible dialog so it does not increase homepage height.
- [ ] Explore a news-style scrolling strip later as an optional alternative. It is not an approved implementation.
  Keep About and Contact as stable links even if feature announcements move.
- If a ticker is chosen: use a visible keyboard-accessible pause/resume control, stop motion for reduced-motion
  preferences, and keep every announcement accessible as static text. Avoid repeated screen-reader announcements.
- Automatically scrolling content lasting more than five seconds alongside other content needs a way to pause,
  stop or hide it. Reference: [W3C Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide).
- Keep announcements on the homepage, outside active lessons and games. Confirm whether the extra movement
  helps families before making it the default. Do not add a fixed banner that covers learning controls.

## Proposed order

1. Measure and tighten desktop spacing, including room for the planned footer.
2. Add the developer credit, selected About/Contact destinations and release month/year.
3. Add the curated What's new page and static notice.
4. Review the optional ticker separately after checking readability, accessibility and available screen space.

Implementation acceptance: check both languages, keyboard navigation, zoom and reduced motion, desktop heights
above and a 390px phone. All learning actions and existing attribution remain reachable.
