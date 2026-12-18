# Usability Checklist

Run this checklist for every UI change. Record results in a PR comment and link
back to the relevant `UC-` need.

## Task completion

- [ ] A first-time user can complete the primary task on each page within 60s.
- [ ] All buttons and links communicate their result before being clicked.
- [ ] Forms keep entered data when validation fails.
- [ ] Switch family lists with the arrow keys and return to the selected family.
- [ ] Open a trip, add an activity and verify the saved entry through search.

## Error recovery

- [ ] Every error message tells the user what to do next.
- [ ] Network/server errors surface gracefully (no raw stack traces).
- [ ] The browser back button works on every page.

## Accessibility (WCAG 2.1 AA)

### Travel Hub theme check

On 18 December 2026, Edge loaded the live Home Assistant panel over
Tailscale at 390 and 1200 CSS pixels wide. At both widths, **My trips**
and an open trip switched between light and dark backgrounds when the
browser preference changed. Neither page scrolled horizontally. With print
media emulated, the trip pack used a white background and light controls
under both preferences.

### Accessibility checks

- [ ] All interactive elements are reachable via keyboard.
- [ ] Visible focus indicator on every interactive element.
- [ ] Form fields have programmatically associated labels.
- [ ] Colour contrast ratio ≥ 4.5:1 for body text, ≥ 3:1 for large text.
- [ ] axe-core scan reports zero serious or critical issues.

## Mobile / responsive

- [ ] Layout works at 320 px wide.
- [ ] Tap targets are ≥ 44×44 px.
- [ ] No horizontal scrolling on portrait phones.

## Performance

- [ ] Lighthouse Performance ≥ 90 on a throttled 3G profile.
- [ ] Lighthouse Accessibility, Best Practices, SEO ≥ 90.
