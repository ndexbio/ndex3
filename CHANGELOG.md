<!-- Keep a Changelog repeats "### Added" etc. under each release by design. -->
<!-- markdownlint-configure-file { "MD024": { "siblings_only": true } } -->

# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Removed

- The "Email Notifications", "Network Updates" and "Collaboration Requests"
  switches on the Settings page. They never controlled any email from the
  server ([#72](https://github.com/ndexbio/ndex3/issues/72)).

### Fixed

- Settings now saves whether you receive the monthly usage-statistics email.
  This is the same preference the NDEx2 web app used, so existing opt-outs
  carry over ([#72](https://github.com/ndexbio/ndex3/issues/72)).
- Editing your profile no longer turns the monthly usage-statistics email back
  on after you have opted out.
- Profile and notification settings saves are serialized to prevent concurrent
  updates from overwriting one another ([#80](https://github.com/ndexbio/ndex3/pull/80)).

## [3.0.2] - 2026-11-28

### Added

- Legacy NDEx2 group links (`#/group/{uuid}`) now redirect to the folder view.
  The migration turned each group into a folder with the same UUID, so these
  links land on that folder in one hop
  ([#67](https://github.com/ndexbio/ndex3/issues/67)). The old group-permissions
  link, `#/access/group/{uuid}`, is not redirected because NDEx3 has no
  equivalent screen. See [docs/legacy-redirects.md](./docs/legacy-redirects.md).

### Changed

- The footer's "License, Terms & Privacy Policy" link now opens
  <https://ndexbio.github.io/legal/>. It used to open
  `home.ndexbio.org/disclaimer-license/`, which is being retired.
- FAQ links to the user guides now open the guides inside NDEx3 (under
  `/docs/`) instead of pages on `home.ndexbio.org`. The FAQ also no longer
  mentions groups, and now says search finds networks, folders and shortcuts.

### Removed

- The FAQ's "Can I create my own workgroups?" question. NDEx3 has no groups:
  the migration turned each group into a folder. See
  [docs/legacy-redirects.md](./docs/legacy-redirects.md).

## [3.0.1] - 2026-09-14

### Added

- Unrecognized URLs now render a "Page Not Found" view in place, at the URL that
  was requested, instead of silently showing the home page
  ([#48](https://github.com/ndexbio/ndex3/issues/48)).
- Optional `metricsUrl` in `public/config.json`: a best-effort, fire-and-forget
  tracking endpoint, defaulting to `/metrics`. Set it to an empty string to turn
  tracking off. Not-found events report the requested path — never the query
  string, which can carry an access key — so the hosting server can log bad URLs
  to a dedicated file. Delivery failures are invisible to users and warn once to
  the browser console; nothing in the UI depends on the endpoint being
  reachable. See [docs/metrics-tracking.md](./docs/metrics-tracking.md) for the
  request format and [docs/not-found-routing.md](./docs/not-found-routing.md)
  for the behaviour.

### Changed

- Apache deployment guidance adds a resource-less `/metrics` endpoint answered
  with 204 and a dedicated `ndex3_metrics.log`. The SPA catch-all rewrite is
  unchanged.

[Unreleased]: https://github.com/ndexbio/ndex3/compare/v3.0.2...HEAD
[3.0.2]: https://github.com/ndexbio/ndex3/releases/tag/v3.0.2
