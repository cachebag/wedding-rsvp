# Changelog

## Unreleased

### Added

- Wedding photos page at `/photos`: one section per part of the day, a lightbox with full-resolution JPEG download, and search by guest name. A name only brings up photos that person is a main subject of. Each person's results are linkable as `/photos?who=<name>`.
- `npm run build-gallery -- <photos-dir> <gallery-index.json>` regenerates `public/wedding/` and `src/lib/wedding-photos.json` from a folder of sorted photos.
- `robots.txt` keeps `/photos` and `/wedding/` out of search engines.

### Changed

- The Auburn Hills home page is now a thank-you note that links to the photos.
- Auburn Hills navigation shows Home, Photos and Registry only.

### Removed

- RSVP forms for both events. `/rsvp` and `/rsvp-mexico` show a closed notice and `POST /api/rsvp` answers 403.
