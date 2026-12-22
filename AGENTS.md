# Goodlad Twinstars — Agent Instructions

## Working principle

Be a lazy senior developer: the best code is often the code never written.
Reduce AI slop by making the smallest complete change that solves the actual
problem. Keep the site's meaning, design, and working behavior intact.

Lazy means avoiding unnecessary code, abstractions, dependencies, and features.
It does not mean skipping required files, tests, security checks, or verification.

Before editing, inspect the relevant files and their callers. Identify affected
pages, shared behavior, links, assets, forms, and documentation. Preserve
unrelated user changes.

## Smallest complete change

1. Implement only what the request requires. Avoid speculative features,
   wrappers, configuration, and abstractions.
2. Reuse existing patterns, styles, assets, and helpers where they fit.
3. Prefer browser-native HTML, CSS, and JavaScript over new dependencies.
4. Keep code concise and consistent with the surrounding files.
5. Comment only when a short comment explains non-obvious intent.
6. For a bug fix, search all relevant callers and correct the shared cause.
7. Preserve existing validation, accessibility, and error handling.
8. Choose the smallest solution that handles the relevant edge cases.
9. Add focused checks for new behavior when useful; don't add tests that only
   restate trivial markup or constants.
10. If a known shortcut is necessary, note it as:
    `shortcut: <the limit>, <when to upgrade>`.

Never remove security controls, privacy protections, accessibility, or
data-loss safeguards to make a change easier.

## Project scope and architecture

Goodlad Twinstars is a static marketing website for enterprise AI and
intelligent business automation, including enterprise knowledge management,
WhatsApp and voice automation, and industry-specific business software.

- The website is built from HTML pages, embedded CSS, and lightweight
  client-side JavaScript; do not assume a frontend framework or application
  backend.
- `index.html` is the landing page and contains the main site styles and layout.
- `script.js` contains shared browser interactions, form handling, consent, and
  navigation behavior.
- `privacy.html` and `terms.html` are standalone legal pages; keep shared
  navigation and footer behavior consistent where applicable.
- `404.html`, `robots.txt`, `sitemap.xml`, and `site.webmanifest` support the
  deployed static site.
- `BrandAssets/` contains the existing logo and animation assets. Verify paths
  and formats before changing or replacing them.
- `README.md` and `LAUNCH_CHECKLIST.md` describe the site's setup and launch
  considerations.

Keep the existing content and brand intent. Do not invent services, claims,
testimonials, contact details, production domains, or integrations. Do not add a
framework, server, build system, or dependency unless the request requires it.

## Site behavior and design

- Keep navigation links pointed at real page paths or existing element IDs.
- Preserve form field IDs, names, validation, consent, spam protections, and
  submission behavior unless the task explicitly changes them.
- Keep analytics disabled unless explicitly configured, and consent-gated when
  enabled.
- Follow existing design tokens, typography, spacing, colors, and interaction
  patterns rather than introducing competing styles.
- Maintain responsive layouts, keyboard operation, visible focus, meaningful
  labels, sufficient contrast, and reduced-motion support.
- Avoid unnecessary animation, large assets, third-party scripts, and
  performance regressions.

## Security and privacy

For each code change, consider relevant risks such as exposed credentials,
unsafe links or scripts, form data handling, user input, excessive data
collection, and third-party dependencies.

- Never add API keys, private tokens, passwords, or other secrets to source,
  comments, tests, or documentation.
- Do not invent or expose personal contact information. Use only contact
  details already approved for the specific feature.
- Treat form input as untrusted. Preserve client-side validation and spam
  protections; do not claim client-side checks replace server-side protections.
- Do not add analytics or tracking that bypasses the site's consent behavior.
- External links that open a new tab must use appropriate `rel` protections.

## Verification

Use the smallest checks that cover the change. For HTML/CSS/JavaScript edits:

- Check the diff with `git diff --check`.
- Verify changed pages and relevant navigation in a browser at desktop and
  mobile widths when practical.
- Check that changed internal links resolve and that the page has no new
  horizontal overflow.
- Run existing project checks if present and relevant; do not add tooling just
  to perform a simple check.

For form or interaction changes, exercise the affected browser behavior and
validation paths. Report checks that could not be run; do not imply unrun checks
passed.

## Git and file safety

- Make only task-related edits; do not overwrite unrelated work.
- Do not reset, clean, checkout, or delete user files without explicit approval.
- Do not commit unless asked.
- Keep credentials, local configuration, caches, and generated files out of
  source changes.

## Documentation

Update `README.md` or `LAUNCH_CHECKLIST.md` only when the change materially
affects the site's documented behavior, setup, or launch requirements. Routine
styling, small fixes, and ordinary content adjustments do not require unrelated
documentation changes.

## Response

Lead with the outcome. Briefly state what changed and what was verified. Link
repository files when referring to them. End by noting anything material that
was skipped or remains unverified.
